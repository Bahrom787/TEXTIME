// Abuse and cost limits for /api/chat. Files starting with "_" in api/ are not deployed as
// endpoints, so this is a helper module only. The counters live in _store.js.
import { createHash } from 'node:crypto'

const positive = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback
}

export const limitsFromEnv = (env = process.env) => ({
  perMinute: positive(env.AI_RATE_LIMIT_PER_MINUTE, 8),
  allPerMinute: positive(env.AI_TOTAL_PER_MINUTE, 60),
  clientPerDay: positive(env.AI_CLIENT_DAILY_LIMIT, 40),
  perDay: positive(env.AI_DAILY_REQUEST_LIMIT, 300),
  tokensPerDay: positive(env.AI_DAILY_TOKEN_LIMIT, 600_000),
  maxOutputTokens: positive(env.AI_MAX_OUTPUT_TOKENS, 400),
})

const MINUTE = 60
const DAY = 24 * 60 * MINUTE

const secondsToMidnightUtc = t => {
  const next = new Date(t)
  next.setUTCHours(24, 0, 0, 0)
  return Math.max(1, Math.ceil((next.getTime() - t) / 1000))
}

export function createLimiter(limits, store, now = () => Date.now()) {
  const minute = t => Math.floor(t / 60_000)
  const day = t => new Date(t).toISOString().slice(0, 10)
  const toNextMinute = t => Math.max(1, Math.ceil(((minute(t) + 1) * 60_000 - t) / 1000))

  return {
    // Counts every request, valid or not, so that malformed ones cannot be sent for free.
    async admit(client) {
      const t = now()
      const own = await store.add(`chat:min:${minute(t)}:${client}`, 1, 2 * MINUTE)
      if (own > limits.perMinute) return { ok: false, reason: 'rate', retryAfter: toNextMinute(t) }
      const all = await store.add(`chat:min:${minute(t)}:all`, 1, 2 * MINUTE)
      if (all > limits.allPerMinute) return { ok: false, reason: 'rate', retryAfter: toNextMinute(t) }
      return { ok: true }
    },

    // Counts requests that will reach the model. The tokens are taken from the day's budget before
    // the call, at their highest possible number, and the unused part is given back by settle().
    async reserve(client, tokens) {
      const t = now()
      const today = day(t)
      const refused = { ok: false, reason: 'daily', retryAfter: secondsToMidnightUtc(t) }
      if (await store.add(`chat:day:${today}:client:${client}`, 1, 2 * DAY) > limits.clientPerDay) return refused
      if (await store.add(`chat:day:${today}:requests`, 1, 2 * DAY) > limits.perDay) return refused
      const key = `chat:day:${today}:tokens`
      if (await store.add(key, tokens, 2 * DAY) > limits.tokensPerDay) {
        await store.add(key, -tokens, 2 * DAY)
        return refused
      }
      return {
        ok: true,
        settle: async used => {
          if (used !== tokens) await store.add(key, used - tokens, 2 * DAY)
        },
      }
    },
  }
}

// A safe upper guess: Cyrillic, Uzbek and Chinese text takes about one token per 1 to 3 characters.
export const estimateTokens = characters => Math.ceil(characters / 1.5)

// Vercel overwrites x-vercel-forwarded-for, so a visitor cannot choose it. On another host only
// the last address in x-forwarded-for was written by our own proxy; the ones before it can be made up.
const clientAddress = (request, env) => {
  if (env.VERCEL) return request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-real-ip') || ''
  return (request.headers.get('x-forwarded-for') || '').split(',').at(-1).trim()
}

// One IPv6 customer owns a whole /64 network, so its addresses count as one visitor.
const network = address => (address.includes(':') ? address.toLowerCase().split(':').slice(0, 4).join(':') : address)

// The store never sees addresses, only a hash that changes with the secret of the deployment.
export const clientKey = (request, env = process.env) => {
  const salt = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN || env.AI_GATEWAY_API_KEY || 'local'
  const address = network(clientAddress(request, env).split(',')[0].trim()) || 'unknown'
  return createHash('sha256').update(`${salt}:${address}`).digest('hex').slice(0, 24)
}
