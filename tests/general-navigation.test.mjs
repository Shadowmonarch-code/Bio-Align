import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generalViews, generalRedirects, urlForView, viewFromUrl } from '../src/lib/general-navigation.ts'

test('general views round-trip through a shareable URL', () => {
  for (const view of generalViews) {
    const url = new URL(urlForView(view), 'https://example.com')
    assert.equal(viewFromUrl(url.search, url.hash), view)
  }
})

test('legacy bookmarks work without changing homepage anchors', () => {
  assert.equal(viewFromUrl('', '#documentation'), 'documentation')
  assert.equal(viewFromUrl('', '#faq'), 'landing')
  assert.equal(viewFromUrl('', '#tools'), 'landing')
  assert.equal(viewFromUrl('', '#about'), 'landing')
})

test('unknown or nested tool names are not routed by the general router', () => {
  assert.equal(viewFromUrl('?view=unknown', ''), 'landing')
  assert.equal(urlForView('analysis'), '/')
  assert.equal(urlForView('unknown'), '/')
})

test('redirects do not loop or affect tool-specific paths', () => {
  const sources = new Set()
  for (const { source, destination } of generalRedirects) {
    assert(!sources.has(source))
    sources.add(source)
    const target = new URL(destination, 'https://example.com')
    assert.equal(target.pathname, '/')
  }
})
