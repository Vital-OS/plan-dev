import { useState } from 'react';
import { ChevronDown, Folder, Trash2 } from 'lucide-react';
import RoutineCard from './RoutineCard.jsx';
export default function RoutineFolder({label,routines,defaultOpen,onDeleteFolder,...cardProps}) {
  const [open,setOpen]=useState(defaultOpen);
  return <section className="plan-folder">
    <div className="plan-folder-head"><button type="button" onClick={()=>setOpen(!open)} aria-expanded={open}><span className="plan-folder-title"><Folder size={15}/>{label}<small>{routines.length}</small></span><ChevronDown size={15} style={{transform:open?'rotate(180deg)':undefined}}/></button>{onDeleteFolder && !routines.length && <button type="button" className="plan-icon-button" aria-label={`Leeren Ordner ${label} löschen`} onClick={()=>onDeleteFolder(label)}><Trash2 size={14}/></button>}</div>
    {open && (routines.length ? <div className="plan-routines">{routines.map(r=><RoutineCard key={r.id} r={r} {...cardProps}/>)}</div> : <p className="text-sm text-fit-muted">Noch keine Routinen in diesem Ordner.</p>)}
  </section>;
}
