# Skills Classic: Übernahme des Redesigns

Stand: 2026-12-03. Aufgabe: [Plan #63](https://github.com/Vital-OS/plan-dev/issues/63), vormals Skills #23 / 6Pack #67. Herkunft: [Skills PR #32](https://github.com/Vital-OS/skills-dev/pull/32), Commit `e003800f0e463e12cc1731e600957a2508247a0c`.

## Umsetzung

Die Classic-Oberfläche wird unter `training/6pack/skills/` gepflegt. Liste, Detail, Runner und Abschluss verwenden die ruhige Grün-/Neutralpalette; Stufe und EXP sind direkt sichtbar. Lange Stufennamen und Aktionen umbrechen auf schmalen Geräten. Leere Listen, fehlende Sessions, Laden und unterbrochene Workouts haben eigene Zustände. Der Designwechsel bleibt im bestehenden Setup; Designs A/B/C und der Embed-Vertrag bleiben erhalten.

Aus PR #32 wurden die Änderungen an SkillsCard und CSS übernommen, mit der neueren Video-Vorbereitung zusammengeführt und nachgeprüft. Nicht übernommen: Manifest-/Titeländerungen und historische App-Dokumentation des eigenständigen Skills-Repos.

EXP-Anzeigen unterscheiden aktuelle, bereits freigeschaltete und gemeisterte Stufen. Die letzte Stufe kündigt Meisterschaft an. 99,6 % wird nicht auf 100 % aufgerundet. Bewertungslogik, Speicher und Katalog wurden nicht geändert.

## Nachweise

- Skills-Testlauf: 48 Node-Tests sowie Video-, Classic-EXP-, Design-A/B/C- und Runner-Integration grün. Ergänzte Anzeige-Regressionsprüfungen decken Frontier/Replay/Mastery und die Schwelle ab.
- Skills-Produktionsbuild über `node scripts/build-core-app.mjs skills` erfolgreich. Direkter pnpm-Aufruf am Rechner scheitert an dessen schreibgeschützter Store-Sperre; vorhandene Abhängigkeiten wurden unverändert verwendet.
- Vorher/Nachher: Liste, Detail, Runner und Teilabschluss auf 390×844 und 1280×844, jeweils hell/dunkel. 32 Aufnahmen, kein horizontaler Überlauf, keine JavaScript-Ausnahmen. Nach Sichtprüfung Video-Aktionen gesperrter Stufen lesbar gemacht; finale Nachher-Aufnahmen erneuert.
- Reales SkillsEmbed auf 320×844: Host-Light-Theme geerbt, Dokument-Theme und Host-Hash unverändert, Öffnen per Enter und Rücknavigation funktionieren.
- Mechanischer Designcheck: nur Hinweis auf die bestehende Inter-Fließtextschrift; diese bleibt zur Wahrung der gemeinsamen Typografie.
- Breiter `test:core-apps`-Lauf endet in unverändertem `training/6pack/scripts/test-exercise-details.mjs:61`: erwartet „Workout“, tatsächliche Back-Beschriftung „Day“. Dieser Test und die zugehörige 6Pack-Quelle gehören nicht zum Redesign-Diff.

## Offene Abnahme und Veröffentlichung

Optische Owner-Abnahme vor Merge ist im ursprünglichen Issue vorgeschrieben. Es wurde nicht deployed, kein Coach-/Fitness-/Shell-Pointer verändert. Der bestehende Arbeitsbranch `codex/training-under-plan` besitzt bereits PR #59; der Redesign-Commit wird zunächst lokal separat gehalten, damit er nicht ungeprüft diesen Cutover erweitert. Nach Review bewusst in den Plan-Releaseweg übernehmen. Skills PR #32 erst nach gesicherter veröffentlichter Übernahme schließen; das Ursprungsticket ist bereits nativ nach Plan übertragen.

Lokale Vergleichsaufnahmen und Galerie: `/tmp/skills-redesign-artifacts/`. Die Galerie wird als Session-Artefakt angehängt; sie enthält ausschließlich den isolierten Testaccount und keine Klientendaten. Angemeldete Cloud-/Geräteabnahme ist nicht Teil dieses UI-Nachweises.
