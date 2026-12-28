// Abuse and cost limits for /api/chat. Files starting with "_" in api/ are not deployed as
// endpoints, so this is a helper module only.
//
// What these limits can and cannot do on Vercel: each function instance keeps its own
// counters in memory. They stop a single client hammering one instance and cap what one
// instance can spend in a day, but several instances together can serve more. The shared,
// enforced limits are the Vercel Firewall rate-limit rule and the AI Gateway budget
// described in docs/AI_ENDPOINT.md; set both before putting AI_GATEWAY_API_KEY in production.

const positive = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback
}

export const limitsFromEnv = (env = process.env) => ({
  perMinute: positive(env.AI_RATE_LIMIT_PER_MINUTE, 8),
  perDay: positive(env.AI_DAILY_REQUEST_LIMIT, 300),
  maxOutputTokens: positive(env.AI_MAX_OUTPUT_TOKENS, 600),
})

// Sliding one-minute window per client plus a fixed daily total for this instance.
export function createLimiter({ perMinute, perDay }, now = () => Date.now()) {
  const hits = new Map()
  let day = ''
  let dayCount = 0

  return function check(client) {
    const t = now()
    const today = new Date(t).toISOString().slice(0, 10)
    if (today !== day) {
      day = today
      dayCount = 0
    }
    if (dayCount >= perDay) return { ok: false, reason: 'daily', retryAfter: secondsToMidnightUtc(t) }

    const recent = (hits.get(client) || []).filter(at => t - at < 60_000)
    if (recent.length >= perMinute) {
      hits.set(client, recent)
      return { ok: false, reason: 'rate', retryAfter: Math.max(1, Math.ceil((recent[0] + 60_000 - t) / 1000)) }
    }
    recent.push(t)
    hits.set(client, recent)
    dayCount += 1
    if (hits.size > 10_000) {
      for (const [key, times] of hits) if (!times.some(at => t - at < 60_000)) hits.delete(key)
    }
    return { ok: true }
  }
}

const secondsToMidnightUtc = t => {
  const next = new Date(t)
  next.setUTCHours(24, 0, 0, 0)
  return Math.max(1, Math.ceil((next.getTime() - t) / 1000))
}

// Vercel puts the client address first in x-forwarded-for and overwrites what the client sent.
export const clientKey = request => {
  const forwarded = request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') || ''
  return forwarded.split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown'
}
