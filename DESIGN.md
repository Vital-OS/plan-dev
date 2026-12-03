# Plan product UI

Owner direction, 03.12.2026: Supabase-style workspace; functional clarity over decorative cards. Operate mode.

- One sans-serif family for headings, labels and data: system sans, Segoe UI, Arial fallback. No serif or decorative monospace.
- Neutral dark canvas #171717, secondary #1c1c1c, panel #202020, border #343434, text #ededed. Light equivalent: #fcfcfc / #f5f5f5 / #fff / #dedede / #202020.
- Green #3ecf8e on dark and #167746 on light marks primary actions, focus and selected state. Use dark ink on the bright green and white on the light-theme green.
- Desktop: flush 224px sidebar (72px collapsed), 54px topbar, left-aligned workspace up to 1180px. Mobile: existing accessible tabbar gestures, full-width content and wrapping actions.
- Compact list rows replace tiled routine cards. Plain tabs divide routines from plans. Search filters routine names and folders. A single next-training action precedes the library.
- Routine creation is an inline form. Name and optional folder are collected before the first write. Cancel does not create data. Exercise selection follows in the existing editor.
- 6–8px corners, hairline borders, no floating glass rail, heavy shadows or display typography. Shared Plan variables provide continuity in the editor, plans, exercises, history and profile. Scope product styling to .plan-console; do not restyle the sibling Fitness app.
