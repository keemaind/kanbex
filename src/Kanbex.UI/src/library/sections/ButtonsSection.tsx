import { AppButton, AppIconButton, AppLinkButton } from '../../index.js'
import { MoreIcon, PlusIcon } from '../demoIcons.js'
import { entriesBySection } from '../registry.js'
import { ComponentCard } from './ComponentCard.js'

const entries = entriesBySection('buttons')

/** Витрина кнопок: варианты, размеры, иконки и ссылка-кнопка. */
export function ButtonsSection() {
  const demos = {
    AppButton: (
      <div className="kb-library__row">
        <AppButton variant="filled" size="sm">Filled</AppButton>
        <AppButton variant="tonal" size="sm">Tonal</AppButton>
        <AppButton variant="outlined" size="sm">Outlined</AppButton>
        <AppButton variant="text" size="sm">Text</AppButton>
        <AppButton variant="elevated" size="sm">Elevated</AppButton>
        <AppButton variant="filled" size="md">Размер md</AppButton>
        <AppButton variant="filled" size="sm" disabled>Disabled</AppButton>
      </div>
    ),
    AppLinkButton: (
      <div className="kb-library__row">
        <AppLinkButton href="#library-link">Outlined</AppLinkButton>
        <AppLinkButton href="#library-link" variant="text">Text</AppLinkButton>
      </div>
    ),
    AppIconButton: (
      <div className="kb-library__row">
        <AppIconButton icon={<PlusIcon />} aria-label="Добавить" />
        <AppIconButton variant="tonal" icon={<MoreIcon />} aria-label="Ещё" />
        <AppIconButton variant="standard" size="xs" icon={<PlusIcon />} aria-label="Маленькая" />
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
