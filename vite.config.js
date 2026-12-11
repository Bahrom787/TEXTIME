import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  // GitHub Pages serves the site from /TEXTIME/; Vercel and local dev serve it from /.
  const base = process.env.VITE_BASE_PATH || env.VITE_BASE_PATH || (process.env.GITHUB_ACTIONS ? '/TEXTIME/' : '/')

  return {
    base,
    plugins: [react()],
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
