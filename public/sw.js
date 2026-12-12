/* TEXTIME service worker: быстрый повторный запуск и работа без сети.
 *
 * - Страница (HTML) всегда сначала берётся из сети, поэтому новая версия сайта
 *   приходит сразу; копия из кэша нужна только без связи.
 * - Файлы сборки (/assets/, имена с хешем) не меняются: берём из кэша.
 * - Картинки каталога: сразу из кэша, а в фоне обновляем копию.
 * - Запросы на другие сайты (почта заявок, ИИ-помощник) и любые POST
 *   не трогаем: они всегда идут в сеть.
 *
 * __BUILD_ID__ заменяется при сборке, поэтому каждая публикация получает
 * свои кэши, а старые удаляются при активации.
 */
const BUILD_ID = '__BUILD_ID__'
const PREFIX = 'textime-'
const SHELL_CACHE = `${PREFIX}shell-${BUILD_ID}`
const ASSET_CACHE = `${PREFIX}assets-${BUILD_ID}`
const IMAGE_CACHE = `${PREFIX}images`
const IMAGE_LIMIT = 120
const NAV_TIMEOUT_MS = 4000

const scopeUrl = new URL(self.registration ? self.registration.scope : './', self.location.href)
const INDEX_URL = new URL('./', scopeUrl).href
const SHELL_FILES = ['./', 'manifest.webmanifest', 'favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png']

const assetUrlsFromHtml = html => {
  const urls = new Set()
  const pattern = /(?:src|href)="([^"]*\/assets\/[^"]+)"/g
  let match
  while ((match = pattern.exec(html))) urls.add(new URL(match[1], scopeUrl).href)
  return [...urls]
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE)
    await Promise.all(SHELL_FILES.map(async file => {
      try {
        const response = await fetch(new URL(file, scopeUrl).href, { cache: 'no-cache' })
        if (response.ok) await shell.put(new URL(file, scopeUrl).href, response.clone())
        if (file === './' && response.ok) {
          const assets = await caches.open(ASSET_CACHE)
          const html = await response.text()
          await Promise.all(assetUrlsFromHtml(html).map(url => assets.add(url).catch(() => {})))
        }
      } catch {
        // Без сети установка всё равно завершится; кэш заполнится при следующем визите.
      }
    }))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, ASSET_CACHE, IMAGE_CACHE])
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && !keep.has(name)).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

const withTimeout = (promise, ms) => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('timeout')), ms)
  promise.then(value => { clearTimeout(timer); resolve(value) }, error => { clearTimeout(timer); reject(error) })
})

const handleNavigation = async request => {
  const shell = await caches.open(SHELL_CACHE)
  const network = fetch(request)
  try {
    const response = await withTimeout(network, NAV_TIMEOUT_MS)
    if (response.ok) shell.put(INDEX_URL, response.clone()).catch(() => {})
    return response
  } catch {
    const cached = await shell.match(INDEX_URL)
    if (cached) return cached
    // Кэша ещё нет: ждём сеть до конца (медленная связь лучше пустой страницы).
    return network
  }
}

const handleAsset = async request => {
  const cache = await caches.open(ASSET_CACHE)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) cache.put(request, response.clone()).catch(() => {})
  return response
}

const trimCache = async (cache, limit) => {
  const keys = await cache.keys()
  await Promise.all(keys.slice(0, Math.max(0, keys.length - limit)).map(key => cache.delete(key)))
}

const handleImage = async (event, request) => {
  const cache = await caches.open(IMAGE_CACHE)
  const cached = await cache.match(request)
  const refresh = fetch(request).then(async response => {
    if (response.ok) {
      await cache.put(request, response.clone())
      await trimCache(cache, IMAGE_LIMIT)
    }
    return response
  })
  if (cached) {
    event.waitUntil(refresh.catch(() => {}))
    return cached
  }
  return refresh
}

const handleShellFile = async request => {
  try {
    const response = await fetch(request)
    if (response.ok) (await caches.open(SHELL_CACHE)).put(request, response.clone()).catch(() => {})
    return response
  } catch {
    const cached = await caches.match(request)
    if (cached) return cached
    throw new Error('offline')
  }
}

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || !url.href.startsWith(scopeUrl.href)) return
  if (url.pathname.endsWith('/sw.js')) return

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request))
    return
  }
  const path = url.pathname.slice(scopeUrl.pathname.length)
  if (path.startsWith('assets/')) {
    event.respondWith(handleAsset(request))
    return
  }
  if (path.startsWith('img/')) {
    event.respondWith(handleImage(event, request))
    return
  }
  event.respondWith(handleShellFile(request))
})
