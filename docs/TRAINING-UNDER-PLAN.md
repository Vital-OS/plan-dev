# Training unter Plan

Stand 2026-12-02. 6Pack und Core Skills liegen als normale Quelle unter
`training/6pack/` in diesem Repo (path-scoped Subtree aus Fitness, Historie
beibehalten). Das ist **kein** Rückfall der Fitness-Fork-Schuld: Session-Log,
Anatomy-KB und Backend gehören weiter Fitness/Coach.

- SOT: `plan-dev/training/6pack/` (Skills: `training/6pack/skills/`)
- Builds: `pnpm run build:6pack`, `pnpm run build:skills`, `pnpm run test:core-apps`
- Deploys: `.github/workflows/deploy-sixpack.yml`, `deploy-core-skills.yml`
  (Sites `vos-6pack` / `vos-skills`, Projekt `fitness-aos`). Calendar-Functions
  bleiben manuell: `deploy-sixpack-calendar.yml`.
- Fitness konsumiert denselben Tree über den Nachbar-Checkout
  (`plan-dev`/`plan-app` → `training/6pack`), ohne zweite gepflegte Kopie.
- Coach erbt den Tree über den bewussten Pin von `modules/plan`. Kein
  Auto-Bump; UI-Embedding ist ein eigener Folgeschritt.
- Vercel (Team `vitalos1`): nur `vos-plan` bleibt mit Plan-Git verbunden.
  Die Projekte `vos-sixpack`, `vos-skills`, `vos-video-control` sind seit
  2026-12-03 vom Git-Autodeploy getrennt; vorhandene Deployments bleiben erhalten.
- `node scripts/build-vercel.mjs` baut das gemeinsame Paket `dist-plan`:
  Plan `/`, 6Pack `/6pack/`, Skills `/skills/`, Video-Control `/videos/`.
  `vercel.json` definiert die Einstiegspfade und den gemeinsamen Output.
  Hosted Builds holen öffentliche Quellen an `fitness.ref`, `fitness-kb.ref`
  und `yuhonas.ref`, ohne lokale Nachbar-Checkouts vorauszusetzen.
- Firebase-Previews/Stable-Prod bleiben auf den bestehenden Plan-Workflows.
- Lokales Video-Control: `coach-video-control` baut aus Coachs gepinntem
  `modules/plan/training/6pack` nach `app/public-coach/videos`.
  URL: `https://ideapad.tail7a15d6.ts.net:8443/videos/` (Tailnet).
  Port 443 gehört dem öffentlichen Task-Sync/Funnel, dort ist `/videos` nicht gemountet.
