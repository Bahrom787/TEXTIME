import { useEffect } from 'react'

// Adds `is-paused` to the element while it is off screen, so its CSS animations stop.
const usePauseOffscreen = ref => {
  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => {
      element.classList.toggle('is-paused', !entry.isIntersecting)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
}

export default usePauseOffscreen
