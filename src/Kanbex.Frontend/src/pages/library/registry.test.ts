import { describe, expect, it } from '@jest/globals'

import * as ui from '@kanbex/ui'

import { registry } from './registry.js'

const libraryOwnedExports = ['EmptyState', 'KanbexLogo', 'KanbexMark', 'LoadingState', 'StatusBadge']

/** Публичные компоненты — функции/объекты; типы в рантайме отсутствуют. */
function publicComponents(): string[] {
  return Object.keys(ui).filter(
    (name) => name.startsWith('App') || libraryOwnedExports.includes(name),
  )
}

describe('library registry', () => {
  it('covers every public component export of @kanbex/ui', () => {
    const registered = new Set(registry.map((entry) => entry.name))
    const missing = publicComponents().filter((name) => !registered.has(name))

    expect(missing).toEqual([])
  })

  it('does not reference exports that @kanbex/ui does not provide', () => {
    for (const entry of registry) {
      expect(ui).toHaveProperty(entry.name)
    }
  })

  it('keeps every entry unique and documented', () => {
    const names = registry.map((entry) => entry.name)

    expect(new Set(names).size).toBe(names.length)

    for (const entry of registry) {
      expect(entry.title.length).toBeGreaterThan(0)
      expect(entry.description.length).toBeGreaterThan(0)
      expect(entry.source).toMatch(/Kanbex\.UI\/src\//)
    }
  })
})
