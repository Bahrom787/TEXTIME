import { afterEach, describe, expect, it, vi } from 'vitest'

const loadModule = async ({ webgl = true, reduced = false, coarse = false, width = 1440, memory, cores, saveData = false } = {}) => {
  vi.resetModules()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => (webgl ? { getExtension: () => ({ loseContext() {} }) } : null))
  vi.stubGlobal('matchMedia', query => ({
    matches: (query.includes('reduce') && reduced) || (query.includes('coarse') && coarse),
    addEventListener() {},
    removeEventListener() {},
  }))
  vi.stubGlobal('innerWidth', width)
  Object.defineProperty(navigator, 'deviceMemory', { value: memory, configurable: true })
  Object.defineProperty(navigator, 'hardwareConcurrency', { value: cores, configurable: true })
  Object.defineProperty(navigator, 'connection', { value: { saveData }, configurable: true })
  return import('./capabilities')
}

describe('graphics tier', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('gives a desktop with WebGL the full effects', async () => {
    const { getGraphicsTier } = await loadModule({ memory: 8, cores: 8 })
    expect(getGraphicsTier()).toBe('full')
  })

  it('keeps phones and small screens on the lighter shader', async () => {
    expect((await loadModule({ coarse: true, memory: 8, cores: 8 })).getGraphicsTier()).toBe('lite')
    expect((await loadModule({ width: 375, memory: 8, cores: 8 })).getGraphicsTier()).toBe('lite')
    expect((await loadModule({ memory: 4, cores: 8 })).getGraphicsTier()).toBe('lite')
  })

  it('turns live graphics off without WebGL, with reduced motion or data saver', async () => {
    expect((await loadModule({ webgl: false })).getGraphicsTier()).toBe('off')
    expect((await loadModule({ reduced: true })).getGraphicsTier()).toBe('off')
    expect((await loadModule({ saveData: true })).getGraphicsTier()).toBe('off')
  })
})
