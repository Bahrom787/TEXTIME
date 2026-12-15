// Decides how much visual effect a device gets, so heavy WebGL never runs where it would hurt.
//   'full' - desktop-class device: live shader, liquid glass, liquid logo.
//   'lite' - phones, tablets and low-memory devices: CSS silk with a slow compositor drift, no WebGL.
//   'off'  - no WebGL, reduced motion or data saver: static CSS backgrounds only.

let webglSupport

export const supportsWebGL = () => {
  if (webglSupport !== undefined) return webglSupport
  if (typeof document === 'undefined') return (webglSupport = false)
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    webglSupport = Boolean(gl)
    // Free the probe context straight away; browsers allow only a handful of live contexts.
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webglSupport = false
  }
  return webglSupport
}

const matches = query => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches

export const prefersReducedMotion = () => matches('(prefers-reduced-motion: reduce)')

const TIERS = ['full', 'lite', 'off']

// ?graphics=full|lite|off forces a tier, for checking each look on any device.
const forcedTier = () => {
  try {
    const value = new URLSearchParams(window.location.search).get('graphics')
    return TIERS.includes(value) ? value : null
  } catch {
    return null
  }
}

export const getGraphicsTier = () => {
  if (typeof window === 'undefined') return 'off'
  const forced = forcedTier()
  if (forced) return forced
  const connection = navigator.connection
  if (prefersReducedMotion() || connection?.saveData || !supportsWebGL()) return 'off'

  const memory = navigator.deviceMemory
  const cores = navigator.hardwareConcurrency
  const coarsePointer = matches('(pointer: coarse)')
  const narrow = window.innerWidth < 768
  if (coarsePointer || narrow || (memory && memory <= 4) || (cores && cores <= 4)) return 'lite'
  return 'full'
}
