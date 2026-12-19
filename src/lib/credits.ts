import crypto from "crypto";
import { cookies } from "next/headers";
import { getServerCredits, isRedisConfigured } from "./redis";

const COOKIE_NAME = "bw_wid";

function getSigningSecret(): string | null {
  const secret = process.env.CREDITS_SECRET;
  if (secret && secret.length >= 16) return secret;
  // Never fall back to a public hardcoded secret in production!
  if (process.env.NODE_ENV !== "production") {
    return "local-dev-only-unsigned-wallet-secret";
  }
  return null;
}

export function isWalletSecretConfigured(): boolean {
  return Boolean(getSigningSecret());
}

function sign(value: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

function verifyWalletCookie(raw: string | undefined): string | null {
  const secret = getSigningSecret();
  if (!secret || !raw || !raw.includes(".")) return null;

  const [wid, providedSig] = raw.split(".");
  if (!wid || !providedSig || !/^[a-f0-9-]{36}$/i.test(wid)) return null;

  const expectedSig = sign(wid, secret);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return wid;
}

/** Reads existing signed opaque walletId (NEVER stores balance in cookie). */
export async function getWalletId(): Promise<string | null> {
  const store = await cookies();
  return verifyWalletCookie(store.get(COOKIE_NAME)?.value);
}

/** Returns existing walletId or mints a new HttpOnly signed walletId cookie. */
export async function getOrCreateWalletId(): Promise<string> {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("CREDITS_SECRET_NOT_CONFIGURED");
  }

  const existing = await getWalletId();
  if (existing) return existing;

  const wid = crypto.randomUUID();
  const signed = `${wid}.${sign(wid, secret)}`;
  const store = await cookies();
  store.set(COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return wid;
}

export async function getCurrentCredits(): Promise<number> {
  if (!isRedisConfigured()) return 0;
  const wid = await getWalletId();
  if (!wid) return 0;
  return getServerCredits(wid);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

/** Basic same-origin check to block cross-site CSRF triggers against paid APIs */
export function isSameOriginRequest(req: Request): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      const parsed = new URL(origin);
      return parsed.host === host;
    } catch {
      return false;
    }
  }
  return true;
}

export function getSystemSecurityStatus() {
  const hasCreem = Boolean(process.env.CREEM_API_KEY);
  const hasStripe = Boolean(process.env.STRIPE_SECRET_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasFal = Boolean(process.env.FAL_KEY);
  const hasOpenAi = Boolean(process.env.OPENAI_API_KEY);
  const hasRedis = isRedisConfigured();
  const hasSecret = isWalletSecretConfigured();

  return {
    paymentProvider: hasCreem ? "creem" : hasStripe ? "stripe" : "none",
    aiProvider: hasGemini
      ? "gemini"
      : hasFal
      ? "fal"
      : hasOpenAi
      ? "openai"
      : "none",
    paymentsLive: (hasCreem || hasStripe) && hasRedis && hasSecret,
    aiLive: (hasGemini || hasFal || hasOpenAi) && hasRedis && hasSecret,
    ledgerReady: hasRedis && hasSecret,
  };
}
