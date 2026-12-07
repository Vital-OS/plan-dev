// Workspace-Schrift (Owner 2026-12-05): Settings-Option System ↔ JetBrains Nerd Font.
// Persistiert in den User-Settings über @db — im Cloud-Modus das Firestore-Doc des
// jeweiligen Users, im lokalen Modus localStorage (wie alle anderen Settings auch).
// Wirkung nur auf die Plan-Konsolen-Flächen (.plan-console). Farblich gilt seit
// dem Supabase-Look-Durchgriff überall in plan-dev derselbe Look
// (src/styles/plan-look.css); die Schrift-Option bleibt bewusst auf die Konsole
// begrenzt.
import { getSettings, saveSettings } from '@db'

export const WORKSPACE_FONTS = [
  { id: 'system', label: 'System' },
  { id: 'jetbrains-nf', label: 'JetBrains Nerd Font' },
]

const DEFAULT = 'system'

function applyFont(value) {
  if (value && value !== DEFAULT) document.documentElement.dataset.workspaceFont = value
  else delete document.documentElement.dataset.workspaceFont
}

export async function fetchWorkspaceFont() {
  try {
    const value = (await getSettings())?.workspaceFont || DEFAULT
    applyFont(value)
    return value
  } catch {
    return DEFAULT
  }
}

export async function setWorkspaceFont(value) {
  applyFont(value)
  try {
    const current = (await getSettings()) || {}
    await saveSettings({ ...current, workspaceFont: value })
  } catch {
    // Offline/Fehler: das Attribut bleibt für diese Session gesetzt.
  }
}
