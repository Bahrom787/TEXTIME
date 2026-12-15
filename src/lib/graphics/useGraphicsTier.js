import { useEffect, useState } from 'react'
import { getGraphicsTier } from './capabilities'

// The tier is read after the first paint, so the page always renders its static look first
// and WebGL code is only downloaded once the browser is idle.
const useGraphicsTier = () => {
  const [tier, setTier] = useState('off')

  useEffect(() => {
    let cancelled = false
    const update = () => {
      if (!cancelled) setTier(getGraphicsTier())
    }
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(update, { timeout: 1500 })
      : window.setTimeout(update, 400)

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    reduced?.addEventListener?.('change', update)
    return () => {
      cancelled = true
      if (window.cancelIdleCallback && typeof idle === 'number' && window.requestIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
      reduced?.removeEventListener?.('change', update)
    }
  }, [])

  return tier
}

export default useGraphicsTier
