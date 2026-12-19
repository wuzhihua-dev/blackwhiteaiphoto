import { NextResponse } from "next/server";
import { getCreditPack } from "@/lib/plans";
import { readWallet, writeWallet } from "@/lib/credits";

/**
 * Verifies a completed Creem or Stripe checkout session server-side,
 * prevents replay attacks, and tops up the user's HMAC-signed credit wallet.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const provider = body?.provider as string | undefined;
    const sessionId = (body?.sessionId || body?.checkoutId) as string | undefined;
    const fallbackPackId = body?.packId as string | undefined;

    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing checkout session ID." },
        { status: 400 }
      );
    }

    const wallet = await readWallet();
    if (wallet.redeemed.includes(sessionId)) {
      return NextResponse.json({
        alreadyRedeemed: true,
        credits: wallet.credits,
        addedCredits: 0,
        message: "Credits for this order are already in your wallet.",
      });
    }

    let verifiedPaid = false;
    let packId = fallbackPackId || "creator";

    // Verify with Stripe
    if (provider === "stripe" && process.env.STRIPE_SECRET_KEY) {
      const res = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(
          sessionId
        )}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
          },
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.payment_status === "paid") {
        verifiedPaid = true;
        if (data.metadata?.packId) packId = data.metadata.packId;
      }
    }

    // Verify with Creem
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
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.status === "completed" || data.status === "paid")) {
        verifiedPaid = true;
        if (data.metadata?.packId) packId = data.metadata.packId;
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

    const pack = getCreditPack(packId);
    const addedCredits = pack?.credits ?? 20;

    const updated = {
      credits: wallet.credits + addedCredits,
      redeemed: [...wallet.redeemed, sessionId],
      updatedAt: Date.now(),
    };
    await writeWallet(updated);

    return NextResponse.json({
      verified: true,
      addedCredits,
      credits: updated.credits,
      packName: pack?.name ?? "AI Credit Pack",
    });
  } catch {
    return NextResponse.json(
      { error: "Verification error. Please retry." },
      { status: 500 }
    );
  }
}
