# Plan development and Fitness integration

## Gemeinsames Frontend von Fitness, Plan und Coach

- Bei jeder Quellcodeänderung die betroffenen Aufrufer und ähnliche Implementierungen
  in den drei Projekten prüfen. Im berührten Bereich schrittweise Duplikate abbauen.
  Gleiche Dateinamen allein belegen keine Austauschbarkeit.
- Fitness-dev pflegt gemeinsame Fitness-UI wie ExerciseSearchInput, Anatomie und
  Trainingsprotokoll. Plan-dev pflegt Editor und Planlogik. Coach-dev verantwortet
  Klientenauswahl, Rechte und Zuweisung. App-spezifische Daten und Aktionen über
  Props oder Adapter anbinden. Keine gegenseitigen Importzyklen einführen.
- Gemeinsamen Code an der Quelle ändern und Importpfad, Schnittstelle und Beispiel
  dort dokumentieren. Tatsächliche Alias-Auflösung prüfen. Erst die Quelle testen
  und veröffentlichen, dann betroffene Verbraucher gezielt aktualisieren und testen.
  Keine ganzen Quellbäume kopieren. Im Abschlussbericht die Wiederverwendung oder
  den Grund für getrennte Implementierungen nennen.
- Geprüfte Änderungen mit origin/master abgleichen und direkt auf master pushen.
  Keine neuen PRs anlegen, keine Force-Pushes. Anschließend CI prüfen.

## Dokumentationsvertrag

- Jede Verhaltensänderung, Erweiterung, Architektur-, Datenvertrags- oder
  Releaseänderung wird im selben Commit in der zuständigen Repo-Doku beschrieben.
- Technische Orientierung und Ownership:
  [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
- Produktablauf, geteilte Verträge und Verbraucher:
  [`docs/PLAN-COACH-INTEGRATION.md`](docs/PLAN-COACH-INTEGRATION.md),
  [`docs/TRAINING-UNDER-PLAN.md`](docs/TRAINING-UNDER-PLAN.md) und die jeweils
  zuständige Design-Doku.
- Release und Installierbarkeit:
  [`docs/DEPLOY.md`](docs/DEPLOY.md). Plan besitzt kein eigenes Firebase-
  Cloud-Functions-Quellrepo: Hosting-Konfiguration und 6Pack-Deploy-Workflows
  liegen hier, während deren Function-Code in `6pack-dev` bleibt.
  Fitness-Functions liegen in `fitness-functions`; Rules gehören zum
  VitalOS-Owner. Function-Verträge beim jeweiligen Quellcode-Owner dokumentieren,
  hier den delegierten Hosting- und Workflow-Weg.

**Simplicity (Owner 2026-11-11):** So simpel wie möglich. Nach dem Push CI prüfen.

- Scoped fertige Arbeit: **immer committen** (nicht auf explizites „commit“ warten).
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
  Fitness-Fork und gehört nach `coach-dev` — nicht weiter ausbauen.
  Karte: `~/dev/coach-dev/docs/OWNERSHIP-MAP.md`.
- Ownership, data contracts and pointer updates: `docs/PLAN-COACH-INTEGRATION.md`.
- Produktfundament (Warum / Was / Anti-Ziele): `docs/VISION.md`.

## Plan ownership and Coach consumption (2026-11-09)

Plan ist die Strong-App. Coach hostet die Schmiede/Local-Backend
(`coach_local_plans` lädt heute noch `modules/plan/runtime` — Umzug nach Coach
ist offen). Fitness zeigt denselben Plan-Tab, ohne Coach-Imports.

`vos-training` (`~/.local/dev/vos-training`, `vos-training.web.app`) ist die
einfache Klienten-App für den Einstieg und neue Klienten. Sie baut auf Fitness
und Plan auf: Plan bleibt Editor und Quelle der veröffentlichten Trainingspläne;
Klienten nutzen dafür die separate, reduzierte App statt des Fitness-Session-Tabs.

Change shared UI here, commit, then deliberately advance Coach's `modules/plan`
pointer. Publish Plan commits before pushing a Coach pointer referencing them.
Kein zweiter Editor in Coach; kein Local-Backend-Ausbau in plan-dev.

Planbezogene Empfangsbestätigung und Feedback: `src/views/Plan/components/PlanFeedback.jsx`;
Vertrag: [docs/PLAN-FEEDBACK.md](docs/PLAN-FEEDBACK.md). Rules-Owner: VitalOS.

**Keine Dynamic Imports** (Owner 2026-11-10, gilt auch weil Fitness diesen Code
einbindet): kein `React.lazy` / `import()` für Views oder API — immer statisch.
Sonst stirbt der Plan-Tab in Fitness am Vite-Preload-Marker.


## Commit-Nachrichten für das VOS-Changelog

- Formuliere den Titel so, dass Nutzer die sichtbare Änderung ohne Commit-Diff verstehen. Nenne die betroffene Ansicht oder Aktion und das konkrete Ergebnis, etwa `fix(workout): Trainingsentwurf nach Reload wiederherstellen`.
- Verwende `feat` für neue Funktionen und `fix` für Fehlerkorrekturen. Kennzeichne reine Technik- oder Doku-Änderungen entsprechend, damit sie aus dem Changelog herausgefiltert werden können.
- Prüfe bei einem Squash den endgültigen Commit-Titel auf `master`. Der Changelog übernimmt die Titel der dort veröffentlichten Änderungen.
