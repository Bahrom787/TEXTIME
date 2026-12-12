// Registers the service worker (production only) and checks for a new version
// whenever the installed app comes back to the screen.
export function registerServiceWorker({ base = import.meta.env.BASE_URL, enabled = import.meta.env.PROD } = {}) {
  if (!enabled || typeof window === 'undefined' || !('serviceWorker' in navigator)) return

  const register = async () => {
    try {
      const registration = await navigator.serviceWorker.register(`${base}sw.js`, { scope: base })
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {})
      })
    } catch (error) {
      console.warn('[pwa] service worker registration failed', error)
    }
  }

  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}

export const isStandalone = () => {
  if (typeof window === 'undefined') return false
  const media = typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches
  return Boolean(media || window.navigator.standalone === true)
}

export const isIosSafari = (userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '', maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0) => {
  const iosDevice = /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)
  const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser|GSA\//i.test(userAgent)
  return iosDevice && /Safari/i.test(userAgent) && !otherBrowser
}
