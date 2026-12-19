import { NextResponse } from "next/server";
import { getCreditPack } from "@/lib/plans";
import {
  getClientIp,
  isSameOriginRequest,
  isWalletSecretConfigured,
} from "@/lib/credits";
import { checkIpRateLimit, isRedisConfigured } from "@/lib/redis";

function getOrigin(req: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl) return envUrl.replace(/\/$/, "");
  const host = req.headers.get("host") || "localhost:3456";
  const proto = req.headers.get("x-forwarded-proto") || "https";
  return `${proto}://${host}`;
}

export async function POST(req: Request) {
  try {
    if (!isSameOriginRequest(req)) {
      return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
    }

    // Never accept real money until the server-side anti-replay Redis ledger is connected!
    if (!isRedisConfigured() || !isWalletSecretConfigured()) {
      return NextResponse.json(
        {
          code: "LEDGER_NOT_CONFIGURED",
          error:
            "Checkout is paused until the server credit ledger (Upstash Redis + CREDITS_SECRET) is connected in Vercel.",
        },
        { status: 503 }
      );
    }

    const ip = getClientIp(req);
    const allowed = await checkIpRateLimit("checkout", ip, 10);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const packId = typeof body?.packId === "string" ? body.packId : "creator";
    const pack = getCreditPack(packId);

    if (!pack) {
      return NextResponse.json(
        { error: "Unknown credit pack selected." },
        { status: 400 }
      );
    }

    const origin = getOrigin(req);

    // 1. CREEM CHECKOUT (Recommended MoR for global indie makers)
    const creemKey = process.env.CREEM_API_KEY;
    if (creemKey) {
      const productId = process.env[pack.creemEnvKey];
      if (!productId) {
        return NextResponse.json(
          {
            error: `Creem is enabled, but ${pack.creemEnvKey} is missing in Vercel environment variables.`,
            code: "MISSING_PRODUCT_ID",
          },
          { status: 503 }
        );
      }

      const creemBase =
        process.env.CREEM_TEST_MODE === "true"
          ? "https://test-api.creem.io"
          : "https://api.creem.io";

      const creemRes = await fetch(`${creemBase}/v1/checkouts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": creemKey,
        },
        body: JSON.stringify({
          product_id: productId,
          request_id: `bw_${pack.id}_${Date.now()}`,
          success_url: `${origin}/success?provider=creem&pack=${pack.id}`,
          metadata: {
            packId: pack.id,
            credits: String(pack.credits),
          },
        }),
      });

      const creemJson = await creemRes.json().catch(() => ({}));
      if (!creemRes.ok || !creemJson.checkout_url) {
        return NextResponse.json(
          {
            error:
              creemJson?.message ||
              "Failed to create Creem checkout session. Please check CREEM_API_KEY and product IDs.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        provider: "creem",
        checkoutUrl: creemJson.checkout_url,
      });
    }

    // 2. STRIPE CHECKOUT (Direct REST call — zero SDK bloat)
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey) {
      const params = new URLSearchParams();
      params.set("mode", "payment");
      params.set(
        "success_url",
        `${origin}/success?provider=stripe&pack=${pack.id}&session_id={CHECKOUT_SESSION_ID}`
      );
      params.set("cancel_url", `${origin}/pricing?canceled=1`);
      params.set("line_items[0][price_data][currency]", "usd");
      params.set(
        "line_items[0][price_data][unit_amount]",
        String(pack.priceCents)
      );
      params.set(
        "line_items[0][price_data][product_data][name]",
        `BlackWhiteAIPhoto — ${pack.name} (${pack.credits} AI Studio Credits)`
      );
      params.set(
        "line_items[0][price_data][product_data][description]",
        pack.tagline
      );
      params.set("line_items[0][quantity]", "1");
      params.set("metadata[packId]", pack.id);
      params.set("metadata[credits]", String(pack.credits));

      const stripeRes = await fetch(
        "https://api.stripe.com/v1/checkout/sessions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: params.toString(),
        }
      );

      const stripeJson = await stripeRes.json().catch(() => ({}));
      if (!stripeRes.ok || !stripeJson.url) {
        return NextResponse.json(
          {
            error:
              stripeJson?.error?.message ||
              "Failed to create Stripe checkout session.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        provider: "stripe",
        checkoutUrl: stripeJson.url,
      });
    }

    // 3. NO PAYMENT PROVIDER CONFIGURED YET
    return NextResponse.json(
      {
        code: "PAYMENTS_NOT_CONFIGURED",
        error:
          "Online checkout is almost ready! Configure CREEM_API_KEY or STRIPE_SECRET_KEY in Vercel to accept live USD payments.",
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to start checkout right now." },
      { status: 500 }
    );
  }
}
