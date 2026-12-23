/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves the site from this subpath, not from the domain root.
  base: '/taller-airlines/',
  plugins: [react()],
  // La Docta is plain JavaScript copied as is from public/, with no tests of its own here.
  test: { exclude: [...configDefaults.exclude, 'public/la-docta/**'] },
})
