import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App.tsx'
import { ErrorBoundary } from './app/ErrorBoundary.tsx'
import { ErrorScreen } from './app/ErrorScreen.tsx'
import { I18nProvider } from './i18n/I18nProvider.tsx'
import './index.css'

const container = document.getElementById('root')
if (!container) throw new Error('Missing #root element')

createRoot(container).render(
  <StrictMode>
    <I18nProvider>
      <ErrorBoundary fallback={<ErrorScreen />}>
        <App />
      </ErrorBoundary>
    </I18nProvider>
  </StrictMode>,
)
