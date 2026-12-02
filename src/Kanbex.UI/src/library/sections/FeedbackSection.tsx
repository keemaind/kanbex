import { useState } from 'react'

import { AppButton, AppDialog, EmptyState, LoadingState, StatusBadge } from '../../index.js'
import { entriesBySection } from '../registry.js'
import { ComponentCard } from './ComponentCard.js'

const entries = entriesBySection('feedback')

/** Витрина статусов, пустых состояний, загрузки и диалога. */
export function FeedbackSection() {
  const [dialogOpen, setDialogOpen] = useState(false)

  const demos = {
    StatusBadge: (
      <div className="kb-library__row">
        <StatusBadge tone="neutral">Нейтральный</StatusBadge>
        <StatusBadge tone="info" withDot>Info</StatusBadge>
        <StatusBadge tone="success" withDot>Успех</StatusBadge>
        <StatusBadge tone="warning" withDot>Внимание</StatusBadge>
        <StatusBadge tone="danger" withDot>Ошибка</StatusBadge>
      </div>
    ),
    EmptyState: (
      <EmptyState
        title="Ничего не найдено"
        description="Пустое состояние с основным и вторичным действием."
        actionLabel="Сбросить фильтр"
        onAction={() => undefined}
      />
    ),
    LoadingState: <LoadingState label="Загружаем данные…" />,
    AppDialog: (
      <div className="kb-library__row">
        <AppButton variant="filled" size="sm" onClick={() => setDialogOpen(true)}>
          Открыть диалог
        </AppButton>
        <AppDialog
          open={dialogOpen}
          title="Пример диалога"
          description="Портал в body, focus trap и возврат фокуса после закрытия."
          confirmLabel="Понятно"
          onConfirm={() => setDialogOpen(false)}
          onCancel={() => setDialogOpen(false)}
        />
      </div>
    ),
  }

  return (
    <div className="kb-library__grid">
      {entries.map((entry) => (
        <ComponentCard key={entry.name} entry={entry} demo={demos[entry.name as keyof typeof demos]} />
      ))}
    </div>
  )
}
