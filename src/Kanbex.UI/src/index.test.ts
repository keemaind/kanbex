import { describe, expect, it } from '@jest/globals'

import { generateColorScheme } from './theme.js'

import * as ui from './index.js'

describe('@kanbex/ui public API', () => {
  it('exports the components owned by the library', () => {
    const required = [
      'AppButton',
      'AppDialog',
      'AppLinkButton',
      'EmptyState',
      'KanbexLogo',
      'KanbexMark',
      'LoadingState',
      'StatusBadge',
    ]

    for (const name of required) {
      expect(ui).toHaveProperty(name, expect.anything())
    }
  })

  it('does not re-export removed or internal APIs', () => {
    expect('AppHeader' in ui).toBe(false)
    expect('AppNavigationDrawer' in ui).toBe(false)
    expect('generateColorScheme' in ui).toBe(false)
  })

  it('exposes theme generation through the /theme entry', () => {
    expect(typeof generateColorScheme).toBe('function')
  })
})
