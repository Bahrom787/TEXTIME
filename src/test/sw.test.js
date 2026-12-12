// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import vm from 'node:vm'

const source = readFileSync(resolve(__dirname, '../../public/sw.js'), 'utf8')
const scope = 'https://shop.test/TEXTIME/'
const html = '<html><head><script type="module" src="/TEXTIME/assets/index-abc.js"></script><link rel="stylesheet" href="/TEXTIME/assets/index-def.css"></head></html>'

const key = request => (typeof request === 'string' ? request : request.url)

const makeCaches = () => {
  const stores = new Map()
  const open = async name => {
    if (!stores.has(name)) stores.set(name, new Map())
    const store = stores.get(name)
    return {
      match: async request => store.get(key(request))?.clone(),
      put: async (request, response) => { store.set(key(request), response) },
      add: async url => { store.set(url, new Response('asset')) },
      keys: async () => [...store.keys()].map(url => new Request(url)),
      delete: async request => store.delete(key(request)),
    }
  }
  return {
    stores,
    open,
    keys: async () => [...stores.keys()],
    delete: async name => stores.delete(name),
    match: async request => {
      for (const store of stores.values()) if (store.has(key(request))) return store.get(key(request)).clone()
      return undefined
    },
  }
}

const loadWorker = ({ online = true } = {}) => {
  const listeners = {}
  const caches = makeCaches()
  const state = { online }
  const fetch = vi.fn(async request => {
    if (!state.online) throw new TypeError('Failed to fetch')
    const url = key(request)
    if (url.split('?')[0] === scope) return new Response(html, { headers: { 'content-type': 'text/html' } })
    return new Response('ok')
  })
  const self = {
    location: { href: `${scope}sw.js`, origin: 'https://shop.test' },
    registration: { scope },
    addEventListener: (type, fn) => { listeners[type] = fn },
    skipWaiting: vi.fn(async () => {}),
    clients: { claim: vi.fn(async () => {}) },
  }
  vm.runInNewContext(source.replaceAll('__BUILD_ID__', 'v2'), { self, caches, fetch, URL, Request, Response, Promise, Set, setTimeout, clearTimeout, Math, Error })
  const run = async (type, extra = {}) => {
    let waited
    let responded
    const event = { ...extra, waitUntil: p => { waited = p }, respondWith: p => { responded = p } }
    listeners[type](event)
    if (waited) await waited
    return responded ? await responded : undefined
  }
  return { run, caches, fetch, state }
}

const navigate = url => ({ request: { url, method: 'GET', mode: 'navigate' } })

describe('service worker', () => {
  it('caches the page and its built files on install, and drops old versions on activate', async () => {
    const { run, caches } = loadWorker()
    caches.stores.set('textime-shell-v1', new Map())
    await run('install')
    expect([...caches.stores.get('textime-shell-v2').keys()]).toContain(scope)
    expect([...caches.stores.get('textime-assets-v2').keys()]).toEqual([
      'https://shop.test/TEXTIME/assets/index-abc.js',
      'https://shop.test/TEXTIME/assets/index-def.css',
    ])
    await run('activate')
    expect(caches.stores.has('textime-shell-v1')).toBe(false)
  })

  it('serves the fresh page online and the saved page offline', async () => {
    const worker = loadWorker()
    await worker.run('install')
    const online = await worker.run('fetch', navigate(`${scope}?v=1`))
    expect(await online.text()).toContain('index-abc.js')
    worker.state.online = false
    const offline = await worker.run('fetch', navigate(`${scope}?utm=x`))
    expect(await offline.text()).toContain('index-abc.js')
  })

  it('leaves form posts and other sites to the network', async () => {
    const { run } = loadWorker()
    const post = { request: new Request(scope, { method: 'POST', body: '{}' }) }
    expect(await run('fetch', post)).toBeUndefined()
    const other = { request: new Request('https://formsubmit.co/ajax/x') }
    expect(await run('fetch', other)).toBeUndefined()
  })
})
