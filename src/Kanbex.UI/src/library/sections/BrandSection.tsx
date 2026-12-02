import { KanbexLogo, KanbexMark } from '../../index.js'
import { entriesBySection } from '../registry.js'
import { ComponentCard } from './ComponentCard.js'

const entries = entriesBySection('brand')

/** Витрина логотипа, знака и провайдера темы. */
export function BrandSection() {
  const demos = {
    KanbexLogo: (
      <div className="kb-library__row">
        <KanbexLogo height={36} />
      </div>
    ),
    KanbexMark: (
      <div className="kb-library__row">
        <KanbexMark height={48} />
        <KanbexMark height={24} />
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
