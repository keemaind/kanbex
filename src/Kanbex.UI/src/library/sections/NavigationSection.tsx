import { AppCarousel, AppCarouselItem, AppIconButton, AppMenu, AppMenuItem } from '../../index.js'
import { MoreIcon } from '../demoIcons.js'
import { entriesBySection } from '../registry.js'
import { ComponentCard } from './ComponentCard.js'

const entries = entriesBySection('navigation')

/** Витрина меню, навигации и карусели. */
export function NavigationSection() {
  const demos = {
    AppMenu: (
      <AppMenu
        align="start"
        aria-label="Демо-меню"
        trigger={<AppIconButton variant="tonal" icon={<MoreIcon />} aria-label="Открыть меню" />}
      >
        <AppMenuItem onClick={() => undefined}>Переименовать</AppMenuItem>
        <AppMenuItem onClick={() => undefined}>Копировать ссылку</AppMenuItem>
        <AppMenuItem disabled>Удалить</AppMenuItem>
      </AppMenu>
    ),
    AppCarousel: (
      <AppCarousel variant="uncontained" itemWidth={96} itemHeight={64} spacing={8} aria-label="Демо-карусель">
        {['Один', 'Два', 'Три'].map((label) => (
          <AppCarouselItem key={label} className="kb-library__carousel-item">
            {label}
          </AppCarouselItem>
        ))}
      </AppCarousel>
    ),
    AppCarouselItem: <span className="kb-library__hint">Карточка внутри AppCarousel — см. демо выше.</span>,
  }

  return (
    <div className="kb-library__grid">
      {entries.map((entry) => (
        <ComponentCard key={entry.name} entry={entry} demo={demos[entry.name as keyof typeof demos]} />
      ))}
    </div>
  )
}
