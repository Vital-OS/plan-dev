import { useState } from 'react';
import { Play, Pencil, MoreHorizontal, ChevronDown, Dumbbell } from 'lucide-react';
import { api } from '../api.js';

export default function RoutineCard({ r, onEdit, onStart, onRename, onDelete, onSetCategory, busy, workouts = [] }) {
  const [menu, setMenu] = useState(false);
  const [preview, setPreview] = useState(false);
  const [exercises, setExercises] = useState(null);
  const [error, setError] = useState('');
  const previous = workouts.filter(w => w.routine_id === r.id && w.finished_at).sort((a,b) => b.finished_at.localeCompare(a.finished_at))[0];
  async function loadPreview() {
    setError('');
    try { const d = await api.get(`/routines/${r.id}`); setExercises(d.routine.exercises || []); }
    catch (err) { setError(err.message); }
  }
  function toggle() { setPreview(!preview); if (!preview && exercises === null) loadPreview(); }
  return <article className="plan-routine">
    <div className="plan-routine-row">
      <span className="plan-routine-icon"><Dumbbell size={17}/></span>
      <button type="button" className="plan-routine-title" onClick={toggle} aria-expanded={preview} aria-label={`${r.name}: Übungen anzeigen`}>
        <span className="plan-routine-name">{r.name}</span><span className="plan-routine-meta">{previous ? `Zuletzt ${new Date(previous.finished_at).toLocaleDateString('de-AT')}` : 'Noch nicht trainiert'}</span>
      </button>
      <span className="plan-routine-count">{r.exerciseCount || 0} Übungen</span>
      <div className="plan-routine-actions">
        <button type="button" disabled={busy} onClick={() => onStart(r.id)} className="plan-button"><Play size={14}/> Starten</button>
        <button type="button" className="plan-icon-button" aria-label={`${r.name} bearbeiten`} onClick={() => onEdit(r.id)}><Pencil size={15}/></button>
        <button type="button" className="plan-icon-button" aria-label={`${r.name}: Optionen`} aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreHorizontal size={18}/></button>
        <button type="button" className="plan-icon-button" aria-label={`${r.name}: Vorschau ${preview ? 'schließen' : 'öffnen'}`} aria-expanded={preview} onClick={toggle}><ChevronDown size={16} style={{transform:preview ? 'rotate(180deg)' : undefined}}/></button>
      </div>
    </div>
    {menu && <div className="plan-routine-menu"><button type="button" disabled={busy} onClick={() => {setMenu(false); onRename?.(r);}}>Umbenennen</button><button type="button" disabled={busy} onClick={() => {setMenu(false); onSetCategory?.(r);}}>Ordner ändern</button><button type="button" disabled={busy} onClick={() => onDelete?.(r.id)} className="text-fit-red">Löschen</button></div>}
    {preview && <div className="plan-routine-detail">{error ? <p role="alert" className="text-fit-red">{error}<button type="button" onClick={loadPreview} className="ml-2 underline">Erneut laden</button></p> : exercises === null ? <p role="status">Übungen werden geladen …</p> : exercises.length ? <ol className="space-y-2">{exercises.map(ex => <li key={ex.id} className="flex justify-between gap-4 text-sm"><span>{ex.name}</span><span className="shrink-0 text-fit-muted">{ex.templateSets?.length || ex.target_sets || 3} Sätze</span></li>)}</ol> : <p className="text-fit-muted">Noch keine Übungen. Öffne den Editor, um deine Routine zusammenzustellen.</p>}</div>}
  </article>;
}
