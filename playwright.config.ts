import { defineConfig } from '@playwright/test'

// With SITE_URL, the journeys run on that published site instead of on the build in dist/.
const { SITE_URL } = process.env
const local = 'http://localhost:4174/taller-airlines/'

export default defineConfig({
  testDir: 'e2e',
  // Not .test.ts, so Vitest leaves these alone.
  testMatch: '*.e2e.ts',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: { baseURL: SITE_URL ?? local, timezoneId: 'America/Argentina/Buenos_Aires' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
  ],
  // With its own port and no lock, it also starts while `npm run preview` is open.
  webServer: SITE_URL ? undefined : { command: 'npm run preview -- --port 4174 --strictPort --bypass-lock', url: local },
})
