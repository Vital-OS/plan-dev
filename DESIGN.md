# Plan product UI

Owner direction, 03.12.2026: Supabase-style workspace; functional clarity over decorative cards. Operate mode.

- One sans-serif family for headings, labels and data: system sans, Segoe UI, Arial fallback. No serif or decorative monospace.
- Neutral dark canvas #171717, secondary #1c1c1c, panel #202020, border #343434, text #ededed. Light equivalent: #fcfcfc / #f5f5f5 / #fff / #dedede / #202020.
- Green #3ecf8e on dark and #167746 on light marks primary actions, focus and selected state. Use dark ink on the bright green and white on the light-theme green.
- Desktop: flush 224px sidebar (72px collapsed), 54px topbar, left-aligned workspace up to 1180px. Mobile: existing accessible tabbar gestures, full-width content and wrapping actions.
- Compact list rows replace tiled routine cards. Plain tabs divide routines from plans. Search filters routine names and folders. A single next-training action precedes the library.
- Routine creation is an inline form. Name and optional folder are collected before the first write. Cancel does not create data. Exercise selection follows in the existing editor.
- 6–8px corners, hairline borders, no floating glass rail, heavy shadows or display typography. Shared Plan variables provide continuity in the editor, plans, exercises, history and profile. Product styling scopes to `.plan-console` — and the Supabase look applies to everything rendered inside plan-dev, including the Fitness views pulled in via the overlay (see Desktop-Variante). The sibling fitness-dev repository keeps its own theme system.

## Desktop-Variante (Owner 2026-12-05)

- Plan wird zur einfachen Wrapper-Shell-Alternative zu vitalos und fitness-dev: alle Tabs in einer App. Die restlichen Fitness-Views — Logbuch (Chronik/Kodex), Atlas (Übungs-DB) und Touren — laufen als eigene Top-Level-Einträge, aufgelöst über das Fitness-Overlay aus dem Nachbar-Checkout; keine zweite Kopie der Views.
- Alles in plan-dev bekommt den Supabase-Look (Owner-Richtung 2026-12-05 abends): die fit-*-Theme-Variablen werden in `src/styles/plan-look.css` global mit der Supabase-Palette überschrieben — `:root[data-theme]` schlägt jede Theme-Datei, unabhängig von der Bundle-Reihenfolge. Die eingebundenen Fitness-Views und die eigene Plan-Konsole rendern damit dieselbe Farbwelt.
- Die Theme-Auswahl entfällt: kein Picker, keine 36+ AlphaOS-Themes. `[data-theme]` steuert nur noch Hell/Dunkel (`color-scheme`, automatisch zur Tageszeit über das Circadian-Setting); eine Farbwelt: Supabase.
- Workspace-Schrift bleibt eine Settings-Option (Erscheinungsbild): System oder JetBrainsMono Nerd Font — gespeichert in den User-Settings via @db (Firestore-Doc des Users im Cloud-Modus, lokal localStorage); Wirkung auf die Plan-Konsolen-Flächen (`.plan-console`).
