import { useEffect, useState } from 'react'

export const MODAL_EXIT_MS = 220

const prefersReducedMotion = () =>
  typeof window === 'undefined' ||
  typeof window.matchMedia !== 'function' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Keeps a dialog in the page for a short exit animation after it is closed.
// Without animation support (tests, reduced motion) it unmounts straight away.
export default function useModalPresence(isOpen, duration = MODAL_EXIT_MS) {
  const [closing, setClosing] = useState(false)
  const [wasOpen, setWasOpen] = useState(isOpen)

  if (wasOpen !== isOpen) {
    setWasOpen(isOpen)
    setClosing(!isOpen && !prefersReducedMotion())
  }

  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(() => setClosing(false), duration)
    return () => clearTimeout(timer)
  }, [closing, duration])

  const isClosing = !isOpen && closing
  return { isRendered: isOpen || isClosing, isClosing }
}
