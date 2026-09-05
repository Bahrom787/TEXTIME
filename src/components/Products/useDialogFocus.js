import { useEffect, useRef } from 'react'

export default function useDialogFocus(isOpen, onClose) {
  const dialogRef = useRef(null)
  const openerRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!isOpen) return
    openerRef.current = document.activeElement
    const dialog = dialogRef.current
    dialog?.focus()
    const onKeyDown = event => {
      if (event.key === 'Escape') closeRef.current()
      if (event.key !== 'Tab') return
      const items = [...dialog.querySelectorAll('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(item => !item.disabled)
      if (!items.length) return event.preventDefault()
      const [first, last] = [items[0], items[items.length - 1]]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => { document.removeEventListener('keydown', onKeyDown); openerRef.current?.focus() }
  }, [isOpen])

  return dialogRef
}
