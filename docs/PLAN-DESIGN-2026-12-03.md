# Plan: Arbeitsoberfläche und Routine-Erstellung

Stand: 2026-12-03. Owner-Auftrag: Supabase-artiges Design durchziehen, besonders Training; Serif-/typewriterartige Schrift des Skills-Redesigns entfernen; Routine-Erstellung verbessern. Designregeln in `DESIGN.md`, Produktgrenzen in `PRODUCT.md`.

## Umsetzung

- Plan-eigene feste Seitenleiste und Kopfleiste, identische Bereichsreihenfolge auf Desktop und Mobilgerät. Bestehende mobile Navigation mit Gesten bleibt erhalten. Coach-Zugang in der Kopfleiste.
- Neutrale dunkle/helle Flächen, dünne Trennlinien, kleine Radien, Sans-Serif durchgehend. Akzentgrün für primäre Aktionen und Fokus. Variablen und Produktstile gelten auch in Plänen, Editor, Übungen, Verlauf, Profil und Setup. Keine Änderungen an der Schwester-App Fitness.
- Training: breiter Arbeitsbereich, klar getrennte Routinen/Pläne, Suche nach Name oder Ordner, kompakte Routinenzeilen mit Vorschau, Bearbeiten und Starten. Suchleerzustand und Rücksetzen vorhanden.
- Neue Routine: Name und optionaler Ordner werden zuerst erfasst. Abbrechen vor dem Weiter-Schritt schreibt nichts. Der Übungseditor bietet für die gerade neu erstellte Routine „Erstellung verwerfen“; der Zurück-Weg aus dem leeren neuen Editor fragt ebenfalls nach dem Verwerfen. Löschen nur nach Bestätigung und nur für die dort explizit neu angelegte Routine. Fehler halten den Editor offen. Explizites Speichern darf eine noch leere Routine behalten; es gibt kein automatisches Löschen beim Schließen des Browsers.
- Routine-Entwürfe werden mit der tatsächlichen Routine-ID geladen und geleert; Schreiben war bereits nach ID getrennt. Damit wird kein `undefined`-Entwurf beim nächsten Editor geladen oder statt des eigenen Entwurfs geleert.
- Plan-Produktansichten verwenden Sans-Serif. Die parallel separat committed Skills-Typografie (`8d058bef`, JetBrains Mono) wird in diesem Commit nicht überschrieben; sie ist von den Plan-Screenshots getrennt. Progressions- und Speicherverträge unverändert.

## Verifikation

- Gezielter ESLint-Lauf auf den geänderten JSX-/Navigationsdateien und `git diff --check` grün.
- 44 Plan-/Generator-/Versions-/Klientenvertrag-Tests sowie 10 Draft-/Fortschritt-Tests grün.
- Plan-Produktionsbuild und Skills-Produktionsbuild grün. Bestehende Größenwarnung für große Bundles bleibt.
- Wiederholbarer Browser-Regressionslauf: `PLAN_TEST_BROWSER=/usr/bin/chromium PLAN_TEST_SCRIPT=scripts/tests/plan-training-browser.mjs bash scripts/tests/run-plan-browser.sh`. Der Backend-Fixture verwendet die verschobene Coach-Quelle mit eigenem temporärem Runtime-Verzeichnis. Ein Marker-Endpunkt verhindert Testschreibzugriffe außerhalb dieser isolierten Fixture.
- Browser prüft Suche/Rücksetzen, leeren Namen, Abbrechen ohne Datensatz, Fehler beim Anlegen mit Formularerhalt, Retry, Doppelklick ohne Doppelanlage, Editor-Übergabe, explizites Verwerfen, Zurück aus leerem neuen Editor, Routine-Vorschau, Plan-Tab, eingeklappte Navigation und Übungen/Verlauf/Profil. Keine JavaScript-Ausnahmen.
- 15 Aufnahmen: Training bei 320/390/1440 px, hell/dunkel; zusätzliche Aufnahmen von Erstellung, Fehler, Editor, Plänen, Vorschau, eingeklappter Navigation und Nachbaransichten. Horizontale Überläufe geprüft. Mechanischer Designcheck ohne Befund. Alle Daten synthetisch.

## Lokaler Klienten-QA-Agent

Auf expliziten Owner-Wunsch Codex CLI mit `-m gpt-6-luna` in einem sichtbaren Kitty-Tab gestartet. Der Hauptagent hat die Modellanzeige im TUI und die tatsächliche Lese-Arbeit geprüft. Der Agent änderte keine Produktdateien und legte keine GitHub-Issues/Kommentare an. Sein Bericht ist eine Code-/Vertragsprüfung, keine Browserabnahme.

- Bericht: `/tmp/plan-client-qa/REPORT.md` (als Session-Artefakt angehängt).
- Befund Routine-Abbruch: im obigen UI-Fluss berücksichtigt und praktisch geprüft.
- Bedingter Befund offene Coach-Übungszuordnung: Dosierungs-Fallback und Anleitung ohne Katalog-ID anhand isolierter Daten fachlich nachprüfen. Kein Beleg für aktuell betroffene echte Klientenpläne; keine automatische Änderung an der Coach-Logik.

## Veröffentlichung

Scoped lokaler Commit im vorhandenen Checkout; keine Veröffentlichung oder automatische Erweiterung des bestehenden Cutover-PR #59. Die unbeteiligte lokale `.gitignore`-Änderung und die fremden Trainings-/Skills-Commits `b534a3eb` und `8d058bef` bleiben erhalten. Vor einem Release ist die visuelle Owner-Abnahme des neuen Stands offen; Produkt- und Shell-Pointer wurden nicht angehoben.

Vorschauen und Prüfprotokoll: `/tmp/plan-design-artifacts/`; die Galerie wird als Session-Artefakt angehängt.
