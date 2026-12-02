import { describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'

import { AppDialog } from './AppDialog.js'

describe('AppDialog', () => {
  it('does not render anything while closed', () => {
    const { container } = render(<AppDialog open={false} title="Удалить?" onCancel={jest.fn()} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('renders content, confirms and cancels', () => {
    const onConfirm = jest.fn()
    const onCancel = jest.fn()

    render(
      <AppDialog
        open
        title="Удалить проект?"
        description="Действие нельзя отменить."
        confirmLabel="Удалить"
        onConfirm={onConfirm}
        onCancel={onCancel}
      >
        <span>Дополнительный текст</span>
      </AppDialog>,
    )

    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByRole('heading', { name: 'Удалить проект?' })).toBeInTheDocument()
    expect(screen.getByText('Действие нельзя отменить.')).toBeInTheDocument()
    expect(screen.getByText('Дополнительный текст')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Отмена' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('renders into document.body through a portal without a themed container', () => {
    const { container } = render(<AppDialog open title="Информация" onCancel={jest.fn()} />)

    expect(container).toBeEmptyDOMElement()
    expect(document.body.contains(screen.getByRole('dialog'))).toBe(true)
  })

  it('portals into the themed container when one is present', () => {
    const portalRoot = document.createElement('div')

    portalRoot.id = 'kb-dialog-root'
    document.body.append(portalRoot)

    render(<AppDialog open title="В контейнере" onCancel={jest.fn()} />)

    expect(portalRoot.contains(screen.getByRole('dialog'))).toBe(true)

    portalRoot.remove()
  })

  it('closes on Escape and on scrim click', () => {
    const onCancel = jest.fn()

    render(<AppDialog open title="Информация" onCancel={onCancel} />)

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(onCancel).toHaveBeenCalledTimes(1)

    fireEvent.mouseDown(document.querySelector('.kb-dialog__scrim') as HTMLElement)
    expect(onCancel).toHaveBeenCalledTimes(2)
  })

  it('blocks interaction while busy and can hide the cancel button', () => {
    const onCancel = jest.fn()

    render(
      <AppDialog
        open
        busy
        title="Сохранение"
        cancelLabel={null}
        onCancel={onCancel}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Отмена' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Выполняется…' })).toBeDisabled()

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('uses the default labels and does not close when the dialog content is clicked', () => {
    const onCancel = jest.fn()
    const onConfirm = jest.fn()

    render(<AppDialog open title="Подтверждение" onCancel={onCancel} onConfirm={onConfirm} />)

    fireEvent.mouseDown(screen.getByRole('dialog'))
    expect(onCancel).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Подтвердить' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('links title and description with unique ids', () => {
    render(
      <>
        <AppDialog open title="Первый" description="Описание первого" onCancel={jest.fn()} />
        <AppDialog open title="Второй" onCancel={jest.fn()} />
      </>,
    )

    const [first, second] = screen.getAllByRole('dialog')
    const firstTitleId = first!.getAttribute('aria-labelledby')
    const secondTitleId = second!.getAttribute('aria-labelledby')

    expect(firstTitleId).toBeTruthy()
    expect(secondTitleId).toBeTruthy()
    expect(firstTitleId).not.toBe(secondTitleId)
    expect(document.getElementById(firstTitleId!)).toHaveTextContent('Первый')

    const descriptionId = first!.getAttribute('aria-describedby')

    expect(descriptionId).toBeTruthy()
    expect(document.getElementById(descriptionId!)).toHaveTextContent('Описание первого')
    expect(second).not.toHaveAttribute('aria-describedby')
  })

  it('moves focus into the dialog and restores it on unmount', () => {
    const trigger = document.createElement('button')

    trigger.textContent = 'Открыть'
    document.body.append(trigger)
    trigger.focus()

    const { unmount } = render(<AppDialog open title="Фокус" onCancel={jest.fn()} />)

    expect(document.activeElement).toBe(screen.getByRole('dialog'))

    unmount()

    expect(document.activeElement).toBe(trigger)
    trigger.remove()
  })

  it('keeps Tab focus inside the dialog', () => {
    render(
      <AppDialog open title="Tab" confirmLabel="Готово" onCancel={jest.fn()} onConfirm={jest.fn()} />,
    )

    const cancelButton = screen.getByRole('button', { name: 'Отмена' })
    const confirmButton = screen.getByRole('button', { name: 'Готово' })

    confirmButton.focus()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Tab' })
    expect(document.activeElement).toBe(cancelButton)

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(confirmButton)
  })
})
