// Asks /api/chat. Returns { answer } or { answer: null } when the site should answer by itself.
// Never throws: without the AI the assistant works exactly as before, only with ready answers.
const endpoint = import.meta.env.VITE_AI_API_URL || '/api/chat'
const TIMEOUT_MS = 22_000
const MAX_TEXT = 1000
const HISTORY = 6

// After a failure the AI is left alone for a while, so that the visitor does not wait for the same
// failure at every question.
let pausedUntil = 0
const pause = seconds => { pausedUntil = Date.now() + Math.min(Math.max(seconds, 1), 3600) * 1000 }
export const resetAi = () => { pausedUntil = 0 }

const none = { answer: null }

export async function askAi({ question, history = [], language, signal }) {
  if (Date.now() < pausedUntil || question.length > MAX_TEXT) return none
  const messages = [...history.slice(-HISTORY), { role: 'user', text: question }]
    .map(({ role, text }) => ({ role, text: text.slice(0, MAX_TEXT) }))
  try {
    const timeout = AbortSignal.timeout(TIMEOUT_MS)
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language, messages }),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    if (response.status === 429) {
      pause(Number(response.headers.get('Retry-After')) || 60)
      return none
    }
    if (!response.ok) {
      // 400 and 413 are about this question only; anything else means that the AI is off or absent.
      if (response.status !== 400 && response.status !== 413) pause(300)
      return none
    }
    const data = await response.json()
    return typeof data?.answer === 'string' && data.answer.trim() ? { answer: data.answer } : none
  } catch {
    // Static hosting answers with an HTML page, a dead server not at all.
    if (!signal?.aborted) pause(60)
    return none
  }
}
