import type { ReactNode } from 'react'

/** Визуальный тон метки статуса или приоритета. */
export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

/** Действие в пустом состоянии. */
export interface EmptyStateAction {
  label: string
  onClick?: () => void
  href?: string
}

export type { ReactNode }
