import crypto from "crypto";
import { NextResponse } from "next/server";

/**
 * Creem webhook endpoint (https://docs.creem.io/learn/webhooks/verify-webhook-requests).
 * Verifies the `creem-signature` HMAC-SHA256 header when CREEM_WEBHOOK_SECRET is configured.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("creem-signature") || "";
  const secret = process.env.CREEM_WEBHOOK_SECRET;

  if (secret) {
    const computed = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const a = Buffer.from(signature);
    const b = Buffer.from(computed);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  try {
    const event = JSON.parse(rawBody);
    // Log order completion for Vercel Observability / future DB sync
    console.log("[creem-webhook]", event?.eventType || event?.type, event?.object?.id);
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
