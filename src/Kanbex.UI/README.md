# @kanbex/ui

Общая библиотека React-компонентов Kanbex. Содержит только переиспользуемое
представление и доступность: без доменной логики, HTTP-запросов, Identity и
зависимости от роутера.

## Компоненты

| Компонент | Назначение |
|---|---|
| `AppButton` | Единая кнопка на базе `Button` из `m3-expressive-react`. |
| `AppLinkButton` | Ссылка в оформлении кнопки (outlined/text). |
| `AppDialog` | Модальный диалог: portal в body, `useId` для заголовка/описания, focus trap и возврат фокуса. |
| `EmptyState` | Пустое состояние с пояснением и действием. |
| `KanbexLogo` | Встроенный SVG-логотип с палитрой бренда. |
| `KanbexMark` | Компактный знак Kanbex (три карточки и буквенный знак) для узких мест вроде навигационной панели. |
| `LoadingState` | Индикация ожидания. |
| `StatusBadge` | Метка приоритета или статуса. |
| `AppTextField`, `AppSelect`, `AppOption`, `AppSearchBar`, `AppDatePickerField`, `AppIconButton`, `AppLinearProgress`, `AppMenu`, `AppMenuItem`, `AppCarousel`, `AppCarouselItem`, `AppSwitch`, `AppNavigationRail`, `AppNavigationRailItem`, `AppNavigationRailAction`, `AppThemeProvider` | Алиасы Material-компонентов из `m3-expressive-react`, чтобы приложение не импортировало стороннюю библиотеку напрямую. |

Публичный API — `src/index.ts`, тема — `@kanbex/ui/theme`, стили — `@kanbex/ui/styles.css`.

## Подключение

Пакет является npm workspace и подключается в `Kanbex.Frontend` по имени
`@kanbex/ui`.

```tsx
import { AppButton, AppDialog, AppLinkButton, StatusBadge } from '@kanbex/ui'
import { generateColorScheme } from '@kanbex/ui/theme'
import '@kanbex/ui/styles.css'
```

Прямой импорт `m3-expressive-react` в приложении запрещён ESLint
(`no-restricted-imports`): компоненты берутся из `@kanbex/ui`, тема — из
`@kanbex/ui/theme`.

Стили используют токены `--md-sys-color-*`, которые выставляет `ThemeProvider`
из `m3-expressive-react`, поэтому библиотека автоматически следует теме
основного приложения. `@kanbex/ui/styles.css` импортирует стили
`m3-expressive-react/styles.css`, так что приложению достаточно одного импорта.
Бренд-палитра Kanbex доступна как `--kb-color-lilac`, `--kb-color-lilac-soft`,
`--kb-color-coral`, `--kb-color-coral-soft`, `--kb-color-green`,
`--kb-color-green-soft`, `--kb-color-on-coral`, `--kb-color-on-green`.

## Тесты

Компоненты покрыты unit-тестами на Jest (`jsdom`, Testing Library). Порог
покрытия — 70% по statements, branches, functions и lines; фактическое
покрытие — 90%+. Проверки:

```bash
npm test --workspace @kanbex/ui
npm run test:coverage --workspace @kanbex/ui
npm run lint --workspace @kanbex/ui
```

`src/index.test.ts` — smoke-тест публичного API: обязательные экспорты,
отсутствие удалённых (`AppHeader`, `AppNavigationDrawer`) и доступ к
`generateColorScheme` только через `@kanbex/ui/theme`.

## Витрина компонентов

Витрина входит в пакет: `src/library` (`LibraryPage`, `registry`, `sections`),
стили — `src/styles/library.css`, standalone-точка входа — `dev/main.tsx`.

```bash
npm run dev --workspace @kanbex/ui   # http://localhost:5174
```

`src/library/registry.test.ts` сверяет реестр с публичными экспортами
`src/index.ts` в обе стороны: новый экспорт без записи в реестре ломает тест.

## Границы ответственности

Бизнес-логика доски (`BoardColumn`, `TaskCard`, WIP-правила), маршрутизация и
HTTP-запросы остаются в основном приложении.
