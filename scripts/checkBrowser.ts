// Stops the journeys before they start when the browser they use is not installed. It never downloads it.
import { chromium } from '@playwright/test'

try {
  await (await chromium.launch()).close()
} catch (error) {
  if (!String(error).includes("Executable doesn't exist")) throw error
  console.error('The journeys need a browser that is not installed on this machine. Nothing was checked or published.')
  console.error('Install it once with this command, then try again:\n\n  npx playwright install --only-shell chromium\n')
  process.exitCode = 1
}
