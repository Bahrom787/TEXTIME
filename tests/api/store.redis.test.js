// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createLimiter, limitsFromEnv } from '../../api/_limits.js'
import { createRedisStore } from '../../api/_store.js'
import { startRedisRest } from '../helpers/redisRest.js'

const address = process.env.TEST_REDIS

// CI sets TEST_REDIS and runs a Redis server; locally: TEST_REDIS=127.0.0.1:6379 npm run test:run
describe.skipIf(!address)('limits in a real Redis', () => {
  let rest
  beforeAll(async () => { rest = await startRedisRest(address, 'secret') })
  afterAll(() => rest.stop())
  // Two stores are two instances of the function: nothing is shared but Redis.
  const instance = () => createRedisStore({ url: rest.url, token: 'secret' })

  it('several instances share one limit, also under parallel requests', async () => {
    const client = randomUUID()
    const limits = { ...limitsFromEnv({}), perMinute: 10, allPerMinute: 1_000_000 }
    const now = Date.now()
    const limiters = [1, 2, 3, 4].map(() => createLimiter(limits, instance(), () => now))
    const verdicts = await Promise.all(Array.from({ length: 60 }, (_, i) => limiters[i % 4].admit(client)))
    expect(verdicts.filter(v => v.ok)).toHaveLength(10)
  })

  it('the daily token budget holds under parallel requests and gets unused tokens back', async () => {
    const day = Date.parse('2030-01-01T10:00:00Z') + Math.floor(Math.random() * 20_000) * 86_400_000
    const limits = { ...limitsFromEnv({}), tokensPerDay: 5000 }
    const limiters = [1, 2, 3].map(() => createLimiter(limits, instance(), () => day))
    const taken = await Promise.all(Array.from({ length: 12 }, (_, i) => limiters[i % 3].reserve(randomUUID(), 1000)))
    const passed = taken.filter(v => v.ok)
    expect(passed.length).toBeGreaterThan(0)
    expect(passed.length).toBeLessThanOrEqual(5)
    await Promise.all(passed.map(v => v.settle(100)))
    expect((await limiters[0].reserve(randomUUID(), 4000)).ok).toBe(true)
  })

  it('a wrong token stops the AI instead of removing the limit', async () => {
    const store = createRedisStore({ url: rest.url, token: 'wrong' })
    await expect(store.add('x', 1, 10)).rejects.toThrow('store answered 401')
  })
})
