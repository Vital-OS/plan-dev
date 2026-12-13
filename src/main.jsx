import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import App from './App.jsx'
import { fetchWorkspaceFont } from './lib/workspaceFont.js'
import '@src/styles.css'
import './styles/plan-look.css'

fetchWorkspaceFont()
import { UserProvider } from './contexts/UserContext.jsx'
import { SettingsProvider } from './contexts/SettingsContext.jsx'

createRoot(document.getElementById('root')).render(
  <UserProvider>
    <SettingsProvider>
      <App />
      <Analytics />
    </SettingsProvider>
  </UserProvider>
)
