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