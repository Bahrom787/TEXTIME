import { useEffect } from 'react'

// Patterns adapted from Magic UI "Magic Card" (a glow that follows the cursor)
// and Eldora UI interactive cards (a slight tilt). One listener serves every
// element with the .spotlight or .tilt class. Touch screens and reduced motion
// get no tilt.
const usePointerEffects = () => {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lastTilt = null

    const resetTilt = element => {
      element.style.removeProperty('--rx')
      element.style.removeProperty('--ry')
    }

    const onMove = event => {
      if (!finePointer.matches) return
      const target = event.target instanceof Element ? event.target : null
      const spot = target?.closest('.spotlight')
      if (spot) {
        const rect = spot.getBoundingClientRect()
        spot.style.setProperty('--mx', `${event.clientX - rect.left}px`)
        spot.style.setProperty('--my', `${event.clientY - rect.top}px`)
      }

      const tilt = reducedMotion.matches ? null : target?.closest('.tilt')
      if (lastTilt && lastTilt !== tilt) resetTilt(lastTilt)
      lastTilt = tilt
      if (tilt) {
        const rect = tilt.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        tilt.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`)
        tilt.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`)
      }
    }

    const onLeave = () => {
      if (lastTilt) resetTilt(lastTilt)
      lastTilt = null
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])
}

export default usePointerEffects
