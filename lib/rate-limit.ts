type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export async function enforceRateLimit(
  request: Request,
  namespace: string,
  limit = 20,
  windowSeconds = 60
): Promise<{ allowed: boolean; retryAfter: number }> {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  const key = `${namespace}:${ip}`;
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const base = redisUrl.replace(/\/$/, "");
      const headers = { Authorization: `Bearer ${redisToken}` };
      const increment = await fetch(`${base}/incr/${encodeURIComponent(key)}`, {
        headers, cache: "no-store", signal: AbortSignal.timeout(2500)
      });
      if (!increment.ok) throw new Error("Rate-limit store unavailable");
      const payload = await increment.json();
      const count = Number(payload.result);
      if (count === 1) {
        await fetch(`${base}/expire/${encodeURIComponent(key)}/${windowSeconds}`, {
          headers, cache: "no-store", signal: AbortSignal.timeout(2500)
        });
      }
      return { allowed: Number.isFinite(count) && count <= limit, retryAfter: windowSeconds };
    } catch {
      return { allowed: false, retryAfter: 30 };
    }
  }

  // Development fallback only. Configure Upstash for a shared, durable limit across Vercel instances.
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, retryAfter: windowSeconds };
  }
  current.count += 1;
  return { allowed: current.count <= limit, retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
}
