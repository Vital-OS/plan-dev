import { Play } from 'lucide-react';
export default function NextUpCard({routine,onStart,onEdit,busy}) {
  return <section className="plan-next" aria-label="Nächstes Training"><div><h2>{routine.name}</h2><p>Als Nächstes · {routine.exerciseCount || 0} Übungen</p></div><div><button type="button" disabled={busy} onClick={()=>onEdit(routine.id)} className="plan-button">Bearbeiten</button><button type="button" disabled={busy} onClick={()=>onStart(routine.id)} className="plan-button is-primary"><Play size={14}/> Training starten</button></div></section>;
}
