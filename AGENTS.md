# Plan development and Fitness integration

**Simplicity (Owner 2026-11-11):** So simpel wie möglich. Ausnahme nur `vitalos/prod`. CI-Spine: Check auf PR und auf `master` → Org-Bot mergt grün → Deploy (`Live Deploy (Plan master)`). Kein Promote `dev` → `master` mehr (Entscheid 30.11.2026).

- Scoped fertige Arbeit: **immer committen** (nicht auf explizites „commit“ warten).
- `~/plan-dev` auf `master` ist der kanonische Checkout der Plan-Mini-App. Agenten arbeiten auf `codex/`, `vibe/`, `claude/`, `research/`, `orch/` und öffnen PRs direkt gegen `master`. Den Branch `dev` weder neu anlegen noch löschen.
- **Plan-App = Plan + Training-Quelle:** Templates/Routinen/Pläne **und** die
  Produkt-Training-Apps unter `training/6pack/` (6Pack + Core Skills). Details:
  `docs/TRAINING-UNDER-PLAN.md`. Session-Logging bleibt fitness-dev.
- **Zustellung an Klienten fachlich = Coach-App.** Bestehende Coach-UI in Plan
  (z. B. CoachWorkspace) nicht ungefragt entfernen — lieber belassen, bis
  bewusst umgezogen wird. Nicht „aufteilen“ mit Löschen verwechseln.
- **`fitness-dev` = Observe/Log** (Sessions, Review, Atlas, …) und konsumiert
  Plan/Training über den Nachbar-Checkout — keine zweite Training-SOT.
- Coach consumes the pinned `modules/plan` Git submodule (inkl. `training/` nach
  Pin-Bump). Fitness resolves Plan/Training through
  `vite-miniapp-submodules.mjs` (sibling `plan-app`/`plan-dev`).
- Yuhonas Free Exercise DB: gepinntes Submodul `vendor/free-exercise-db` +
  `yuhonas.ref` / `src/lib/yuhonas.pin.js`. Bilder weiter per jsDelivr am Pin
  (kein Bundle der ~200MB). Pin nachziehen: Submodul updaten, dann
  `node scripts/sync-yuhonas-pin.mjs`.
- Fork-Schuld: Backendartiges (`runtime/`, `alembic/`, `db/`, …) stammt aus dem
  Fitness-Fork und gehört nach `coach-dev` — nicht weiter ausbauen. Kaputte
  Katalog-Symlinks/`fitnessctl*` → `archive/fitness-fork-schuld-2026-11-09/`.
  Python-Catalog: `coach-dev` (`coach catalog`); YAML-KB: `~/dev/fitness`.
  Karte: `~/dev/coach-dev/docs/OWNERSHIP-MAP.md`.
- Plan's pre-push hook validates exports/builds; it does not automatically update
  Coach's pointer or publish Fitness. Release targets remain separate.
- Ownership, data contracts and pointer updates: `docs/PLAN-COACH-INTEGRATION.md`.
- Produktfundament (Warum / Was / Anti-Ziele): `docs/VISION.md`.

<!-- release-weg:start -->
## Release-Weg und Branches (Plan)

Stand 2026-11-30. Ausführlich: `~/vitalos/docs/DEPLOYMENT.md`. Entscheid: `nimmsel23/vos` `org/DECISIONS/2026-11-30-trunk-based-dev-repos.md` (vos#187).

**PRs direkt gegen `master`** (+ Shell-Pin auf `origin/master`)

| Branch | Rolle | Lokal |
|---|---|---|
| `master` | Einziger Hauptbranch. Check auf PR und auf Push. Standalone-Prod (Hosting-Target `plan` = vos-plan.web.app) nur per CI (`Live Deploy (Plan master)`) | ja |
| `codex/` `vibe/` `claude/` `research/` `orch/` | Agenten-Arbeit, PR gegen `master`. Org-Bot mergt bei grünen Checks | je Aufgabe |
| `dev` | Liegt noch, wird nicht gelöscht und nicht neu angelegt. Kein Trigger, kein Preview-Kanal | nicht benutzen |
| `coach` | PR-Ziel bleibt in Check und Preview | — |
| `vitalos` | **Legacy** (darf remote noch existieren) — kein Pin-Ziel mehr | nicht für Shell nutzen |

- Release: PR gegen `master`. Nach grünem Check mergt der Org-Bot. Kein `automerge.yml` (Promote) und kein `automerge-pr.yml` (Dependabot nach `dev`) mehr; beide liegen unter `.github/workflows.disabled/`. Dependabot zielt auf den Default-Branch `master`.
- Shell: `vos-release` / `vos-ship` pinnt `origin/master` (detached im `*-app`) und bumpt den Meta-Pointer → `deploy-shell.yml`. Vorher `vos-overview`.
- `.gitmodules` im Meta-Repo: `branch = master`. Kein Auto-Vorspulen eines App-Branches `vitalos` mehr.
- Parallel-Branches/Worktrees nur mit Owner-Ausnahme.
- Default-Branch des Repos ist `master`; die Workflows auf `master` bestimmen das Live-Verhalten.
<!-- release-weg:end -->

## Plan ownership and Coach consumption (2026-11-09)

Plan ist die Strong-App. Coach hostet die Schmiede/Local-Backend
(`coach_local_plans` lädt heute noch `modules/plan/runtime` — Umzug nach Coach
ist offen). Fitness zeigt denselben Plan-Tab, ohne Coach-Imports.

Change shared UI here, commit, then deliberately advance Coach's `modules/plan`
pointer. Publish Plan commits before pushing a Coach pointer referencing them.
Kein zweiter Editor in Coach; kein Local-Backend-Ausbau in plan-dev.

Planbezogene Empfangsbestätigung und Feedback: `src/views/Plan/components/PlanFeedback.jsx`;
Vertrag: [docs/PLAN-FEEDBACK.md](docs/PLAN-FEEDBACK.md). Rules-Owner: VitalOS.

**Keine Dynamic Imports** (Owner 2026-11-10, gilt auch weil Fitness diesen Code
einbindet): kein `React.lazy` / `import()` für Views oder API — immer statisch.
Sonst stirbt der Plan-Tab in Fitness am Vite-Preload-Marker.

## Org-Taskwarrior (global) — gilt fuer alle Agenten der VitalOS-Org

Verbindlich fuer alle Agenten (Vibe, Claude, Codex, Gemini) in Org-Kontexten
(Owner-Weisung 2026-11-07):

1. EINE globale Org-Task-DB — KEINE eigenen Rollen- oder Repo-DBs mehr:
   `TASKRC=~/.local/state/vitalos-org/taskrc` (DB liegt daneben in `task/`).
   Alte Repo-DBs sind archiviert unter `~/.local/state/vitalos-org/archive-repodb/`.
2. Daniels private Taskwarrior-DB (`~/.task`, u. a. Hotlist `+hot`) bleibt
   TABU fuer Schreibzugriffe — nur lesend (CEO-Runde: Task `status:pending +hot`).
3. Rolle = Tag: Jeder Agent taggt seine eigenen Aufgaben mit seiner Rolle:
   `+ceo`, `+cto`, `+al`, `+pm`, `+alpha`, `+betta` …
4. Abteilung/Repo = project: `project:fitness-dev`, `project:journal-dev`,
   `project:vitalos-prod`, `project:dotfiles`, `project:aos` …
5. Prio-Encoder (in der Org-taskrc verankert):
   - `+hit` und `+br` sind EIN Tier (Hits = Big Rocks, Koeffizient 8.0) —
     hoechste Dringlichkeit, `+hit` = `+br`.
   - `+lr` 2.0 (Little Rocks).
   - `+hot` 1.0 — NUR Potential/Sichtbarkeit, wird NIE automatisch ausgefuehrt;
     ob ein Potential jetzt anfaellt, entscheidet der Door War (Sonntagsrunde).
   - `+s` -1.0 (Sand, Zeitverschwendungsroutine).
   - `+go` ist KEINE Prioritaet und bewirkt nichts — Freigaben laufen ueber
     die Rollen (CTO-Freigabeprozess), nicht ueber Urgency.
6. Aufgaben IMMER per UUID anfassen (`task <uuid> modify|done|info`), NIE per
   ID — IDs renummerieren sich nach jedem `done` (Fehltreffer-Gefahr).
7. Guard: orgsh und die Runner verweigern den Lauf, wenn die Org-taskrc fehlt —
   kein stiller Rueckfall auf die Privat-DB.
8. Uebersicht/Rang: `TASKRC=~/.local/state/vitalos-org/taskrc \
   ~/.org/venv/bin/python ~/aos/bin/aos door plan quadrants --json`
   (Eisenhower-Sicht Q1–Q4).

## Destillat aus der RESULTS.md (2026-11-12)

Kurzfassung dauerhaft relevanten Wissens aus dem früheren Arbeitslog, thematisch einsortiert vom thin-results-Dienst.

## Branch- und Merge-Regeln (Stand 2026-11-10)

- Shell-Pins zeigen auf `origin/master`. Arbeitszweige sind `codex/`, `vibe/`, `claude/`, `research/`, `orch/`; PRs gehen direkt gegen `master`. Danach pinnt `vos-release` bzw. `vos-ship` `origin/master` und bumpt den Meta-Pointer.
- CI: Kein Auto-Vorspulen von `vitalos`. Der Org-Bot mergt Agenten-PRs. `merge-agent.yml` liegt unter `.github/workflows.disabled/`. PR-Checks laufen auf `[master, coach]`, der Check zusätzlich auf Push nach `master`.
- Zielbranch vor dem Öffnen eines PRs prüfen: `master` (Ausnahme `coach`, wo der Workflow ihn noch führt). Vorfall: PR #43, 2026-11-10, Draft gegen `dev`.

## Commit-Nachrichten für das VOS-Changelog

- Formuliere den Titel so, dass Nutzer die sichtbare Änderung ohne Commit-Diff verstehen. Nenne die betroffene Ansicht oder Aktion und das konkrete Ergebnis, etwa `fix(workout): Trainingsentwurf nach Reload wiederherstellen`.
- Verwende `feat` für neue Funktionen und `fix` für Fehlerkorrekturen. Kennzeichne reine Technik- oder Doku-Änderungen entsprechend, damit sie aus dem Changelog herausgefiltert werden können.
- Prüfe bei einem Squash den endgültigen Commit-Titel auf `master`. Der Changelog übernimmt die Titel der dort veröffentlichten Änderungen.
