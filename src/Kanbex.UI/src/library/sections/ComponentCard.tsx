import type { ReactNode } from 'react'

import { StatusBadge } from '../../index.js'

import type { LibraryEntry } from '../registry.js'

interface ComponentCardProps {
  entry: LibraryEntry
  demo?: ReactNode
}

/** Карточка витрины: описание компонента, демо (если есть) и источник. */
export function ComponentCard({ entry, demo }: ComponentCardProps) {
  const titleId = `library-${entry.name}`

  return (
    <article className="kb-library__card" aria-labelledby={titleId}>
      <header className="kb-library__card-head">
        <h3 className="kb-library__card-title" id={titleId}>
          {entry.title}
        </h3>
        <code className="kb-library__name">{entry.name}</code>
        <StatusBadge tone={entry.status === 'stable' ? 'success' : 'neutral'}>
          {entry.status === 'stable' ? 'Готов' : 'Структурный'}
        </StatusBadge>
      </header>
      <p className="kb-library__description">{entry.description}</p>
      <div className="kb-library__demo">
        {demo ?? <span className="kb-library__todo">Интерактивное демо появится позже</span>}
      </div>
      <footer className="kb-library__source">
        <code>{entry.source}</code>
      </footer>
    </article>
  )
}
