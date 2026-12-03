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
- Vercel (Team `vitalos1`, Dev/Preview): `vos-sixpack`, `vos-skills`,
  `vos-video-control` sind an `Vital-OS/plan-dev` gekoppelt (Root
  `training/6pack` bzw. Skills Root `training`). Firebase bleibt Stable-Prod.
  Cutover-Issue: #60.
