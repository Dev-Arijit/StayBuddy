import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './secondary.css'
import './pages/Discovery.css'
import './mobile.css'
import App from './App.jsx'

// Overlay keyboards can resize the visual viewport without changing dvh.
const viewport = window.visualViewport
function syncViewport() {
  const root = document.documentElement.style
  if (viewport.scale === 1 && viewport.height < window.innerHeight && window.innerWidth < 1024) {
    root.setProperty('--visible-height', `${viewport.height}px`)
  } else {
    root.removeProperty('--visible-height')
  }
}
if (viewport) {
  syncViewport()
  viewport.addEventListener('resize', syncViewport)
  import.meta.hot?.dispose(() => viewport.removeEventListener('resize', syncViewport))
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
