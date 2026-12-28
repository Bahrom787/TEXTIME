import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST, resetLimits } from '../../api/chat.js'
import { createLimiter } from '../../api/_limits.js'

const post = (body, headers = {}) => new Request('http://localhost/api/chat', {
  method: 'POST',
  body: typeof body === 'string' ? body : JSON.stringify(body),
  headers: { 'content-type': 'application/json', origin: 'http://localhost', 'x-forwarded-for': '203.0.113.7', ...headers },
})
const hello = { messages: [{ role: 'user', parts: [{ type: 'text', text: 'Hello' }] }] }

beforeEach(() => {
  delete process.env.AI_GATEWAY_API_KEY
  resetLimits()
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('POST /api/chat validation', () => {
  it('rejects malformed messages before contacting the provider', async () => {
    const request = post({ messages: [{ role: 'user', parts: [{ type: 'image', url: 'x' }] }] })

    const response = await POST(request)

    expect(response.status).toBe(400)
  })

  it('rejects requests with unsupported languages safely', async () => {
    const request = post({ language: '<script>alert(1)</script>', ...hello })

    const response = await POST(request)

    expect(response.status).toBe(503)
  })
})
describe('CORS for the GitHub Pages build', () => {
  it('answers the preflight only for allowed origins', async () => {
    const { OPTIONS } = await import('../../api/chat.js')
    const allowed = OPTIONS(new Request('http://localhost/api/chat', { method: 'OPTIONS', headers: { origin: 'https://bahrom787.github.io' } }))
    expect(allowed.headers.get('access-control-allow-origin')).toBe('https://bahrom787.github.io')
    const other = OPTIONS(new Request('http://localhost/api/chat', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }))
    expect(other.headers.get('access-control-allow-origin')).toBeNull()
  })
})

describe('abuse and cost limits', () => {
  it('refuses requests without an allowed Origin before doing any work', async () => {
    expect((await POST(post(hello, { origin: '' }))).status).toBe(403)
    expect((await POST(post(hello, { origin: 'https://evil.example' }))).status).toBe(403)
    expect((await POST(post(hello, { origin: 'https://bahrom787.github.io' }))).status).toBe(503)
  })

  it('limits each client per minute and answers 429 with Retry-After', async () => {
    vi.stubEnv('AI_RATE_LIMIT_PER_MINUTE', '3')
    resetLimits()
    for (let i = 0; i < 3; i += 1) expect((await POST(post(hello))).status).toBe(503)
    const limited = await POST(post(hello))
    expect(limited.status).toBe(429)
    expect(Number(limited.headers.get('retry-after'))).toBeGreaterThan(0)
    expect((await POST(post(hello, { 'x-forwarded-for': '198.51.100.9' }))).status).toBe(503)
  })

  it('rejects oversized bodies even without a Content-Length', async () => {
    const big = JSON.stringify({ messages: [{ role: 'user', parts: [{ type: 'text', text: 'x'.repeat(70 * 1024) }] }] })
    expect((await POST(post(big))).status).toBe(413)
  })

  it('never puts the key or provider details into the response', async () => {
    vi.stubEnv('AI_GATEWAY_API_KEY', 'test-secret-key-value')
    const response = await POST(post({ messages: [{ role: 'user', parts: [{ type: 'image' }] }] }))
    expect(await response.text()).not.toContain('test-secret-key-value')
  })
})

describe('limiter', () => {
  it('forgets hits after a minute and stops at the daily total', () => {
    let t = Date.parse('2027-01-01T10:00:00Z')
    const check = createLimiter({ perMinute: 2, perDay: 3 }, () => t)
    expect(check('a').ok).toBe(true)
    expect(check('a').ok).toBe(true)
    expect(check('a')).toMatchObject({ ok: false, reason: 'rate' })
    t += 61_000
    expect(check('a').ok).toBe(true)
    expect(check('b')).toMatchObject({ ok: false, reason: 'daily' })
    t = Date.parse('2027-01-02T00:00:01Z')
    expect(check('b').ok).toBe(true)
  })
})
