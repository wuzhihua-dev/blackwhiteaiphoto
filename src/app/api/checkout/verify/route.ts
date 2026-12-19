import { NextResponse } from "next/server";
import { getCreditPack } from "@/lib/plans";
import {
  getClientIp,
  getOrCreateWalletId,
  isSameOriginRequest,
  isWalletSecretConfigured,
} from "@/lib/credits";
import {
  atomicClaimOrder,
  checkIpRateLimit,
  isRedisConfigured,
} from "@/lib/redis";

/**
 * Verifies a completed Creem or Stripe checkout session server-side,
 * locks the order globally in Redis (100% preventing cross-browser replay),
 * and credits the user's server-side wallet.
 */
export async function POST(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
    }

    // Fail closed if server-side ledger or signing secret isn't configured!
    if (!isRedisConfigured() || !isWalletSecretConfigured()) {
      return NextResponse.json(
        {
          error:
            "Server-side credit ledger is not configured yet (requires Upstash Redis + CREDITS_SECRET).",
        },
        { status: 503 }
      );
    }

    const ip = getClientIp(req);
    const allowed = await checkIpRateLimit("verify", ip, 12);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const provider = body?.provider as string | undefined;
    const sessionId = (body?.sessionId || body?.checkoutId) as string | undefined;

    if (!sessionId || sessionId.length > 160) {
      return NextResponse.json(
        { error: "Missing or invalid checkout session ID." },
        { status: 400 }
      );
    }

    let verifiedPaid = false;
    let verifiedPackId: string | null = null;
    let canonicalOrderKey = `${provider || "unknown"}:${sessionId}`;

    // 1. Verify directly against Stripe API (never trust client-supplied packId)
    if (provider === "stripe" && process.env.STRIPE_SECRET_KEY) {
      const res = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(
          sessionId
        )}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
          },
          cache: "no-store",
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.payment_status === "paid" && data.id) {
        verifiedPaid = true;
        verifiedPackId = data.metadata?.packId || null;
        canonicalOrderKey = `stripe:${data.id}`;
      }
    }

    // 2. Verify directly against Creem API (never trust client-supplied packId)
    if (provider === "creem" && process.env.CREEM_API_KEY) {
      const creemBase =
        process.env.CREEM_TEST_MODE === "true"
          ? "https://test-api.creem.io"
          : "https://api.creem.io";

      const res = await fetch(
        `${creemBase}/v1/checkouts?checkout_id=${encodeURIComponent(sessionId)}`,
        {
          headers: {
            "x-api-key": process.env.CREEM_API_KEY,
          },
          cache: "no-store",
        }
      );
      const data = await res.json().catch(() => ({}));
      if (
        res.ok &&
        (data.status === "completed" || data.status === "paid") &&
        data.id
      ) {
        verifiedPaid = true;
        // Trust metadata or match product_id strictly against our env-configured product IDs
        verifiedPackId = data.metadata?.packId || null;
        if (!verifiedPackId && data.product?.id) {
          if (data.product.id === process.env.CREEM_PRODUCT_STARTER_ID) {
            verifiedPackId = "starter";
          } else if (data.product.id === process.env.CREEM_PRODUCT_CREATOR_ID) {
            verifiedPackId = "creator";
          } else if (data.product.id === process.env.CREEM_PRODUCT_STUDIO_ID) {
            verifiedPackId = "studio";
          }
        }
        canonicalOrderKey = `creem:${data.id}`;
      }
    }

    if (!verifiedPaid) {
      return NextResponse.json(
        {
          error:
            "We couldn't confirm payment for this order yet. If you just paid, please wait 5 seconds and click Retry.",
        },
        { status: 402 }
      );
    }

    const pack = getCreditPack(verifiedPackId || "starter");
    const creditsToAdd = pack?.credits ?? 20;
    const walletId = await getOrCreateWalletId();

    const claim = await atomicClaimOrder(canonicalOrderKey, walletId, creditsToAdd);
    if (!claim.claimed) {
      return NextResponse.json({
        alreadyRedeemed: true,
        credits: claim.totalCredits,
        addedCredits: 0,
        message: "Credits for this order have already been redeemed.",
      });
    }

    return NextResponse.json({
      verified: true,
      addedCredits: creditsToAdd,
      credits: claim.totalCredits,
      packName: pack?.name ?? "AI Credit Pack",
    });
  } catch {
    return NextResponse.json(
      { error: "Verification error. Please retry." },
      { status: 500 }
    );
  }
}
