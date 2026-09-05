import { convertToModelMessages, streamText } from 'ai'

export const maxDuration = 30

const system = `You are the TEXTIME website assistant for a wholesale clothing manufacturer in Tashkent.
Help visitors with clothing production, materials, private label, samples and order preparation. TEXTIME works with brands, shops and wholesale buyers.
Never invent prices, minimum quantities, lead times, certifications or completed projects. Say that a manager must confirm them.
For an estimate, collect product type, quantity, sizes, color, fabric/GSM, branding, destination country and contact details.
You may answer general questions outside TEXTIME normally. Be concise, helpful and answer in the user's language.`

const supportedLanguages = new Set(['ru', 'en', 'uz', 'zh', 'tr'])
const maxBodyBytes = 64 * 1024
const maxMessages = 12
const maxTextLength = 2000

const isTextPart = part => (
  part && part.type === 'text' && typeof part.text === 'string' && part.text.length <= maxTextLength
)

export async function POST(request) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > maxBodyBytes) return new Response('Request too large', { status: 413 })

  let payload
  try { payload = await request.json() } catch { return new Response('Invalid JSON', { status: 400 }) }
  const messages = Array.isArray(payload?.messages) ? payload.messages.slice(-maxMessages) : []
  const language = supportedLanguages.has(payload?.language) ? payload.language : 'auto'
  const valid = messages.length > 0 && messages.length <= maxMessages && messages.every(message =>
    ['user', 'assistant'].includes(message?.role) &&
    Array.isArray(message.parts) &&
    message.parts.length > 0 &&
    message.parts.every(isTextPart),
  )
  if (!valid) return new Response('Invalid messages', { status: 400 })

  if (!process.env.AI_GATEWAY_API_KEY) {
    console.error('[api/chat] AI_GATEWAY_API_KEY is not configured')
    return new Response('AI unavailable', { status: 503 })
  }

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
