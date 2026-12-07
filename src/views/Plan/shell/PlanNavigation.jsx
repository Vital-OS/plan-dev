import { ClipboardList, Dumbbell, History, User, ChevronLeft, ChevronRight, Palette, LogOut, RefreshCw, Settings } from 'lucide-react'

export const PLAN_NAV = [
  { id: 'workout', label: 'Training', Icon: Dumbbell },
  { id: 'exercises', label: 'Übungen', Icon: ClipboardList },
  { id: 'history', label: 'Verlauf', Icon: History },
  { id: 'profile', label: 'Profil', Icon: User },
]

export function PlanSidebar({ active, onNavigate, pinned, setPinned, user, onTheme, onRefresh, onSignOut }) {
  return <aside className="plan-sidebar" aria-label="Plan-Navigation">
    <div className="plan-brand"><ClipboardList size={21} /><span>Plan</span><button type="button" onClick={() => setPinned(!pinned)} aria-label={pinned ? 'Navigation einklappen' : 'Navigation ausklappen'}>{pinned ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}</button></div>
    <nav>{PLAN_NAV.map(({id,label,Icon}) => <button key={id} type="button" title={label} aria-label={label} aria-current={active === id ? 'page' : undefined} onClick={() => onNavigate(id)}><Icon size={18}/><span>{label}</span></button>)}</nav>
    <div className="plan-sidebar-bottom">
      <a href="#settings" title="Einstellungen"><Settings size={17}/><span>Einstellungen</span></a>
      <button type="button" onClick={onTheme} title="Erscheinungsbild"><Palette size={17}/><span>Erscheinungsbild</span></button>
      <button type="button" onClick={onRefresh} title="Neu laden"><RefreshCw size={17}/><span>Neu laden</span></button>
      {user && <button type="button" onClick={onSignOut} title="Abmelden"><LogOut size={17}/><span>Abmelden</span></button>}
      {user?.email && <p title={user.email}>{user.email}</p>}
    </div>
  </aside>
}

export function PlanHeader({ title, actions }) {
  return <header className="plan-topbar"><div><ClipboardList size={16}/><span>Plan</span><ChevronRight size={14}/><strong>{title}</strong></div><div>{actions}<a href="#settings" aria-label="Einstellungen" title="Einstellungen"><Settings size={17}/></a></div></header>
}
