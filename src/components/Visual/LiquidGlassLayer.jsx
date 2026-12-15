import { useEffect, useRef } from 'react'
import LiquidGlassRenderer from '../../lib/liquidGlass/LiquidGlassRenderer'

const FRAME_INTERVAL = 1000 / 30
const SOURCE_SCALE = 0.25
// A freshly mounted source canvas is empty for a frame or two; wait so the glass never flashes black.
const WARMUP_FRAMES = 3
const tints = {
  dark: { tint: [0.07, 0.06, 0.1], opacity: 0.42 },
  light: { tint: [1, 1, 1], opacity: 0.5 },
}

const readRadius = element => parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0

// Draws Apple-style liquid glass behind every element marked data-liquid-glass inside
// `areaRef`, refracting the live canvas found by `sourceSelector`. Elements keep their CSS
// glass look until the first WebGL frame lands, and fall back to it if anything fails.
const LiquidGlassLayer = ({ areaRef, sourceSelector, theme = 'dark' }) => {
  const hostRef = useRef(null)
  const themeRef = useRef(theme)
  themeRef.current = theme

  useEffect(() => {
    const area = areaRef.current
    const host = hostRef.current
    if (!area || !host) return undefined

    // The canvas lives only as long as this effect, so its context can be released on cleanup
    // and a remount (StrictMode, theme or tier change) always starts from a fresh context.
    const canvas = document.createElement('canvas')
    host.appendChild(canvas)

    let renderer
    try {
      renderer = new LiquidGlassRenderer(canvas)
    } catch {
      canvas.remove()
      return undefined
    }

    const scratch = document.createElement('canvas')
    const scratchContext = scratch.getContext('2d', { alpha: false })
    const radii = new WeakMap()
    const hovered = new WeakSet()
    let frame = 0
    let lastDraw = 0
    let visible = false
    let running = false
    let lost = false
    let elements = []
    let liveElements = []
    let lastSource = null
    let warmup = 0

    const markLive = next => {
      liveElements.forEach(element => {
        if (!next.includes(element)) element.classList.remove('is-liquid')
      })
      next.forEach(element => element.classList.add('is-liquid'))
      liveElements = next
    }

    const hide = () => {
      if (liveElements.length) markLive([])
      host.style.opacity = '0'
    }

    const onPointer = event => {
      const target = event.target instanceof Element ? event.target.closest('[data-liquid-glass]') : null
      if (!target) return
      if (event.type === 'pointerover') hovered.add(target)
      else if (!target.contains(event.relatedTarget)) hovered.delete(target)
    }
    area.addEventListener('pointerover', onPointer)
    area.addEventListener('pointerout', onPointer)

    const resizeObserver = new ResizeObserver(entries => {
      entries.forEach(entry => radii.delete(entry.target))
    })
    const collectElements = () => {
      elements.forEach(element => resizeObserver.unobserve(element))
      elements = Array.from(area.querySelectorAll('[data-liquid-glass]'))
      elements.forEach(element => resizeObserver.observe(element))
    }
    collectElements()
    const mutations = new MutationObserver(collectElements)
    mutations.observe(area, { childList: true, subtree: true })

    const render = now => {
      frame = requestAnimationFrame(render)
      const elapsed = now - lastDraw
      if (elapsed < FRAME_INTERVAL) return
      // Keep the 30 fps rhythm even when frames arrive slightly early or late.
      lastDraw = now - (elapsed % FRAME_INTERVAL)

      const source = area.querySelector(sourceSelector)
      const areaRect = area.getBoundingClientRect()
      if (!source || !source.width || !areaRect.width) {
        lastSource = null
        hide()
        return
      }
      if (source !== lastSource) {
        lastSource = source
        warmup = WARMUP_FRAMES
      }
      if (warmup > 0) {
        warmup -= 1
        hide()
        return
      }

      const width = Math.max(1, Math.round(areaRect.width * SOURCE_SCALE))
      const height = Math.max(1, Math.round(areaRect.height * SOURCE_SCALE))
      if (scratch.width !== width || scratch.height !== height) {
        scratch.width = width
        scratch.height = height
      }
      scratchContext.drawImage(source, 0, 0, width, height)
      renderer.setSource(scratch)

      const shapes = elements.map(element => {
        if (!radii.has(element)) radii.set(element, readRadius(element))
        const rect = element.getBoundingClientRect()
        return {
          x: rect.left - areaRect.left,
          y: rect.top - areaRect.top,
          width: rect.width,
          height: rect.height,
          radius: radii.get(element),
          warp: hovered.has(element),
        }
      })

      const { tint, opacity } = tints[themeRef.current] || tints.dark
      renderer.draw({
        width: areaRect.width,
        height: areaRect.height,
        dpr: Math.min(window.devicePixelRatio || 1, 1.5),
        shapes,
        tint,
        tintOpacity: opacity,
      })
      host.style.opacity = '1'
      markLive(elements)
    }

    // The loop only runs while the hero is on screen and the tab is visible.
    const sync = () => {
      const shouldRun = visible && !document.hidden && !lost
      if (shouldRun && !running) {
        running = true
        frame = requestAnimationFrame(render)
      } else if (!shouldRun && running) {
        running = false
        cancelAnimationFrame(frame)
      }
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    visibility.observe(area)
    document.addEventListener('visibilitychange', sync)

    // A GPU reset leaves a blank canvas: hand the elements back to their CSS glass.
    const onContextLost = event => {
      event.preventDefault()
      lost = true
      hide()
      sync()
    }
    canvas.addEventListener('webglcontextlost', onContextLost)

    return () => {
      lost = true
      cancelAnimationFrame(frame)
      visibility.disconnect()
      resizeObserver.disconnect()
      mutations.disconnect()
      document.removeEventListener('visibilitychange', sync)
      area.removeEventListener('pointerover', onPointer)
      area.removeEventListener('pointerout', onPointer)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      markLive([])
      host.style.opacity = '0'
      renderer.dispose()
      canvas.remove()
      scratch.width = 0
      scratch.height = 0
    }
  }, [areaRef, sourceSelector])

  return <div ref={hostRef} className="liquid-glass-layer" aria-hidden="true" />
}

export default LiquidGlassLayer
