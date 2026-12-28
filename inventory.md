# Inventur Plan (Vital-OS/plan-dev)

## App und Einstieg

- **App:** Plan, eigenständige PWA (`.dashboard/inventory.yml`, App `plan`). PRODUCT.md (Plattform web): Plan ist die gemeinsame Quelle für Routinen, Trainingspläne, Programmversionen und die 6Pack/Skills-Apps. Coach besitzt die Klientenauslieferung und Fitness das Session-Journal. Beides gehört nicht zum Quellcode von plan-dev.
- **Owner-Richtung (03.12.2026):** Plan-UI im Supabase-Stil, Fokus auf die Training-Ansicht und das Anlegen neuer Routinen, durchgehend Sans-Serif. Diese Inventur bewertet das nicht. Ob die Umgestaltung schon im Code ist, ist hier nicht geprüft.
- **Einstiegskette:** `plan.html:29` lädt `src/plan-main.jsx`. Dort rendert `PlanShell` nach dem Login `StrongApp` (`src/plan-main.jsx:53-55`). Mit Hash `#settings` oder `#setup` erscheint stattdessen `Settings` (`src/plan-main.jsx:47`, `:55`).
- **Navigation:** vier Tabs in `PLAN_NAV` (`src/views/Plan/shell/PlanNavigation.jsx:3-8`): Training (`workout`), Übungen, Verlauf, Profil. Einstellungen sind ein Hash-Link (`PlanNavigation.jsx:15`, `:25`).
- **Konfiguration:** `.dashboard/inventory.yml` ist vorhanden, es gibt keine Lücke bei den Einstiegen. Die Datei verweist für `training-apps` auf `docs/TRAINING-UNDER-PLAN.md` (ein Beleg dort ist `:3`).
- **Hosting:** Der Vercel-Build `node scripts/build-vercel.mjs` (`vercel.json:15`) bündelt Plan sowie `/6pack/`, `/skills/` und `/videos/` (`vercel.json:19-29`, `scripts/build-vercel.mjs:46-57`).
- **Kein PRODUCT.md unter `apps/*`.** Das Repo hat dort kein `apps/`-Verzeichnis.
- **Wichtig:** Die Dateien im Stammordner `src/views/Plan/*.jsx` sind nur Ein-Zeilen-Reexports (z. B. `src/views/Plan/StrongApp.jsx:1`). Die echte Logik liegt in `shell/`, `training/`, `plans/`, `coach/`, `history/`, `exercises/` und `profile/`. Das Struktur-Diagramm in `src/views/Plan/AUDIT.md` (Stand 2026-08-21) ist dadurch veraltet.
- **Gefundener Blocker (Stand dieses Checkouts):** Mehrere Importe der Einstiegsdatei zeigen auf Dateien, die im Checkout fehlen (Details im Abschnitt „Nicht erreichbare oder unklare Views“). Das Auflösen der Importe wurde per Dateiprüfung festgestellt, nicht per Build. Ob ein Build gelingt, ist hier nicht bestätigt.

## Funktionen nach View

| Bereich | Einstieg / Nutzeraufgabe | Stand | Was fehlt | Beleg |
|---|---|---|---|---|
| Training: Routinen-Liste | Tab „Training“ (Standard-Tab `useState("workout")`). Routinen und Workouts laden, Routine umbenennen, in Ordner einsortieren, löschen, Training starten. | benutzbar (Code); Build und Login nicht verifiziert | Importierte Shell-Dateien fehlen (siehe unten). Authentifizierte Abnahme fehlt laut PRODUCT.md. | `src/views/Plan/shell/StrongApp.jsx:28`, `:91-97`; `src/views/Plan/training/PlanView.jsx:32-37`; `src/views/Plan/training/WorkoutList.jsx:48`, `:107`, `:120-127` |
| Neue Routine anlegen | „Neu“ in der Routinen-Liste, danach Routine-Editor. Hierauf liegt laut PRODUCT.md der Owner-Fokus. | benutzbar (Code) | Ob die geforderte Neugestaltung (Supabase-Stil) umgesetzt ist, ist nicht belegt. | `src/views/Plan/training/WorkoutList.jsx:156`; `src/views/Plan/training/PlanView.jsx:40-46`; `src/views/Plan/components/CreateRoutine.jsx` |
| Routine-Editor | Übungen, Reihenfolge und Sätze einer Routine bearbeiten. | benutzbar (Code) | Kein eigener Beleg für Tests oder Abnahme. | `src/views/Plan/training/RoutineBuilder.jsx` (200 Zeilen); `src/views/Plan/training/PlanView.jsx:40-46` |
| Laufendes Workout | Sätze erfassen, Übungen und Sätze hinzufügen oder löschen, Workout abschließen oder löschen. Die Leiste „aktives Workout“ öffnet es wieder. Veraltete Zeiger werden bereinigt. | benutzbar (Code) | Abnahme mit echtem Login und echter Datenbank fehlt. | `src/views/Plan/training/WorkoutSession.jsx:39`, `:218-255`, `:333`; `src/views/Plan/shell/StrongApp.jsx:41-47`, `:55-60`, `:101-118` |
| Zugewiesene Pläne (Klientensicht) | Auf dem Training-Tab sieht man zugewiesene Pläne und kann daraus starten. Das Planformat steckt in PlanCard, PlanEditor und PlanDocument. | halb fertig bis benutzbar | Die Tiefe der Plan-Anzeige wurde nicht einzeln geprüft. `AssignedMacrocycles.jsx` ist ein Reexport. | `src/views/Plan/training/WorkoutList.jsx:182-183`; `src/views/Plan/plans/AssignedPlans.jsx:4`; `src/views/Plan/components/PlanCard.jsx:6` |
| Klientenpläne (Coach) | Nur für Coaches. Der Button „Klientenpläne“ im Training-Tab öffnet den Coach-Arbeitsbereich. | benutzbar, nur mit Coach-Rolle | Die Rolle wird per Token-Claim oder Firestore-Dokument `roles/{uid}` geprüft, im lokalen Modus ist jeder Coach. Eine UID ist fest im Code hinterlegt. | `src/views/Plan/shell/StrongApp.jsx:24`, `:78`, `:81`; `src/hooks/usePlanCoach.js:11-24`; `src/views/Plan/coach/CoachWorkspace.jsx:1-7` |
| Übungen | Tab „Übungen“. Katalog durchsuchen (Muskel-, Equipment-Filter) und Details öffnen. Mit Modus „catalog“ und eigener Verlaufssicht. | benutzbar (Code) | Importiert `components/ExercisePhotoStrip.jsx`, die Datei fehlt im Checkout (siehe unten). | `src/views/Plan/shell/StrongApp.jsx:98`; `src/views/Plan/exercises/ExercisesView.jsx:5-9`, `:18`, `:24` |
| Verlauf | Tab „Verlauf“. Abgeschlossene Workouts ansehen, Training wiederholen, zur Übung springen. | benutzbar (Code) | Nichts Konkretes gefunden. Ein Wiederholen bei aktivem Workout fragt nach einem Wechsel. | `src/views/Plan/shell/StrongApp.jsx:83-90`; `src/views/Plan/history/HistoryView.jsx` (162 Zeilen) |
| Profil | Tab „Profil“. Zeigt Statistik mit Diagrammen (recharts), Datenquelle ist die Plan-API. | halb fertig / unklar | Im Profil gibt es keinen Link zu den Einstellungen. Der Einstieg dorthin liegt nur in der Seitenleiste und der Kopfzeile. | `src/views/Plan/shell/StrongApp.jsx:82`; `src/views/Plan/profile/ProfileView.jsx:1-7` |
| Einstellungen | `#settings` aus Seitenleiste und Kopfzeile, `#setup` ebenfalls. | **Gerüst / defekt im Checkout** | `src/views/Settings/index.jsx` fehlt. Es gibt nur `AppearanceSection.jsx` und `NotificationsSection.jsx`. Beide werden von keiner Datei importiert. | `src/plan-main.jsx:5`, `:47`, `:55`; `src/views/Plan/shell/PlanNavigation.jsx:15`, `:25`; `src/views/Settings/AUDIT.md` |
| Erscheinungsbild / Navigation | Theme-Dialog und Tab-Leiste, umschaltbare Seitenleiste. | **defekt im Checkout** | `src/shell/PlanTabBar.jsx`, `src/shell/ThemeSheet.jsx` und `src/store/index.js` fehlen. Es gibt nur `src/store/settingsStore.js` und `src/shell/NavigationItems.js`. | `src/views/Plan/shell/StrongApp.jsx:17-19`, `:23`, `:119-120` |
| 6Pack, Core Skills, Video-Control | Eigene Pfade `/6pack/`, `/skills/`, `/videos/` im Vercel-Build. Der Plan-Tab verlinkt nicht dorthin. | benutzbar laut Konfiguration, hier nicht prüfbar | `training/6pack` ist ein leeres Verzeichnis (Submodul nicht ausgecheckt). Der Build holt es per `git submodule update --remote`. Die Inhalte der Apps sind nicht Teil dieser Inventur. | `vercel.json:15`, `:19-29`; `scripts/build-vercel.mjs:29-30`, `:46-57`; `docs/TRAINING-UNDER-PLAN.md:3` |
| Übungskatalog-Daten | Statischer Katalog (Yuhonas) und bestätigte Fitness-KB-Einträge, Muskelnamen auf Deutsch. | benutzbar (Daten) | `src/lib/yuhonas.pin.js` und das Build-Skript wurden nicht im Detail geprüft. | `scripts/build-exercise-bulk-data.mjs:52` (Konfig-Beleg); `src/views/Plan/lib/catalog.js`; `src/lib/kb/muscles.js` |
| Weitere Training-Bausteine | Wochenübersicht, „Heute dran“ vom Coach, Neuigkeiten, Push-Opt-in, Mikrozyklus-Fortschritt, Muskel-Explorer in Plan-Dokumenten. | halb fertig bis benutzbar (eingebunden) | Einzelne Funktionen wurden nur auf Einbindung geprüft, nicht auf Tiefe. | `src/views/Plan/training/WorkoutList.jsx:19-24`; `src/views/Plan/components/PlanCard.jsx:10`; `src/views/Plan/components/CatalogDetail.jsx:2` |

## Nicht erreichbare oder unklare Views

**Fehlende Dateien, die der Einstieg importiert (im Checkout nicht vorhanden):**
- `src/views/Settings/index.jsx` (`src/plan-main.jsx:5`)
- `src/shell/PlanTabBar.jsx` (`src/views/Plan/shell/StrongApp.jsx:17`)
- `src/shell/ThemeSheet.jsx` (`src/views/Plan/shell/StrongApp.jsx:18`)
- `src/store/index.js` (`src/views/Plan/shell/StrongApp.jsx:19`)
- `src/components/AuthGateModal.jsx` (`src/plan-main.jsx:6`)
- `src/components/common/ErrorBoundary.jsx` (`src/plan-main.jsx:7`)
- `src/contexts/SettingsContext.jsx` (`src/plan-main.jsx:11`)
- `src/components/ExercisePhotoStrip.jsx` (`src/views/Plan/exercises/ExercisesView.jsx:7`)

Das ist eine Dateiprüfung ohne Build. Wenn sie stimmt, startet die Plan-PWA in diesem Checkout nicht, obwohl die Navigation korrekt verdrahtet ist. Ob die Dateien nur lokal fehlen (z. B. Alias-Auflösung über `vite.config.js:44`, `:74-78`) oder im Repo fehlen, bleibt offen. Die Konfig stuft alles als „benutzbar“ ein, das ist hier nicht bestätigt.

**Verwaist oder nicht Teil des Plan-Einstiegs:**
- `src/views/Plan/index.jsx`, `AssignedMacrocycles.jsx`, `AssignedPlans.jsx`, `CoachWorkspace.jsx`, `ExercisesView.jsx`, `HistoryView.jsx`, `PlanDocument.jsx`, `PlanEditor.jsx`, `ProfileView.jsx`, `ProgramEditor.jsx`, `RoutineBuilder.jsx`, `StrongApp.jsx`, `TrainingPlans.jsx`, `WorkoutList.jsx`, `WorkoutSession.jsx` im Stammordner sind Reexport-Shims (z. B. `src/views/Plan/index.jsx:1`). In `src/` fand sich keine Datei, die sie importiert.
- `src/views/Plan/plans/ProgramEditor.jsx`: wird nur von seinem Reexport und von keiner aktiven Ansicht importiert. Das Programm-Bearbeiten ist darüber nicht erreichbar (`src/views/Plan/plans/ProgramEditor.jsx:2`).
- `src/views/Settings/AppearanceSection.jsx`, `NotificationsSection.jsx`: ohne `index.jsx` ohne Einbindung.
- `src/App.jsx`, `src/main.jsx` und die Views Session, Fokus, Inbox, Muscles, WeeklyReview, Coach gehören nicht zu den Navigationsquellen der Plan-PWA (`plan.html:29` lädt nur `plan-main.jsx`). Von ihnen importiert `src/App.jsx:3-13` zudem Views, die es nicht gibt (Anamnese, Logbuch, Exercises, Touren). Die Coach-Seite hat einen eigenen Einstieg (`src/coach-main.jsx:5`, `coach.html`). Ob sie live ist, wurde nicht geprüft. Laut PRODUCT.md gehört Coach nicht zu plan-dev.
- Die `AUDIT.md`-Dateien (Plan 2026-08-21, Settings u. a.) sind datierte Behauptungen. Die Settings-Audit nennt `TrainingSection`, `UpdateSection`, `AdvancedSection` und `LocalDevSection`. Diese Dateien existieren nicht. `src/views/DISCONNECTED.md` nennt Muscles und Inbox als bewusst getrennt.
- Unklar: `vercel.json:31-33` leitet auf `/index.html`. Der Plan-Einstieg ist aber `plan.html`. Ob der Build `plan.html` als `index.html` ausliefert, wurde nicht geprüft.

## Änderungen seit letzter Inventur

Entfällt: `./state/inventory.md` existiert nicht. Das ist die erste Inventur. Zusatzkontext `work/evidence.json`: Stand 2026-12-28, letzter Commit `24093225` (Muskel-Korrekturen für yuhonas-Rohdaten im Plan-Katalog). Das passt zum Katalog-Bereich, wurde hier aber nicht im Code gegengeprüft.
