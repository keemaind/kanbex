import { createRoot } from 'react-dom/client'

import { AppThemeProvider } from '../src/index.js'
import { LibraryPage } from '../src/library/LibraryPage.js'

import '../src/styles/components.css'
import '../src/styles/library.css'

const container = document.getElementById('root')

if (!container) throw new Error('React mount element #root was not found')

createRoot(container).render(
  <AppThemeProvider seedColor="#6252E8" mode="light">
    <div className="kb-library-app">
      <LibraryPage />
      {/* Контейнер портала диалогов внутри ThemeProvider. */}
      <div id="kb-dialog-root" />
    </div>
  </AppThemeProvider>,
)
