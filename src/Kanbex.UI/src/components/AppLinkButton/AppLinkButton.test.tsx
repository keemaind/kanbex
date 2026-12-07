import { describe, expect, it } from '@jest/globals'
import { render, screen } from '@testing-library/react'

import { AppLinkButton } from './AppLinkButton.js'

describe('AppLinkButton', () => {
  it('renders an anchor with the outlined button look by default', () => {
    render(<AppLinkButton href="/login">На страницу входа</AppLinkButton>)

    const link = screen.getByRole('link', { name: 'На страницу входа' })

    expect(link).toHaveAttribute('href', '/login')
    expect(link).toHaveClass('kb-link-button', 'kb-link-button--outlined')
  })

  it('supports the text variant and extra classes', () => {
    render(
      <AppLinkButton href="/docs" variant="text" className="extra">
        Документация
      </AppLinkButton>,
    )

    expect(screen.getByRole('link', { name: 'Документация' })).toHaveClass(
      'kb-link-button',
      'kb-link-button--text',
      'extra',
    )
  })
})
