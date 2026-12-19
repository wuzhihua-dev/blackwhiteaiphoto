import crypto from "crypto";
import { NextResponse } from "next/server";

/**
 * Stripe webhook endpoint verifying `stripe-signature` using HMAC-SHA256.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  const sigHeader = req.headers.get("stripe-signature") || "";
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (secret) {
    const parts = Object.fromEntries(
      sigHeader.split(",").map((part) => {
        const [k, v] = part.split("=");
        return [k?.trim(), v?.trim()];
      })
    );
    const timestamp = parts["t"];
    const v1 = parts["v1"];
    if (!timestamp || !v1) {
      return NextResponse.json({ error: "Missing signature" }, { status: 401 });
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${timestamp}.${rawBody}`)
      .digest("hex");

    const a = Buffer.from(v1);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  try {
    const event = JSON.parse(rawBody);
    console.log("[stripe-webhook]", event?.type, event?.data?.object?.id);
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
