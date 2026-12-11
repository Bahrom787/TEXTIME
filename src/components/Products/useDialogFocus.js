import { useEffect, useRef } from 'react'
import { lockScroll, unlockScroll } from '../../lib/scrollLock'

// Open dialogs, the last one is on top. Only the top dialog reacts to Escape and Tab,
// so closing a product card opened over the full catalog leaves the catalog open.
const openDialogs = []

const focusableSelector = 'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

export default function useDialogFocus(isOpen, onClose) {
  const dialogRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!isOpen) return
    const opener = document.activeElement
    const token = {}
    openDialogs.push(token)
    lockScroll()
    const dialog = dialogRef.current
    dialog?.focus({ preventScroll: true })

    const onKeyDown = event => {
      if (openDialogs[openDialogs.length - 1] !== token || !dialog) return
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...dialog.querySelectorAll(focusableSelector)].filter(item => !item.disabled)
      if (!items.length) { event.preventDefault(); return }
      const [first, last] = [items[0], items[items.length - 1]]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      const index = openDialogs.indexOf(token)
      if (index >= 0) openDialogs.splice(index, 1)
      unlockScroll()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [isOpen])

  return dialogRef
}
