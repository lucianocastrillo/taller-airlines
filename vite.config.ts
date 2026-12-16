import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages serves the site from this subpath, not from the domain root.
  base: '/taller-airlines/',
  plugins: [react()],
})
