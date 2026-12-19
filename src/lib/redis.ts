/**
 * Minimal, zero-dependency Upstash / Vercel KV REST client with atomic Lua scripts
 * to eliminate cookie replay, cross-browser order replay, race-condition double-spend,
 * and runaway API bills.
 */

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function isRedisConfigured(): boolean {
  return Boolean(getRedisConfig());
}

async function redisCmd<T = unknown>(command: (string | number)[]): Promise<T> {
  const cfg = getRedisConfig();
  if (!cfg) {
    throw new Error("REDIS_NOT_CONFIGURED");
  }

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Redis HTTP ${res.status}: ${text.slice(0, 120)}`);
  }

  const json = (await res.json()) as { result?: T; error?: string };
  if (json.error) {
    throw new Error(`Redis error: ${json.error}`);
  }
  return json.result as T;
}

const ONE_YEAR_SEC = 60 * 60 * 24 * 365;

export async function getServerCredits(walletId: string): Promise<number> {
  if (!isRedisConfigured()) return 0;
  const val = await redisCmd<string | number | null>(["GET", `bw:wallet:${walletId}`]);
  const n = Number(val ?? 0);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/**
 * Atomically locks `orderId` globally so an order can NEVER be claimed twice
 * (even across Incognito windows, different browsers, or concurrent requests),
 * then credits `walletId`.
 */
export async function atomicClaimOrder(
  orderId: string,
  walletId: string,
  creditsToAdd: number
): Promise<{ claimed: boolean; totalCredits: number }> {
  const lua = `
    local orderKey = KEYS[1]
    local walletKey = KEYS[2]
    local walletId = ARGV[1]
    local addCredits = tonumber(ARGV[2])
    local ttl = tonumber(ARGV[3])

    local locked = redis.call("SET", orderKey, walletId, "NX", "EX", ttl)
    if not locked then
      local cur = tonumber(redis.call("GET", walletKey) or "0")
      return {0, cur}
    end

    local nextBal = redis.call("INCRBY", walletKey, addCredits)
    redis.call("EXPIRE", walletKey, ttl)
    return {1, nextBal}
  `;

  const result = await redisCmd<[number, number]>([
    "EVAL",
    lua,
    "2",
    `bw:order:${orderId}`,
    `bw:wallet:${walletId}`,
    walletId,
    String(creditsToAdd),
    String(ONE_YEAR_SEC),
  ]);

  return {
    claimed: Number(result?.[0]) === 1,
    totalCredits: Math.max(0, Number(result?.[1] ?? 0)),
  };
}

export type ReserveOutcome =
  | { ok: true; remainingCredits: number }
  | { ok: false; reason: "RATE_LIMITED" | "DAILY_CAP_REACHED" | "INSUFFICIENT_CREDITS"; credits: number };

/**
 * Atomically checks IP rate limit, global daily AI spend circuit breaker,
 * AND wallet balance — deducting credits BEFORE calling upstream GPU APIs
 * so parallel concurrent requests can never double-spend.
 */
export async function atomicReserveCredit(params: {
  walletId: string;
  ip: string;
  cost: number;
  maxPerMinutePerIp?: number;
  maxDailyGlobal?: number;
}): Promise<ReserveOutcome> {
  const now = new Date();
  const minuteBucket = Math.floor(now.getTime() / 60_000);
  const dayBucket = now.toISOString().slice(0, 10); // YYYY-MM-DD UTC

  const maxPerMin = params.maxPerMinutePerIp ?? 6;
  const maxDaily =
    params.maxDailyGlobal ??
    Math.max(10, Number(process.env.MAX_DAILY_AI_GENERATIONS || "100"));

  const lua = `
    local walletKey = KEYS[1]
    local rlKey = KEYS[2]
    local capKey = KEYS[3]
    local cost = tonumber(ARGV[1])
    local maxPerMin = tonumber(ARGV[2])
    local maxDaily = tonumber(ARGV[3])

    local rl = redis.call("INCR", rlKey)
    if rl == 1 then
      redis.call("EXPIRE", rlKey, 70)
    end
    if rl > maxPerMin then
      local cur = tonumber(redis.call("GET", walletKey) or "0")
      return {-1, cur}
    end

    local cur = tonumber(redis.call("GET", walletKey) or "0")
    if cur < cost then
      return {-2, cur}
    end

    local daily = tonumber(redis.call("GET", capKey) or "0")
    if daily >= maxDaily then
      return {-3, cur}
    end

    local nextBal = redis.call("DECRBY", walletKey, cost)
    local nextDaily = redis.call("INCR", capKey)
    if nextDaily == 1 then
      redis.call("EXPIRE", capKey, 172800)
    end
    return {1, nextBal}
  `;

  const res = await redisCmd<[number, number]>([
    "EVAL",
    lua,
    "3",
    `bw:wallet:${params.walletId}`,
    `bw:rl:ai:${params.ip}:${minuteBucket}`,
    `bw:cap:ai:${dayBucket}`,
    String(params.cost),
    String(maxPerMin),
    String(maxDaily),
  ]);

  const code = Number(res?.[0] ?? 0);
  const bal = Math.max(0, Number(res?.[1] ?? 0));

  if (code === 1) return { ok: true, remainingCredits: bal };
  if (code === -1) return { ok: false, reason: "RATE_LIMITED", credits: bal };
  if (code === -3) return { ok: false, reason: "DAILY_CAP_REACHED", credits: bal };
  return { ok: false, reason: "INSUFFICIENT_CREDITS", credits: bal };
}

/** Refund credits automatically if upstream AI provider errors/times out */
export async function atomicRefundCredit(
  walletId: string,
  cost: number
): Promise<number> {
  const next = await redisCmd<number>([
    "INCRBY",
    `bw:wallet:${walletId}`,
    String(cost),
  ]);
  await redisCmd(["EXPIRE", `bw:wallet:${walletId}`, String(ONE_YEAR_SEC)]).catch(
    () => {}
  );
  return Math.max(0, Number(next ?? 0));
}

/** Simple IP rate limiter for checkout/verify endpoints to stop brute-force probing */
export async function checkIpRateLimit(
  scope: string,
  ip: string,
  maxPerMinute = 15
): Promise<boolean> {
  if (!isRedisConfigured()) return true;
  const minuteBucket = Math.floor(Date.now() / 60_000);
  const key = `bw:rl:${scope}:${ip}:${minuteBucket}`;
  const count = await redisCmd<number>(["INCR", key]);
  if (count === 1) {
    await redisCmd(["EXPIRE", key, "70"]).catch(() => {});
  }
  return count <= maxPerMinute;
}
