export type LibraryStatus = 'stable' | 'structural'

export type LibrarySection = 'buttons' | 'inputs' | 'feedback' | 'navigation' | 'brand'

export interface LibraryEntry {
  /** Имя экспорта из `@kanbex/ui`. */
  name: string
  title: string
  description: string
  /** `structural` — компонент-обёртка без интерактивного демо. */
  status: LibraryStatus
  /** Путь к исходникам относительно корня репозитория. */
  source: string
  section: LibrarySection
}

const aliasSource = 'Kanbex.UI/src/components/AppMaterial/index.ts'

/** Каталог публичного API `@kanbex/ui` для витрины `/library`. */
export const registry: readonly LibraryEntry[] = [
  {
    name: 'AppButton',
    title: 'Кнопка',
    description: 'Единая кнопка приложения: варианты filled/tonal/outlined/text/elevated и размеры xs–lg.',
    status: 'stable',
    source: 'Kanbex.UI/src/components/AppButton/AppButton.tsx',
    section: 'buttons',
  },
  {
    name: 'AppLinkButton',
    title: 'Ссылка-кнопка',
    description: 'Ссылка в оформлении кнопки: outlined и text, заменяет сырые кнопки-ссылки.',
    status: 'stable',
    source: 'Kanbex.UI/src/components/AppLinkButton/AppLinkButton.tsx',
    section: 'buttons',
  },
  {
    name: 'AppIconButton',
    title: 'Кнопка-иконка',
    description: 'Компактная кнопка с иконкой для шапок, меню и полей ввода.',
    status: 'stable',
    source: aliasSource,
    section: 'buttons',
  },
  {
    name: 'AppTextField',
    title: 'Текстовое поле',
    description: 'Поле ввода с подписью, подсказкой и состоянием ошибки.',
    status: 'stable',
    source: aliasSource,
    section: 'inputs',
  },
  {
    name: 'AppSwitch',
    title: 'Переключатель',
    description: 'Двоичный переключатель Material 3 для настроек.',
    status: 'stable',
    source: aliasSource,
    section: 'inputs',
  },
  {
    name: 'AppSelect',
    title: 'Выпадающий список',
    description: 'Выбор одного значения; пункты задаются через AppOption.',
    status: 'stable',
    source: aliasSource,
    section: 'inputs',
  },
  {
    name: 'AppOption',
    title: 'Пункт списка',
    description: 'Опция для AppSelect; поддерживает disabled-состояние.',
    status: 'stable',
    source: aliasSource,
    section: 'inputs',
  },
  {
    name: 'AppSearchBar',
    title: 'Поиск',
    description: 'Строка поиска с управляемым значением и подписью для скринридера.',
    status: 'stable',
    source: aliasSource,
    section: 'inputs',
  },
  {
    name: 'AppDatePickerField',
    title: 'Поле даты',
    description: 'Выбор даты с календарём, локалью и подсказкой.',
    status: 'stable',
    source: aliasSource,
    section: 'inputs',
  },
  {
    name: 'StatusBadge',
    title: 'Метка статуса',
    description: 'Тонированный бейдж с точкой: нейтральный, info, success, warning, danger.',
    status: 'stable',
    source: 'Kanbex.UI/src/components/StatusBadge/StatusBadge.tsx',
    section: 'feedback',
  },
  {
    name: 'EmptyState',
    title: 'Пустое состояние',
    description: 'Заголовок, описание и действия для страниц без данных.',
    status: 'stable',
    source: 'Kanbex.UI/src/components/EmptyState/EmptyState.tsx',
    section: 'feedback',
  },
  {
    name: 'LoadingState',
    title: 'Загрузка',
    description: 'Индикатор с подписью; поддерживает компактный режим.',
    status: 'stable',
    source: 'Kanbex.UI/src/components/LoadingState/LoadingState.tsx',
    section: 'feedback',
  },
  {
    name: 'AppDialog',
    title: 'Диалог',
    description: 'Модальный диалог: portal, unique ids, focus trap, Escape и scrim.',
    status: 'stable',
    source: 'Kanbex.UI/src/components/AppDialog/AppDialog.tsx',
    section: 'feedback',
  },
  {
    name: 'AppLinearProgress',
    title: 'Линейный прогресс',
    description: 'Индикатор выполнения задачи материал-стиля.',
    status: 'structural',
    source: aliasSource,
    section: 'feedback',
  },
  {
    name: 'AppMenu',
    title: 'Меню',
    description: 'Контекстное меню с произвольным триггером и выравниванием.',
    status: 'stable',
    source: aliasSource,
    section: 'navigation',
  },
  {
    name: 'AppMenuItem',
    title: 'Пункт меню',
    description: 'Действие меню; отключается через disabled.',
    status: 'stable',
    source: aliasSource,
    section: 'navigation',
  },
  {
    name: 'AppNavigationRail',
    title: 'Навигационная рельса',
    description: 'Боковая навигация приложения в свёрнутом и развёрнутом виде.',
    status: 'structural',
    source: aliasSource,
    section: 'navigation',
  },
  {
    name: 'AppNavigationRailItem',
    title: 'Пункт рельсы',
    description: 'Пункт боковой навигации с иконкой и подписью.',
    status: 'structural',
    source: aliasSource,
    section: 'navigation',
  },
  {
    name: 'AppNavigationRailAction',
    title: 'Действие рельсы',
    description: 'Кнопка профиля или дополнительное действие в навигации.',
    status: 'structural',
    source: aliasSource,
    section: 'navigation',
  },
  {
    name: 'AppCarousel',
    title: 'Карусель',
    description: 'Горизонтальная карусель карточек с выбором элементов.',
    status: 'stable',
    source: aliasSource,
    section: 'navigation',
  },
  {
    name: 'AppCarouselItem',
    title: 'Элемент карусели',
    description: 'Карточка внутри AppCarousel; размеры задаёт карусель.',
    status: 'stable',
    source: aliasSource,
    section: 'navigation',
  },
  {
    name: 'KanbexLogo',
    title: 'Логотип',
    description: 'Полный логотип Kanbex для страниц входа и презентаций.',
    status: 'stable',
    source: 'Kanbex.UI/src/components/KanbexLogo/KanbexLogo.tsx',
    section: 'brand',
  },
  {
    name: 'KanbexMark',
    title: 'Знак',
    description: 'Компактный знак для рельсы и узких мест интерфейса.',
    status: 'stable',
    source: 'Kanbex.UI/src/components/KanbexMark/KanbexMark.tsx',
    section: 'brand',
  },
  {
    name: 'AppThemeProvider',
    title: 'Провайдер темы',
    description: 'Генерирует scheme-токены Material 3 из seed-цвета; подключён в корне приложения.',
    status: 'structural',
    source: aliasSource,
    section: 'brand',
  },
]

export function entriesBySection(section: LibrarySection): LibraryEntry[] {
  return registry.filter((entry) => entry.section === section)
}
