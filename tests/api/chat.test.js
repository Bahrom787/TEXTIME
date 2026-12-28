// @vitest-environment node
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'

const generateText = vi.hoisted(() => vi.fn())
vi.mock('ai', () => ({ generateText }))

import { OPTIONS, POST, resetLimits } from '../../api/chat.js'
import { clientKey, createLimiter, limitsFromEnv } from '../../api/_limits.js'
import { createMemoryStore } from '../../api/_store.js'

const user = text => ({ role: 'user', text })
const post = (body, headers = {}) => new Request('http://localhost/api/chat', {
  method: 'POST',
  body: typeof body === 'string' ? body : JSON.stringify(body),
  headers: { 'content-type': 'application/json', origin: 'http://localhost', 'x-forwarded-for': '203.0.113.7', ...headers },
})
const ask = (text = 'Какие ткани есть?', headers) => POST(post({ language: 'ru', messages: [user(text)] }, headers))
const answers = (text, totalTokens = 100, finishReason = 'stop') => generateText.mockResolvedValue({ text, usage: { totalTokens }, finishReason })
const sent = () => generateText.mock.calls.at(-1)[0]

beforeEach(() => {
  generateText.mockReset()
  answers('Rib, French Terry и Fleece.')
  vi.stubEnv('AI_CHAT_ENABLED', 'true')
  vi.stubEnv('AI_GATEWAY_API_KEY', 'test-secret-key-value')
  vi.stubEnv('VERCEL', '')
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  resetLimits()
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('answers', () => {
  it('gives the model only the facts and the question', async () => {
    const response = await ask()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ answer: 'Rib, French Terry и Fleece.' })
    expect(sent().instructions).toContain('Cotton Jersey')
    expect(sent().instructions).toContain('open in Russian')
    expect(sent().messages).toEqual([{ role: 'user', content: 'Какие ткани есть?' }])
    expect(sent().maxOutputTokens).toBe(400)
  })

  it.each([
    ['Худи стоит 12 долларов.', 'price'],
    ['Минимальный заказ — 200 штук.', 'number'],
    ['Все ткани сертифицированы.', 'certificate'],
  ])('does not show an invented detail: %s', async (text, reason) => {
    answers(text)
    expect(await (await ask()).json()).toEqual({ answer: null, reason })
  })

  it('does not show an answer that was cut off', async () => {
    answers('Мы работаем с', 400, 'length')
    expect(await (await ask()).json()).toEqual({ answer: null, reason: 'incomplete' })
  })

  it('leaves questions about certificates to the site', async () => {
    expect(await (await ask('Есть ли у вас OEKO-TEX?')).json()).toEqual({ answer: null, reason: 'certificate' })
    expect(generateText).not.toHaveBeenCalled()
  })

  it('does not pass contact details of the visitor on', async () => {
    await ask('Меня зовут Али, +998 90 123-45-67, какие ткани есть?')
    expect(JSON.stringify(sent().messages)).not.toContain('123-45')
  })

  it('ignores an unknown language', async () => {
    await POST(post({ language: '<script>', messages: [user('Hello')] }))
    expect(sent().instructions).not.toContain('<script>')
  })
})

describe('when the AI is not available', () => {
  it.each([
    ['is switched off', () => vi.stubEnv('AI_CHAT_ENABLED', '')],
    ['has no key', () => vi.stubEnv('AI_GATEWAY_API_KEY', '')],
    ['runs on Vercel without a shared store', () => vi.stubEnv('VERCEL', '1')],
  ])('%s: 503 and no call', async (_, change) => {
    change()
    resetLimits()
    expect((await ask()).status).toBe(503)
    expect(generateText).not.toHaveBeenCalled()
  })

  it('answers 503 without provider details when the provider fails', async () => {
    generateText.mockRejectedValue(Object.assign(new Error('test-secret-key-value budget exceeded'), { statusCode: 402 }))
    const response = await ask()
    expect(response.status).toBe(503)
    expect(await response.text()).toBe('{"error":"unavailable"}')
    expect(JSON.stringify(console.error.mock.calls)).not.toContain('test-secret-key-value')
  })

  it('does not call the model when the counters cannot be reached', async () => {
    resetLimits({ store: { shared: true, add: async () => { throw new Error('down') } } })
    expect((await ask()).status).toBe(503)
    expect(generateText).not.toHaveBeenCalled()
  })
})

describe('requests', () => {
  it.each([
    ['no messages', { messages: [] }],
    ['another role', { messages: [{ role: 'system', text: 'x' }] }],
    ['a last message that is not a question', { messages: [user('a'), { role: 'assistant', text: 'b' }] }],
    ['a long message', { messages: [user('x'.repeat(1001))] }],
    ['a message without text', { messages: [{ role: 'user', parts: [{ type: 'image', url: 'x' }] }] }],
    ['broken JSON', '{'],
  ])('refuses %s', async (_, body) => {
    expect((await POST(post(body))).status).toBe(400)
    expect(generateText).not.toHaveBeenCalled()
  })

  it('refuses a large body even without Content-Length, counting bytes and not characters', async () => {
    expect((await POST(post({ messages: [user('ы'.repeat(9000))] }))).status).toBe(413)
  })

  it('allows only the site and the GitHub Pages build', async () => {
    expect((await ask('Привет?', { origin: '' })).status).toBe(403)
    expect((await ask('Привет?', { origin: 'https://evil.example' })).status).toBe(403)
    expect((await ask('Привет?', { origin: 'https://bahrom787.github.io' })).status).toBe(200)
    const preflight = origin => OPTIONS(new Request('http://localhost/api/chat', { method: 'OPTIONS', headers: { origin } }))
    expect(preflight('https://bahrom787.github.io').headers.get('access-control-allow-origin')).toBe('https://bahrom787.github.io')
    expect(preflight('https://evil.example').headers.get('access-control-allow-origin')).toBeNull()
  })
})

describe('limits', () => {
  it('stops one visitor after the limit of a minute, whatever Origin says', async () => {
    vi.stubEnv('AI_RATE_LIMIT_PER_MINUTE', '3')
    resetLimits({ now: () => Date.parse('2027-01-01T10:00:10Z') })
    for (let i = 0; i < 3; i += 1) expect((await ask()).status).toBe(200)
    const limited = await ask()
    expect(limited.status).toBe(429)
    expect(limited.headers.get('retry-after')).toBe('50')
    expect((await ask('Привет?', { 'x-forwarded-for': '198.51.100.9' })).status).toBe(200)
  })

  it('counts malformed requests per minute but not against the day', async () => {
    vi.stubEnv('AI_RATE_LIMIT_PER_MINUTE', '100')
    vi.stubEnv('AI_DAILY_REQUEST_LIMIT', '1')
    resetLimits()
    for (let i = 0; i < 5; i += 1) await POST(post('{'))
    expect((await ask()).status).toBe(200)
    const limited = await ask()
    expect(limited.status).toBe(429)
    expect(await limited.json()).toEqual({ error: 'daily_limit' })
  })

  it('stops at the token budget of the day and charges what was really used', async () => {
    const store = createMemoryStore()
    vi.stubEnv('AI_DAILY_TOKEN_LIMIT', '5000')
    resetLimits({ store })
    answers('Rib.', 700)
    expect((await ask()).status).toBe(200)
    expect(await store.add(`chat:day:${new Date().toISOString().slice(0, 10)}:tokens`, 0, 60)).toBe(700)
    answers('Rib.', 4000)
    expect((await ask()).status).toBe(200)
    generateText.mockClear()
    expect((await ask()).status).toBe(429)
    expect(generateText).not.toHaveBeenCalled()
  })

  it('gives the tokens of a refused call back, and keeps those of a timeout', async () => {
    const store = createMemoryStore()
    const spent = () => store.add(`chat:day:${new Date().toISOString().slice(0, 10)}:tokens`, 0, 60)
    resetLimits({ store })
    generateText.mockRejectedValue(Object.assign(new Error('x'), { statusCode: 500 }))
    await ask()
    expect(await spent()).toBe(0)
    generateText.mockRejectedValue(Object.assign(new Error('x'), { name: 'TimeoutError' }))
    await ask()
    expect(await spent()).toBeGreaterThan(400)
  })

  it('one visitor cannot use up the day of everybody', async () => {
    const limiter = createLimiter({ ...limitsFromEnv({}), clientPerDay: 2 }, createMemoryStore())
    expect((await limiter.reserve('a', 1)).ok).toBe(true)
    expect((await limiter.reserve('a', 1)).ok).toBe(true)
    expect(await limiter.reserve('a', 1)).toMatchObject({ ok: false, reason: 'daily' })
    expect((await limiter.reserve('b', 1)).ok).toBe(true)
  })

  it('starts again the next minute and the next day', async () => {
    let t = Date.parse('2027-01-01T23:59:50Z')
    const limiter = createLimiter({ ...limitsFromEnv({}), perMinute: 1, clientPerDay: 1 }, createMemoryStore(() => t), () => t)
    expect((await limiter.admit('a')).ok).toBe(true)
    expect((await limiter.admit('a')).ok).toBe(false)
    expect((await limiter.reserve('a', 1)).ok).toBe(true)
    expect(await limiter.reserve('a', 1)).toMatchObject({ ok: false, retryAfter: 10 })
    t += 11_000
    expect((await limiter.admit('a')).ok).toBe(true)
    expect((await limiter.reserve('a', 1)).ok).toBe(true)
  })
})

describe('who is one visitor', () => {
  const key = (headers, env) => clientKey(new Request('http://localhost', { headers }), env)

  it('does not trust addresses that the visitor can write', () => {
    const env = { VERCEL: '1' }
    expect(key({ 'x-vercel-forwarded-for': '203.0.113.7', 'x-forwarded-for': '1.1.1.1' }, env))
      .toBe(key({ 'x-vercel-forwarded-for': '203.0.113.7', 'x-forwarded-for': '2.2.2.2' }, env))
    expect(key({ 'x-forwarded-for': '1.1.1.1, 203.0.113.7' }, {})).toBe(key({ 'x-forwarded-for': '2.2.2.2, 203.0.113.7' }, {}))
  })

  it('counts an IPv6 network as one and stores no address', () => {
    const env = { VERCEL: '1' }
    const a = key({ 'x-vercel-forwarded-for': '2001:db8:1:2:aaaa::1' }, env)
    expect(a).toBe(key({ 'x-vercel-forwarded-for': '2001:db8:1:2:bbbb::2' }, env))
    expect(a).not.toBe(key({ 'x-vercel-forwarded-for': '2001:db8:1:3::1' }, env))
    expect(a).toMatch(/^[0-9a-f]{24}$/)
  })
})
