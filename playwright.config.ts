import { defineConfig } from '@playwright/test'
import { offPort, port } from './e2e/ports.ts'
import { offUrl, sizes, type Mode } from './e2e/visits.ts'
import { LIVE } from './src/live/config.ts'

// With SITE_URL, the journeys run on that published site instead of on the build in dist/.
const { SITE_URL } = process.env
const local = `http://localhost:${port}/taller-airlines/`
const preview = 'npm run preview -- --strictPort --bypass-lock --port'

// The ways in which the game is played alone.
const alone: Mode[] = ['blocked', 'late', 'full', 'cut', ...(SITE_URL ? [] : ['off' as const])]

export default defineConfig<{ mode: Mode }>({
  testDir: 'e2e',
  // Not .test.ts, so Vitest leaves these alone.
  testMatch: '*.e2e.ts',
  fullyParallel: true,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: { baseURL: SITE_URL ?? local, timezoneId: 'America/Argentina/Buenos_Aires' },
  projects: [
    ...Object.entries(sizes).flatMap(([size, use]) => [
      // With the switch off there is nobody to meet.
      { name: size, use, grep: LIVE ? undefined : /@solo/, testIgnore: 'laDocta.e2e.ts' },
      ...alone.map((mode) => ({ name: `${size}, ${mode}`, use: { ...use, mode, ...(mode === 'off' && { baseURL: offUrl }) }, grep: /@solo/, testIgnore: 'laDocta.e2e.ts' })),
    ]),
    // La Docta once, on one worker, so its 3D leaves the others to the Taller Airlines journeys.
    { name: 'la-docta', use: sizes.desktop, testMatch: 'laDocta.e2e.ts', workers: 1 },
  ],
  // With their own free ports (e2e/ports.ts) and no lock, they also start while `npm run preview` is open.
  webServer: SITE_URL
    ? undefined
    : [
        { command: `${preview} ${port}`, url: local },
        { command: `npm run build -- --config e2e/vite.off.config.ts && ${preview} ${offPort} --outDir node_modules/.cache/off`, url: offUrl },
      ],
})
