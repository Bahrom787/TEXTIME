import { useEffect, useRef, useState } from 'react'

const palettes = {
  dark: { shadow: '#6b4310', mid: '#ffb549', light: '#fff1d6' },
  light: { shadow: '#4a2f08', mid: '#b97a12', light: '#f1cf8c' },
}

const INTRO_MS = 2600
const BLEED = 6

// Paints the text exactly as CSS lays it out (font, weight, size, letter spacing, baseline),
// so the liquid version lines up with the real text it covers.
const drawMask = (textElement, dpr) => {
  const style = getComputedStyle(textElement)
  const rect = textElement.getBoundingClientRect()
  const mask = document.createElement('canvas')
  mask.width = Math.max(1, Math.round((rect.width + BLEED * 2) * dpr))
  mask.height = Math.max(1, Math.round((rect.height + BLEED * 2) * dpr))
  const context = mask.getContext('2d')
  context.scale(dpr, dpr)
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  context.fillStyle = '#fff'
  const spacing = parseFloat(style.letterSpacing) || 0
  const text = textElement.textContent || ''
  const metrics = context.measureText(text)
  const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent
  const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent
  const baseline = BLEED + (rect.height - (ascent + descent)) / 2 + ascent
  let x = BLEED + (parseFloat(style.paddingLeft) || 0)
  if ('letterSpacing' in context) {
    context.letterSpacing = `${spacing}px`
    context.fillText(text, x, baseline)
  } else {
    for (const char of text) {
      context.fillText(char, x, baseline)
      x += context.measureText(char).width + spacing
    }
  }
  return mask
}

// TEXTIME wordmark with the liquid-metal effect from liquid-logo.
//   mode 'hover'   - plays once when the page opens, then while hovered or focused.
//   mode 'ambient' - plays while on screen and follows the pointer.
// The real text stays in the DOM for screen readers, search and the no-WebGL fallback.
const LiquidLogo = ({ text = 'TEXTIME', mode = 'hover', enabled = false, theme = 'dark', className = '', as = 'span', ...rest }) => {
  const Tag = as
  const hostRef = useRef(null)
  const textRef = useRef(null)
  const markRef = useRef(null)
  const themeRef = useRef(theme)
  const [live, setLive] = useState(false)
  const [ready, setReady] = useState(false)
  themeRef.current = theme

  useEffect(() => {
    if (!enabled) return undefined
    const host = hostRef.current
    const textElement = textRef.current
    const mark = markRef.current
    if (!host || !textElement || !mark) return undefined

    // Created per effect run so its context can be released on cleanup (StrictMode remounts included).
    const canvas = document.createElement('canvas')
    canvas.className = 'liquid-logo__canvas'
    canvas.setAttribute('aria-hidden', 'true')
    mark.appendChild(canvas)

    let stop
    let cancelled = false

    const run = renderer => {
      let frame = 0
      let disposed = false
      let playing = false
      let hovered = false
      let focused = false
      let onScreen = false
      let introUntil = mode === 'hover' ? performance.now() + INTRO_MS : 0
      const pointer = [0.5, 0.5]
      const target = [0.5, 0.5]
      const started = performance.now()
      let appliedTheme = ''

      const rebuildMask = () => {
        if (disposed) return
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        renderer.setMask(drawMask(textElement, dpr))
        // Size the canvas in CSS pixels so it sits exactly over the text at any pixel ratio.
        const textRect = textElement.getBoundingClientRect()
        const markRect = mark.getBoundingClientRect()
        canvas.style.left = `${textRect.left - markRect.left - BLEED}px`
        canvas.style.top = `${textRect.top - markRect.top - BLEED}px`
        canvas.style.width = `${textRect.width + BLEED * 2}px`
        canvas.style.height = `${textRect.height + BLEED * 2}px`
        setReady(true)
      }

      const shouldPlay = () => {
        if (document.hidden) return false
        if (mode === 'ambient') return onScreen
        return onScreen && (hovered || focused || performance.now() < introUntil)
      }

      const tick = now => {
        if (disposed) return
        if (!shouldPlay()) {
          playing = false
          setLive(false)
          return
        }
        if (appliedTheme !== themeRef.current) {
          appliedTheme = themeRef.current
          renderer.setPalette(palettes[appliedTheme] || palettes.dark)
        }
        pointer[0] += (target[0] - pointer[0]) * 0.08
        pointer[1] += (target[1] - pointer[1]) * 0.08
        renderer.draw((now - started) / 1000, pointer)
        frame = requestAnimationFrame(tick)
      }

      const update = () => {
        const next = shouldPlay()
        if (next && !playing) {
          playing = true
          setLive(true)
          frame = requestAnimationFrame(tick)
        }
      }

      const onEnter = () => { hovered = true; update() }
      const onLeave = () => { hovered = false; target[0] = 0.5; target[1] = 0.5 }
      const onMove = event => {
        const rect = host.getBoundingClientRect()
        target[0] = (event.clientX - rect.left) / rect.width
        target[1] = 1 - (event.clientY - rect.top) / rect.height
      }
      const onFocus = event => { focused = event.target.matches?.(':focus-visible') ?? true; update() }
      const onBlur = () => { focused = false }
      host.addEventListener('pointerenter', onEnter)
      host.addEventListener('pointerleave', onLeave)
      host.addEventListener('pointermove', onMove, { passive: true })
      host.addEventListener('focusin', onFocus)
      host.addEventListener('focusout', onBlur)
      document.addEventListener('visibilitychange', update)
      // A GPU reset: stop drawing and let the plain text show again.
      const onContextLost = event => {
        event.preventDefault()
        disposed = true
        cancelAnimationFrame(frame)
        setLive(false)
      }
      canvas.addEventListener('webglcontextlost', onContextLost)

      const visibility = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting
        update()
      })
      visibility.observe(host)
      const resize = new ResizeObserver(rebuildMask)
      resize.observe(textElement)
      document.fonts?.ready.then(rebuildMask)
      rebuildMask()

      return () => {
        disposed = true
        introUntil = 0
        cancelAnimationFrame(frame)
        visibility.disconnect()
        resize.disconnect()
        host.removeEventListener('pointerenter', onEnter)
        host.removeEventListener('pointerleave', onLeave)
        host.removeEventListener('pointermove', onMove)
        host.removeEventListener('focusin', onFocus)
        host.removeEventListener('focusout', onBlur)
        document.removeEventListener('visibilitychange', update)
        canvas.removeEventListener('webglcontextlost', onContextLost)
        renderer.dispose()
        setLive(false)
        setReady(false)
      }
    }

    // The renderer is only downloaded on devices that get the full effect.
    import('../../lib/liquidLogo/LiquidLogoRenderer')
      .then(({ default: LiquidLogoRenderer }) => {
        if (cancelled) return
        try {
          stop = run(new LiquidLogoRenderer(canvas))
        } catch {
          // No WebGL after all: the plain text stays.
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
      stop?.()
      canvas.remove()
    }
  }, [enabled, mode])

  const classes = ['liquid-logo', className, enabled && ready && live ? 'is-live' : ''].filter(Boolean).join(' ')

  return (
    <Tag ref={hostRef} className={classes} {...rest}>
      <span ref={markRef} className="liquid-logo__mark">
        <span ref={textRef} className="liquid-logo__text">{text}</span>
      </span>
    </Tag>
  )
}

export default LiquidLogo
