import { useState } from 'react'

import { AppDatePickerField, AppOption, AppSearchBar, AppSelect, AppSwitch, AppTextField } from '../../index.js'
import { entriesBySection } from '../registry.js'
import { ComponentCard } from './ComponentCard.js'

const entries = entriesBySection('inputs')

/** Витрина полей ввода и выбора. */
export function InputsSection() {
  const [text, setText] = useState('Kanbex')
  const [enabled, setEnabled] = useState(true)
  const [language, setLanguage] = useState('ru')
  const [query, setQuery] = useState('доска')
  const [dueDate, setDueDate] = useState<Date>(new Date(2026, 0, 15))

  const demos = {
    AppTextField: (
      <AppTextField
        label="Отображаемое имя"
        name="library-name"
        value={text}
        onChange={(event) => setText(event.target.value)}
        supportingText="2–120 символов"
      />
    ),
    AppSwitch: (
      <div className="kb-library__row">
        <AppSwitch selected={enabled} aria-label="Уведомления" onChange={(_, selected) => setEnabled(selected)} />
        <span>Уведомления {enabled ? 'включены' : 'выключены'}</span>
      </div>
    ),
    AppSelect: (
      <AppSelect
        name="library-language"
        aria-label="Язык интерфейса"
        value={language}
        onChange={(_, value) => setLanguage(value)}
      >
        <AppOption value="ru">Русский</AppOption>
        <AppOption value="en">English</AppOption>
        <AppOption value="de" disabled>
          Deutsch
        </AppOption>
      </AppSelect>
    ),
    AppOption: (
      <span className="kb-library__hint">Используется внутри AppSelect — см. демо выше.</span>
    ),
    AppSearchBar: (
      <AppSearchBar
        name="library-search"
        placeholder="Поиск по проектам"
        value={query}
        onChange={(_, value) => setQuery(value)}
        inputProps={{ 'aria-label': 'Поиск по проектам' }}
      />
    ),
    AppDatePickerField: (
      <AppDatePickerField
        label="Дедлайн"
        name="library-due-date"
        value={dueDate}
        onChange={(date) => setDueDate(date ?? dueDate)}
        locale="ru-RU"
        supportingText="Необязательно."
      />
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
