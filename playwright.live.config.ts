import { defineConfig } from '@playwright/test'
import { livePort } from './e2e/ports.ts'
import config from './playwright.config.ts'

const url = `http://localhost:${livePort}/taller-airlines/`

// The check against the real service, apart from `npm run check`. It plays the build in dist/ on this computer, never
// the published site, so it only uses the channel airport-local.
export default defineConfig({
  ...config,
  testMatch: '*.live.ts',
  // One after the other, because they would see each other.
  workers: 1,
  timeout: 300_000,
  use: { ...config.use, baseURL: url },
  projects: undefined,
  webServer: { command: `npm run preview -- --strictPort --bypass-lock --port ${livePort}`, url },
})
