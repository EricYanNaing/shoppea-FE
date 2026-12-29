import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-thai'
import '@fontsource-variable/noto-sans-myanmar'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './i18n'
import './styles/global.scss'
import { App } from './App'
import { AppProviders } from './providers/AppProviders'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>,
)
