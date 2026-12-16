import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App } from './App.tsx'

test('the first page shows the name of the game', () => {
  expect(renderToStaticMarkup(<App />)).toContain('Taller Airlines: Your Onboarding Flight')
})
