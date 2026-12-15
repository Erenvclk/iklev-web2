// Basit, bellek-içi sabit pencereli rate limiter.
//
// Sınırlama: Serverless ortamda (Vercel) her instance kendi Map'ini tutar;
// bu yüzden dağıtık saldırılara karşı tam koruma sağlamaz. İlk savunma hattı
// olarak yeterlidir; trafik artarsa Vercel Firewall veya Redis tabanlı bir
// çözüme geçilmelidir.

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_TRACKED_KEYS = 10_000;

function pruneExpired(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  if (buckets.size >= MAX_TRACKED_KEYS) pruneExpired(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const retryAfterSeconds = Math.ceil((bucket.resetAt - now) / 1000);
  if (bucket.count >= maxRequests) return { allowed: false, retryAfterSeconds };

  bucket.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
