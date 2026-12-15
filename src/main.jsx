import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './assets/css/fonts.css'
import './assets/css/main.css'
import './assets/css/premium.css'
import './assets/css/design-system.css'
import App from './App.jsx'
import { registerServiceWorker } from './lib/pwa'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

registerServiceWorker()
