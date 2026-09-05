import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

const repoBasePath = process.env.VITE_BASE_PATH || (process.env.GITHUB_ACTIONS ? '/TEXTIME/' : '/')

export default defineConfig({
  base: repoBasePath,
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
})
