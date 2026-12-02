import { AppButton, AppSwitch, AppTextField, StatusBadge } from '../index.js'
import { BrandSection } from './sections/BrandSection.js'
import { ButtonsSection } from './sections/ButtonsSection.js'
import { FeedbackSection } from './sections/FeedbackSection.js'
import { InputsSection } from './sections/InputsSection.js'
import { NavigationSection } from './sections/NavigationSection.js'

const brandTokens = [
  { className: 'kb-library__swatch--lilac', name: '--kb-color-lilac', role: 'Старт потока' },
  { className: 'kb-library__swatch--coral', name: '--kb-color-coral', role: 'В работе / ошибка' },
  { className: 'kb-library__swatch--green', name: '--kb-color-green', role: 'Готово' },
  { className: 'kb-library__swatch--panel', name: '--kb-color-panel', role: 'Поверхность' },
  { className: 'kb-library__swatch--app-bg', name: '--kb-color-app-bg', role: 'Фон приложения' },
]

const roleTokens = [
  { className: 'kb-library__swatch--primary', name: '--md-sys-color-primary', role: 'Акцент' },
  { className: 'kb-library__swatch--primary-container', name: '--md-sys-color-primary-container', role: 'Акцентная подложка' },
  { className: 'kb-library__swatch--surface-container', name: '--md-sys-color-surface-container', role: 'Контейнер' },
  { className: 'kb-library__swatch--on-surface-variant', name: '--md-sys-color-on-surface-variant', role: 'Вторичный текст' },
]

/** Секция дизайн-токенов: бренд-палитра и семантические роли схемы. */
function TokensSection() {
  return (
    <section className="kb-library__section" aria-labelledby="library-tokens">
      <h2 className="kb-library__heading" id="library-tokens">
        Токены и состояния
      </h2>
      <div className="kb-library__grid">
        <article className="kb-library__card">
          <header className="kb-library__card-head">
            <h3 className="kb-library__card-title">Бренд-палитра</h3>
            <code className="kb-library__name">--kb-color-*</code>
          </header>
          <ul className="kb-library__tokens">
            {brandTokens.map((token) => (
              <li key={token.name} className="kb-library__token">
                <span className={`kb-library__swatch ${token.className}`} aria-hidden="true" />
                <code>{token.name}</code>
                <span className="kb-library__hint">{token.role}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="kb-library__card">
          <header className="kb-library__card-head">
            <h3 className="kb-library__card-title">Семантические роли</h3>
            <code className="kb-library__name">--md-sys-color-*</code>
          </header>
          <ul className="kb-library__tokens">
            {roleTokens.map((token) => (
              <li key={token.name} className="kb-library__token">
                <span className={`kb-library__swatch ${token.className}`} aria-hidden="true" />
                <code>{token.name}</code>
                <span className="kb-library__hint">{token.role}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="kb-library__card">
          <header className="kb-library__card-head">
            <h3 className="kb-library__card-title">Состояния</h3>
            <code className="kb-library__name">disabled / error / selected</code>
          </header>
          <div className="kb-library__row">
            <AppButton variant="filled" size="sm" disabled>
              Недоступно
            </AppButton>
            <AppSwitch selected aria-label="Выбранное состояние" onChange={() => undefined} />
            <StatusBadge tone="danger" withDot>
              Ошибка
            </StatusBadge>
          </div>
          <AppTextField
            label="Поле с ошибкой"
            name="library-error-field"
            value="неверное значение"
            error
            supportingText="Проверьте формат"
            onChange={() => undefined}
          />
        </article>
      </div>
    </section>
  )
}

/**
 * Витрина публичного API `@kanbex/ui`: карточки компонентов по секциям.
 * Реестр в `registry.ts` синхронизирован с экспортами тестом.
 */
export function LibraryPage() {
  return (
    <div className="kb-library__page">
      <header className="kb-library__head">
        <div>
          <h1 className="kb-library__title">Библиотека компонентов</h1>
          <p className="kb-library__lead">
            Витрина `@kanbex/ui`: компоненты, токены и состояния из одного источника.
            Реестр страницы проверяется тестом на соответствие публичным экспортам.
          </p>
        </div>
      </header>

      <section className="kb-library__section" aria-labelledby="library-buttons">
        <h2 className="kb-library__heading" id="library-buttons">
          Кнопки
        </h2>
        <ButtonsSection />
      </section>

      <section className="kb-library__section" aria-labelledby="library-inputs">
        <h2 className="kb-library__heading" id="library-inputs">
          Поля и выбор
        </h2>
        <InputsSection />
      </section>

      <section className="kb-library__section" aria-labelledby="library-feedback">
        <h2 className="kb-library__heading" id="library-feedback">
          Обратная связь
        </h2>
        <FeedbackSection />
      </section>

      <section className="kb-library__section" aria-labelledby="library-navigation">
        <h2 className="kb-library__heading" id="library-navigation">
          Навигация
        </h2>
        <NavigationSection />
      </section>

      <section className="kb-library__section" aria-labelledby="library-brand">
        <h2 className="kb-library__heading" id="library-brand">
          Бренд и тема
        </h2>
        <BrandSection />
      </section>

      <TokensSection />
    </div>
  )
}
