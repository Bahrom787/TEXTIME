import '@testing-library/jest-dom/vitest'

if (typeof window !== 'undefined') {
  window.scrollTo = () => {}
  window.history.scrollRestoration = 'auto'
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addListener: () => {}, removeListener: () => {} }))
  Element.prototype.scrollIntoView = () => {}

  if (typeof globalThis.IntersectionObserver === 'undefined') {
    Object.defineProperty(globalThis, 'IntersectionObserver', {
      writable: true,
      configurable: true,
      value: class IntersectionObserver {
        constructor() {}
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    })
  }
}
