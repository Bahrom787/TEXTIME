import { generateText } from 'ai'

export const maxDuration = 30

const system = `You are the TEXTIME website assistant for a wholesale clothing manufacturer in Tashkent.
Help visitors with clothing production, materials, private label, samples and order preparation. TEXTIME works with brands, shops and wholesale buyers.
Never invent prices, minimum quantities, lead times, certifications or completed projects. Say that a manager must confirm them.
For an estimate, collect product type, quantity, sizes, color, fabric/GSM, branding, destination country and contact details.
You may answer general questions outside TEXTIME normally. Be concise, helpful and answer in the user's language.`

export async function POST(request) {
  let payload
  try { payload = await request.json() } catch { return new Response('Invalid JSON', { status: 400 }) }
  const messages = Array.isArray(payload.messages) ? payload.messages.slice(-12) : []
  const valid = messages.length > 0 && messages.every(message =>
    ['user', 'assistant'].includes(message?.role) && typeof message.content === 'string' && message.content.length <= 2000,
  )
  if (!valid) return new Response('Invalid messages', { status: 400 })

  try {
    const { text } = await generateText({ model: 'openai/gpt-5.6-terra-fast', system, messages, abortSignal: AbortSignal.timeout(25000) })
    return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  } catch (error) {
    console.error('[api/chat] generation failed', error)
    return new Response('AI unavailable', { status: 503 })
  }
}
