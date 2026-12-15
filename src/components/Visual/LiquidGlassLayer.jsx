import { useEffect, useRef } from 'react'
import LiquidGlassRenderer from '../../lib/liquidGlass/LiquidGlassRenderer'

const FRAME_INTERVAL = 1000 / 30
const SOURCE_SCALE = 0.25
const tints = {
  dark: { tint: [0.07, 0.06, 0.1], opacity: 0.42 },
  light: { tint: [1, 1, 1], opacity: 0.5 },
}

const readRadius = element => parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0

// Draws Apple-style liquid glass behind every element marked data-liquid-glass inside
// `areaRef`, refracting the live canvas found by `sourceSelector`. Elements keep their CSS
// glass look until the first WebGL frame lands, and fall back to it if anything fails.
const LiquidGlassLayer = ({ areaRef, sourceSelector, theme = 'dark' }) => {
  const canvasRef = useRef(null)
  const themeRef = useRef(theme)
  themeRef.current = theme

  useEffect(() => {
    const area = areaRef.current
    const canvas = canvasRef.current
    if (!area || !canvas) return undefined

    let renderer
    try {
      renderer = new LiquidGlassRenderer(canvas)
    } catch {
      return undefined
    }

    const scratch = document.createElement('canvas')
    const scratchContext = scratch.getContext('2d', { alpha: false })
    const radii = new WeakMap()
    const hovered = new WeakSet()
    let frame = 0
    let lastDraw = 0
    let visible = true
    let liveElements = []

    const markLive = elements => {
      liveElements.forEach(element => {
        if (!elements.includes(element)) element.classList.remove('is-liquid')
      })
      elements.forEach(element => element.classList.add('is-liquid'))
      liveElements = elements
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
    const observed = new WeakSet()

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    visibility.observe(area)

    const render = now => {
      frame = requestAnimationFrame(render)
      if (!visible || document.hidden || now - lastDraw < FRAME_INTERVAL) return
      lastDraw = now

      const source = area.querySelector(sourceSelector)
      const areaRect = area.getBoundingClientRect()
      if (!source || !source.width || !areaRect.width) {
        if (liveElements.length) markLive([])
        canvas.style.opacity = '0'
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

      const elements = Array.from(area.querySelectorAll('[data-liquid-glass]'))
      const shapes = elements.map(element => {
        if (!observed.has(element)) {
          resizeObserver.observe(element)
          observed.add(element)
        }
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
      canvas.style.opacity = '1'
      markLive(elements)
    }
    frame = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      resizeObserver.disconnect()
      area.removeEventListener('pointerover', onPointer)
      area.removeEventListener('pointerout', onPointer)
      markLive([])
      renderer.dispose()
      scratch.width = 0
      scratch.height = 0
    }
  }, [areaRef, sourceSelector])

  return <canvas ref={canvasRef} className="liquid-glass-layer" aria-hidden="true" />
}

export default LiquidGlassLayer
