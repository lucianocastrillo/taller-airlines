import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { cssColors } from './ui/palette.ts'
import './styles.css'

for (const [name, color] of Object.entries(cssColors)) {
  document.documentElement.style.setProperty(`--${name}`, color)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
