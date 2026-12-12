import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

// Gives every build its own service worker caches, so a new publish never serves old files.
const serviceWorkerBuildId = () => {
  let outDir = 'dist'
  return {
    name: 'textime-sw-build-id',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const file = resolve(outDir, 'sw.js')
      if (!existsSync(file)) return
      const buildId = Date.now().toString(36)
      writeFileSync(file, readFileSync(file, 'utf8').replace(/__BUILD_ID__/g, buildId))
    },
  }
}

// Starts downloading the two Roboto files together with the page, so text switches to Roboto sooner.
const preloadFonts = () => {
  let base = '/'
  return {
    name: 'textime-preload-fonts',
    apply: 'build',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const fonts = Object.keys(ctx.bundle || {}).filter(name => /Roboto-(Regular|Medium)-.*\.woff2$/.test(name))
        return fonts.map(name => ({
          tag: 'link',
          attrs: { rel: 'preload', href: `${base}${name}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head',
        }))
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  // GitHub Pages serves the site from /TEXTIME/; Vercel and local dev serve it from /.
  const base = process.env.VITE_BASE_PATH || env.VITE_BASE_PATH || (process.env.GITHUB_ACTIONS ? '/TEXTIME/' : '/')

  return {
    base,
    plugins: [react(), serviceWorkerBuildId(), preloadFonts()],
    css: {
      devSourcemap: true,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.js',
      css: true,
    },
  }
})
