import { convertToModelMessages, streamText } from 'ai'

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
  const language = typeof payload.language === 'string' ? payload.language : 'auto'
  const valid = messages.length > 0 && messages.every(message =>
    ['user', 'assistant'].includes(message?.role) &&
    Array.isArray(message.parts) &&
    message.parts.every(part => part && typeof part.type === 'string' && (part.type !== 'text' || (typeof part.text === 'string' && part.text.length <= 2000))),
  )
  if (!valid) return new Response('Invalid messages', { status: 400 })

  try {
    const result = streamText({
      model: process.env.AI_MODEL || 'openai/gpt-4o-mini',
      system: `${system}\nCurrent site language: ${language}.`,
      messages: await convertToModelMessages(messages),
      abortSignal: AbortSignal.timeout(25000),
      onError: ({ error }) => console.error('[api/chat] generation failed', error),
    })

    return result.toUIMessageStreamResponse({
      originalMessages: messages,
      onError: () => 'AI unavailable',
    })
  } catch (error) {
    console.error('[api/chat] generation failed', error)
    return new Response('AI unavailable', { status: 503 })
  }
}
