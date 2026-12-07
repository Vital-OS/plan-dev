import { useEffect, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { WORKSPACE_FONTS, fetchWorkspaceFont, setWorkspaceFont } from "../../lib/workspaceFont.js";

// Plan-Override der Fitness-AppearanceSection (Owner 2026-12-05): Theme-Auswahl
// entfällt — alles in plan-dev rendert den Supabase-Look (src/styles/plan-look.css,
// DESIGN.md). Hell/Dunkel folgt automatisch der Tageszeit (Circadian). Übrig
// bleibt die Workspace-Schrift-Option (System ↔ JetBrainsMono Nerd Font).

export default function AppearanceSection() {
  const [workspaceFont, setFontState] = useState("system");
  useEffect(() => {
    let alive = true;
    fetchWorkspaceFont().then(value => { if (alive) setFontState(value); });
    return () => { alive = false; };
  }, []);

  return (
    <section className="card p-6 space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-fit-accent/10 flex items-center justify-center">
          <LayoutGrid size={18} className="text-fit-accent" />
        </div>
        <h3 className="text-base font-semibold text-fit-ink">Erscheinungsbild</h3>
      </div>

      <div className="space-y-6">
        <div>
          <div className="text-xs font-medium mb-2 ml-1" style={{ color: 'var(--dim)', opacity: 0.7 }}>Farbwelt</div>
          <p className="text-[11px] text-fit-dim mt-2 ml-1">
            Supabase — fix für alles in Plan (auch Logbuch, Atlas, Touren). Hell/Dunkel folgt automatisch der Tageszeit.
          </p>
        </div>

        <div>
          <div className="text-xs font-medium text-fit-dim mb-2 ml-1">Workspace-Schrift (Plan-Konsole)</div>
          <div className="flex flex-wrap gap-2">
            {WORKSPACE_FONTS.map(f => (
              <button key={f.id}
                onClick={() => { setFontState(f.id); setWorkspaceFont(f.id); }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${workspaceFont === f.id ? 'border-fit-accent bg-fit-accent/10 text-fit-accent' : 'border-fit-line text-fit-dim hover:text-fit-ink'}`}>
                {f.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-fit-dim mt-2 ml-1">
            JetBrainsMono Nerd Font, sofern auf dem System installiert — gespeichert in deinen User-Settings (Cloud), Wirkung auf die Plan-Konsolen-Flächen (.plan-console).
          </p>
        </div>
      </div>
    </section>
  );
}
