import { mergeConfig } from 'vite'
import config from '../vite.config.ts'

// The game as it is after turning off the live part by hand, for the journeys. It is never published.
export default mergeConfig(config, {
  build: { outDir: 'node_modules/.cache/off', emptyOutDir: true },
  plugins: [
    {
      name: 'switch-off',
      transform(code: string, id: string) {
        if (id.endsWith('/src/live/config.ts')) return code.replace(/LIVE = \w+/, 'LIVE = false')
      },
    },
  ],
})
