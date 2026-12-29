// Where the counters of /api/chat live.
//
// Serverless functions run in several instances at once, and each has its own memory, so counters
// in memory are not a limit. In production they live in Redis, reached over HTTP: the REST API of
// Upstash, which the Vercel Marketplace connects to a project (KV_REST_API_URL and
// KV_REST_API_TOKEN appear by themselves). INCRBY is atomic, so parallel requests cannot slip through.

const TIMEOUT_MS = 2000

export class StoreError extends Error {
  constructor(message) {
    super(message)
    this.name = 'StoreError'
  }
}

export function createMemoryStore(now = () => Date.now()) {
  const values = new Map()
  return {
    shared: false,
    async add(key, by, ttlSeconds) {
      const t = now()
      if (values.size > 10_000) for (const [k, v] of values) if (v.expires <= t) values.delete(k)
      const old = values.get(key)
      const value = (old && old.expires > t ? old.value : 0) + by
      values.set(key, { value, expires: t + ttlSeconds * 1000 })
      return value
    },
  }
}

export function createRedisStore({ url, token, fetch: send = globalThis.fetch }) {
  const endpoint = `${url.replace(/\/+$/, '')}/multi-exec`
  return {
    shared: true,
    async add(key, by, ttlSeconds) {
      let results
      try {
        const response = await send(endpoint, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify([['INCRBY', key, String(by)], ['EXPIRE', key, String(ttlSeconds)]]),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        })
        if (!response.ok) throw new StoreError(`store answered ${response.status}`)
        results = await response.json()
      } catch (error) {
        throw error instanceof StoreError ? error : new StoreError(`store unreachable: ${error?.name}`)
      }
      const value = Number(results?.[0]?.result)
      if (!Number.isFinite(value)) throw new StoreError('store gave no number')
      return value
    },
  }
}

export function storeFromEnv(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? createRedisStore({ url, token }) : createMemoryStore()
}
