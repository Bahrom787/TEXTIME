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

// Sites on other origins (the GitHub Pages build) that may call this endpoint from the browser.
const allowedOrigins = (process.env.AI_ALLOWED_ORIGINS || 'https://bahrom787.github.io')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

const corsHeaders = request => {
  const origin = request.headers.get('origin')
  if (!origin || !allowedOrigins.includes(origin)) return {}
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

const reply = (request, body, status) => new Response(body, { status, headers: corsHeaders(request) })

export function OPTIONS(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) })
}

const isTextPart = part => (
  part && part.type === 'text' && typeof part.text === 'string' && part.text.length <= maxTextLength
)

export async function POST(request) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > maxBodyBytes) return reply(request, 'Request too large', 413)

  let payload
  try { payload = await request.json() } catch { return reply(request, 'Invalid JSON', 400) }
  const messages = Array.isArray(payload?.messages) ? payload.messages.slice(-maxMessages) : []
  const language = supportedLanguages.has(payload?.language) ? payload.language : 'auto'
  const valid = messages.length > 0 && messages.length <= maxMessages && messages.every(message =>
    ['user', 'assistant'].includes(message?.role) &&
    Array.isArray(message.parts) &&
    message.parts.length > 0 &&
    message.parts.every(isTextPart),
  )
  if (!valid) return reply(request, 'Invalid messages', 400)

  // On Vercel the AI SDK signs in to AI Gateway with the project's OIDC token,
  // so no key is needed there. Elsewhere (local dev, another host) a key is required.
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL) {
    console.error('[api/chat] No AI Gateway credentials: set AI_GATEWAY_API_KEY or deploy on Vercel')
    return reply(request, 'AI unavailable', 503)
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
      headers: corsHeaders(request),
      onError: () => 'AI unavailable',
    })
  } catch (error) {
    console.error('[api/chat] generation failed', error)
    return reply(request, 'AI unavailable', 503)
  }
}
