import { useId, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { api } from '../api.js'

export default function CreateRoutine({ folders, onCreated, onCancel }) {
  const id = useId()
  const [name, setName] = useState('')
  const [folder, setFolder] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)
  async function create(event) {
    event.preventDefault()
    if (!name.trim() || lock.current) return
    lock.current = true
    setSaving(true); setError('')
    try {
      const created = await api.post('/routines', {name:name.trim(), category:folder.trim() || null})
      onCreated(created.id)
    } catch (err) { setError(err.message || 'Die Routine konnte nicht angelegt werden. Versuche es erneut.') }
    finally { lock.current = false; setSaving(false) }
  }
  return <form className="plan-create" onSubmit={create} aria-label="Neue Routine anlegen">
    <header><h2>Neue Routine anlegen</h2><p>Gib deiner Routine einen Namen. Im nächsten Schritt wählst du Übungen und legst Sätze, Wiederholungen und Pausen fest.</p></header>
    <div className="plan-create-fields">
      <label htmlFor={`${id}-name`}>Name<input autoFocus id={`${id}-name`} value={name} onChange={e=>setName(e.target.value)} disabled={saving} maxLength={100} required placeholder="z. B. Oberkörper A" autoComplete="off"/><small>Ein Trainingstag oder eine wiederkehrende Einheit.</small></label>
      <label htmlFor={`${id}-folder`}>Ordner <span className="text-fit-muted">(optional)</span><input id={`${id}-folder`} value={folder} onChange={e=>setFolder(e.target.value)} disabled={saving} maxLength={100} list={`${id}-folders`} placeholder="z. B. Krafttraining" autoComplete="off"/><datalist id={`${id}-folders`}>{folders.map(f=><option key={f} value={f}/>)}</datalist><small>Vorhandenen Ordner wählen oder einen neuen benennen.</small></label>
    </div>
    {error && <p role="alert" className="px-5 pb-4 text-fit-red">{error}</p>}
    <footer><button type="button" className="plan-button" disabled={saving} onClick={onCancel}>Abbrechen</button><button className="plan-button is-primary" disabled={saving || !name.trim()}>{saving ? 'Wird angelegt …' : 'Weiter zu den Übungen'}{!saving && <ArrowRight size={15}/>}</button></footer>
  </form>
}
