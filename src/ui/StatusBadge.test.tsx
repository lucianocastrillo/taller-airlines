import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { StatusBadge, type Status } from './StatusBadge.tsx'

test.each<[Status, string]>([
  ['pending', 'Pending'],
  ['in_progress', 'In progress'],
  ['done', 'Done'],
  ['blocked', 'Blocked'],
])('%s is told apart by its text and an icon', (status, text) => {
  const html = renderToStaticMarkup(<StatusBadge status={status} />)
  expect(html).toContain('<svg')
  expect(html).toContain(text)
})
