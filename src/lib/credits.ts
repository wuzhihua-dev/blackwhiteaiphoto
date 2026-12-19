import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "bw_studio_wallet";

export interface WalletPayload {
  credits: number;
  /** Keep track of redeemed checkout session IDs to prevent double-claiming */
  redeemed: string[];
  updatedAt: number;
}

function getSigningSecret(): string {
  return (
    process.env.CREDITS_SECRET ||
    process.env.CREEM_API_KEY ||
    process.env.STRIPE_SECRET_KEY ||
    "bw-studio-dev-fallback-secret-change-in-prod"
  );
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
}

export function encodeWallet(payload: WalletPayload): string {
  const safePayload: WalletPayload = {
    credits: Math.max(0, Math.floor(payload.credits)),
    // Retain up to 25 most recent redeemed order IDs to keep cookie compact
    redeemed: payload.redeemed.slice(-25),
    updatedAt: Date.now(),
  };
  const encoded = Buffer.from(JSON.stringify(safePayload), "utf8").toString(
    "base64url"
  );
  const sig = sign(encoded);
  return `${encoded}.${sig}`;
}

export function decodeWallet(raw: string | undefined): WalletPayload {
  const empty: WalletPayload = { credits: 0, redeemed: [], updatedAt: 0 };
  if (!raw || !raw.includes(".")) return empty;

  const [encoded, providedSig] = raw.split(".");
  if (!encoded || !providedSig) return empty;

  const expectedSig = sign(encoded);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return empty;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<WalletPayload>;
    return {
      credits: typeof parsed.credits === "number" && parsed.credits > 0 ? Math.floor(parsed.credits) : 0,
      redeemed: Array.isArray(parsed.redeemed) ? parsed.redeemed.filter((x): x is string => typeof x === "string") : [],
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
    };
  } catch {
    return empty;
  }
}

export async function readWallet(): Promise<WalletPayload> {
  const store = await cookies();
  return decodeWallet(store.get(COOKIE_NAME)?.value);
}

export async function writeWallet(payload: WalletPayload): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encodeWallet(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 year
  });
}

export function getPaymentProviderStatus() {
  const hasCreem = Boolean(process.env.CREEM_API_KEY);
  const hasStripe = Boolean(process.env.STRIPE_SECRET_KEY);
  const hasFal = Boolean(process.env.FAL_KEY);
  const hasOpenAi = Boolean(process.env.OPENAI_API_KEY);

  return {
    paymentProvider: hasCreem ? "creem" : hasStripe ? "stripe" : "none",
    aiProvider: hasFal ? "fal" : hasOpenAi ? "openai" : "none",
    paymentsLive: hasCreem || hasStripe,
    aiLive: hasFal || hasOpenAi,
  };
}
