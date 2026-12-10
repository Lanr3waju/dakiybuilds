interface BucketEntry {
  timestamps: number[]
}

const buckets = new Map<string, BucketEntry>()

export function checkRateLimit(params: {
  key: string
  limit: number
  windowMs: number
}): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now()
  const cutoff = now - params.windowMs
  const existing = buckets.get(params.key)?.timestamps.filter((t) => t > cutoff) || []

  if (existing.length >= params.limit) {
    const oldest = existing[0] || now
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + params.windowMs - now) / 1000))
    buckets.set(params.key, { timestamps: existing })
    return { allowed: false, remaining: 0, retryAfterSeconds }
  }

  existing.push(now)
  buckets.set(params.key, { timestamps: existing })
  return {
    allowed: true,
    remaining: Math.max(0, params.limit - existing.length),
    retryAfterSeconds: 0,
  }
}
