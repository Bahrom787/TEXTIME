import { convertToModelMessages, streamText } from 'ai'
import { clientKey, createLimiter, limitsFromEnv } from './_limits.js'

export const maxDuration = 30

const system = `You are the TEXTIME website assistant for a wholesale clothing manufacturer in Tashkent.
Help visitors with clothing production, materials, private label, samples and order preparation. TEXTIME works with brands, shops and wholesale buyers.
Never invent prices, minimum quantities, lead times, certifications or completed projects. Say that a manager must confirm them.
For an estimate, collect product type, quantity, sizes, color, fabric/GSM, branding, destination country and contact details.
Answer only questions about TEXTIME, its products and ordering. For anything else, say briefly that you can only help with TEXTIME and suggest contacting a manager. Be concise and answer in the user's language.`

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

const reply = (request, body, status, extra = {}) => new Response(body, { status, headers: { ...corsHeaders(request), ...extra } })

let limits = limitsFromEnv()
let limiter = createLimiter(limits)

// Tests change the limits through the environment and start from empty counters.
export const resetLimits = () => {
  limits = limitsFromEnv()
  limiter = createLimiter(limits)
}

// Browsers always send Origin on a POST. Only this site and the listed origins (the GitHub Pages
// build) may call the endpoint; anything else, including requests with no Origin, is refused.
// Scripts can fake the header, so this only keeps casual abuse out: the real limits are the
// rate limiter below, the Vercel Firewall rule and the AI Gateway budget (docs/AI_ENDPOINT.md).
const originAllowed = request => {
  const origin = request.headers.get('origin')
  if (!origin) return false
  if (allowedOrigins.includes(origin)) return true
  try { return origin === new URL(request.url).origin } catch { return false }
}

export function OPTIONS(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) })
}

const isTextPart = part => (
  part && part.type === 'text' && typeof part.text === 'string' && part.text.length <= maxTextLength
)

export async function POST(request) {
  if (!originAllowed(request)) return reply(request, 'Forbidden', 403)

  const verdict = limiter(clientKey(request))
  if (!verdict.ok) {
    const text = verdict.reason === 'daily' ? 'Daily limit reached, try again tomorrow' : 'Too many requests, try again in a minute'
    return reply(request, text, 429, { 'Retry-After': String(verdict.retryAfter) })
  }

  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > maxBodyBytes) return reply(request, 'Request too large', 413)

  let payload
  try {
    const body = await request.text()
    if (body.length > maxBodyBytes) return reply(request, 'Request too large', 413)
    payload = JSON.parse(body)
  } catch { return reply(request, 'Invalid JSON', 400) }
  const messages = Array.isArray(payload?.messages) ? payload.messages.slice(-maxMessages) : []
  const language = supportedLanguages.has(payload?.language) ? payload.language : 'auto'
  const valid = messages.length > 0 && messages.length <= maxMessages && messages.every(message =>
    ['user', 'assistant'].includes(message?.role) &&
    Array.isArray(message.parts) &&
    message.parts.length > 0 &&
    message.parts.every(isTextPart),
  )
  if (!valid) return reply(request, 'Invalid messages', 400)

  if (!process.env.AI_GATEWAY_API_KEY) {
    console.error('[api/chat] AI_GATEWAY_API_KEY is not configured')
    return reply(request, 'AI unavailable', 503)
  }

  try {
    const result = streamText({
      model: process.env.AI_MODEL || 'openai/gpt-4o-mini',
      system: `${system}\nCurrent site language: ${language}.`,
      messages: await convertToModelMessages(messages),
      abortSignal: AbortSignal.timeout(25000),
      maxOutputTokens: limits.maxOutputTokens,
      maxRetries: 1,
      // Logged by type and status only: provider errors can echo request details.
      onError: ({ error }) => console.error('[api/chat] generation failed', error?.name, error?.statusCode ?? ''),
    })

    return result.toUIMessageStreamResponse({
      originalMessages: messages,
      headers: corsHeaders(request),
      onError: () => 'AI unavailable',
    })
  } catch (error) {
    console.error('[api/chat] generation failed', error?.name, error?.statusCode ?? '')
    return reply(request, 'AI unavailable', 503)
  }
}
