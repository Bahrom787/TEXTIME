import { describe, expect, it } from 'vitest'
import { POST } from './chat.js'

describe('POST /api/chat validation', () => {
  it('rejects malformed messages before contacting the provider', async () => {
    const request = new Request('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify({ messages: [{ role: 'user', parts: [{ type: 'image', url: 'x' }] }] }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)

    expect(response.status).toBe(400)
  })

  it('rejects requests with unsupported languages safely', async () => {
    const request = new Request('http://localhost/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        language: '<script>alert(1)</script>',
        messages: [{ role: 'user', parts: [{ type: 'text', text: 'Hello' }] }],
      }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)

    expect(response.status).toBe(503)
  })
})
describe('CORS for the GitHub Pages build', () => {
  it('answers the preflight only for allowed origins', async () => {
    const { OPTIONS } = await import('./chat.js')
    const allowed = OPTIONS(new Request('http://localhost/api/chat', { method: 'OPTIONS', headers: { origin: 'https://bahrom787.github.io' } }))
    expect(allowed.headers.get('access-control-allow-origin')).toBe('https://bahrom787.github.io')
    const other = OPTIONS(new Request('http://localhost/api/chat', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }))
    expect(other.headers.get('access-control-allow-origin')).toBeNull()
  })
})
