# App installation audit — 2026-12-04

## 2026-12-04 — Installation and host boundaries

Plan uses only its local `training/6pack` and Fitness-owned Learn source; CI no longer clones the retired 6Pack/Learn repositories. Firebase `/6pack` and `/skills` redirect to their existing standalone sites. The Vercel bundle retains independently installable `/6pack/` and `/skills/`; the root worker passes these and `/videos/` through. Auth handler paths also bypass the worker. Standalone foreground push listeners now start only at standalone entry points, never merely by importing shared cloud/UI code. Push icons resolve relative to the owning app scope. Gradle stays pinned at 9.9.1 (owner decision).

Validation: full combined Vercel build, 48 core tests, 2 host/push lifecycle tests; browser root → 6Pack → Skills → offline retained each manifest/controller. Existing `.gitignore` changes were preserved and excluded. No publication in this audit.

Cross-repo findings: `/home/alpha/vitalos/docs/APP-INSTALLATION-AUDIT.md`.
