import { useEffect, useState } from 'react'
import { getSiteCopy } from '../../i18n/siteCopy'
import { isIosSafari, isStandalone } from '../../lib/pwa'

export const dismissKey = 'textime-install-dismissed'
const dismissDays = 14
const showDelayMs = 6000

const recentlyDismissed = () => {
  try {
    const at = Number(localStorage.getItem(dismissKey))
    return Number.isFinite(at) && at > 0 && Date.now() - at < dismissDays * 24 * 60 * 60 * 1000
  } catch {
    return false
  }
}

const ShareIcon = () => (
  <svg className="install-prompt__share" width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6 9H5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1h-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const InstallPrompt = ({ language = 'ru', delayMs = showDelayMs }) => {
  const copy = getSiteCopy(language).install
  const [deferred, setDeferred] = useState(null)
  const [mode, setMode] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return undefined
    let timer

    const showLater = nextMode => {
      setMode(nextMode)
      clearTimeout(timer)
      timer = setTimeout(() => setVisible(true), delayMs)
    }

    const onBeforeInstall = event => {
      event.preventDefault()
      setDeferred(event)
      showLater('prompt')
    }
    const onInstalled = () => {
      setVisible(false)
      setDeferred(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    if (isIosSafari()) showLater('ios')

    return () => {
      clearTimeout(timer)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [delayMs])

  const dismiss = () => {
    setVisible(false)
    try {
      localStorage.setItem(dismissKey, String(Date.now()))
    } catch {
      // Storage may be unavailable in private mode.
    }
  }

  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    try {
      await deferred.userChoice
    } finally {
      setDeferred(null)
      setVisible(false)
    }
  }

  if (!visible || !mode) return null

  return (
    <aside className="install-prompt" role="dialog" aria-modal="false" aria-labelledby="install-prompt-title">
      <img className="install-prompt__icon" src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" width="40" height="40" />
      <div className="install-prompt__body">
        <strong id="install-prompt-title">{copy.title}</strong>
        {mode === 'ios'
          ? <p><ShareIcon /> {copy.ios}</p>
          : <p>{copy.text}</p>}
      </div>
      <div className="install-prompt__actions">
        {mode === 'prompt' && <button type="button" className="install-prompt__install" onClick={install}>{copy.button}</button>}
        <button type="button" className="install-prompt__close" onClick={dismiss} aria-label={copy.close} title={copy.close}>×</button>
      </div>
    </aside>
  )
}

export default InstallPrompt
