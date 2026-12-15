// Decides how much visual effect a device gets, so heavy WebGL never runs where it would hurt.
//   'full' - desktop-class device: live shader, liquid glass, liquid logo.
//   'lite' - phones, tablets and low-memory devices: simpler shader at 1x pixel density, no glass refraction.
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

export const getGraphicsTier = () => {
  if (typeof window === 'undefined') return 'off'
  const connection = navigator.connection
  if (prefersReducedMotion() || connection?.saveData || !supportsWebGL()) return 'off'

  const memory = navigator.deviceMemory
  const cores = navigator.hardwareConcurrency
  const coarsePointer = matches('(pointer: coarse)')
  const narrow = window.innerWidth < 768
  if (coarsePointer || narrow || (memory && memory <= 4) || (cores && cores <= 4)) return 'lite'
  return 'full'
}
