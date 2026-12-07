import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'

import { createPortal } from 'react-dom'

import { AppButton } from '../AppButton/index.js'

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export interface AppDialogProps {
  open: boolean
  title: string
  description?: ReactNode
  /** Содержимое диалога между заголовком и действиями. */
  children?: ReactNode
  /** Подпись кнопки подтверждения. */
  confirmLabel?: string
  /** Подпись кнопки отмены; `null` скрывает её. */
  cancelLabel?: string | null
  /** Тон подтверждающего действия. */
  confirmVariant?: 'filled' | 'tonal' | 'text'
  /** Содержимое в левой части панели действий (например, деструктивное действие). */
  footerLeading?: ReactNode
  /** Дополнительный класс корня диалога (например, модификатор ширины). */
  className?: string
  onConfirm?: () => void
  onCancel: () => void
  busy?: boolean
}

/**
 * Модальный диалог подтверждения или информирования. Рендерится порталом
 * в body, связывает заголовок и описание через aria-labelledby/
 * aria-describedby, удерживает фокус внутри и возвращает его на место при
 * закрытии. Библиотека не тянет fetch, роутер или доменные правила.
 */
export function AppDialog({
  open,
  title,
  description,
  children,
  confirmLabel = 'Подтвердить',
  cancelLabel = 'Отмена',
  confirmVariant = 'filled',
  footerLeading,
  className,
  onConfirm,
  onCancel,
  busy = false,
}: AppDialogProps) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return

    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialogRef.current?.focus()

    return () => {
      restoreFocusRef.current?.focus()
      restoreFocusRef.current = null
    }
  }, [open])

  if (!open) return null

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      if (!busy) onCancel()

      return
    }

    if (event.key !== 'Tab') return

    const container = dialogRef.current

    if (!container) return

    const focusable = [...container.querySelectorAll<HTMLElement>(focusableSelector)]

    if (focusable.length === 0) {
      event.preventDefault()

      return
    }

    const first = focusable[0]!
    const last = focusable[focusable.length - 1]!
    const active = document.activeElement

    if (event.shiftKey && (active === first || active === container)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  // Портал монтируется в контейнер внутри ThemeProvider (id="kb-dialog-root"):
  // в body недоступны scheme-переменные и диалог теряет фон.
  const portalTarget = document.getElementById('kb-dialog-root') ?? document.body

  return createPortal(
    <div
      className="kb-dialog__scrim"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel()
      }}
    >
      <div
        ref={dialogRef}
        className={className ? `kb-dialog ${className}` : 'kb-dialog'}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <h2 className="kb-dialog__title" id={titleId}>
          {title}
        </h2>
        {description ? (
          <div className="kb-dialog__description" id={descriptionId}>
            {description}
          </div>
        ) : null}
        {children ? <div className="kb-dialog__body">{children}</div> : null}
        <div className="kb-dialog__actions">
          {footerLeading ? <div className="kb-dialog__actions-leading">{footerLeading}</div> : null}
          {cancelLabel ? (
            <AppButton variant="text" onClick={onCancel} disabled={busy}>
              {cancelLabel}
            </AppButton>
          ) : null}
          <AppButton variant={confirmVariant} onClick={onConfirm} disabled={busy}>
            {busy ? 'Выполняется…' : confirmLabel}
          </AppButton>
        </div>
      </div>
    </div>,
    portalTarget,
  )
}
