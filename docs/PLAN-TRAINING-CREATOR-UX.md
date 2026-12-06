# Trainingsplan-Erstellung: UX-Plan

Status: Umsetzungsskizze vom 2026-12-06, fortgeschrieben mit den konkreten Trainingsbeispielen.

## Code-Befund

- Plan ist die gemeinsame Quelle für Trainingspläne und Programme. Coach bindet `ProgramEditor`, `TrainingPlans`, `PlanEditor` und den Routine-Editor aus seinem gepinnten `modules/plan` ein. `CoachRoutineEditor` ist nur ein Wrapper um Plans `RoutineBuilder`; aktuell gibt es dafür keine zweite gepflegte Editor-Implementierung.
- `PlanEditor` kann Planname, Beschreibung, Dauer, Trainingstage, Wochentage, Tagesreihenfolge und Übungsreihenfolge bearbeiten. Die Übungszeile kann Ziel-Sätze, Wiederholungen oder Dauer, Zielgewicht, Pause, Satztyp, RIR, Tempo, Progressionsstufe und Hinweis festlegen.
- Makrozyklen können Mikrozyklen als aufeinanderfolgende Phasen enthalten. Vorhandene Felder: Phasenname/-art, Wochenzahl, Volumen-Prozent, RIR-Verschiebung, Gewichtszuwachs pro Woche und Hinweis. Ohne Phasen bleibt das bisherige Wochenverhalten erhalten.
- Die Planansicht rendert `day.warmup` und `day.finisher` bereits als Textabschnitte. Der aktuelle PlanEditor stellt diese Tagesfelder aber nicht strukturiert bereit. `setType: warmup` markiert einen Satz an einer einzelnen Übung; es bildet keine globale Vorbereitung oder einen Primer-Abschnitt ab.
- Damit lassen sich 10 Minuten Crosstrainer, 20 Glute-Raises, Leg Extensions als Primer und danach Squats momentan höchstens über freie Notiz und die Übungsreihenfolge annähern. Dauer, Wiederholungen, Zweck und Trennung von Primer und Arbeitsvolumen sind dabei nicht durchgehend als Planvorgaben sichtbar.

## Konkrete Einheiten als Referenz

**Workout B (Vorgabe):**

1. Allgemeines Warm-up: 10 Minuten Crosstrainer.
2. Aktivierung: Glute-Raises, 20 Wiederholungen.
3. Primer: Leg Extensions, 20 Wiederholungen mit leichtem Gewicht.
4. Hauptübungen: Front Squats und Chin-Ups.

Für **Workout A** schlage ich analog vor: 10 Minuten Crosstrainer, danach 20 Hip Hinges ohne Zusatzlast und 15 Band Pull-Aparts zur Aktivierung, dann beim Deadlift 2–3 aufsteigende Ramp-up-Sätze als Primer und anschließend Deadlifts und Dips als Hauptübungen. Ramp-up-Lasten und Arbeitsvorgaben bleiben offen, bis du sie festlegst.

## Zielbild

Die Planerstellung beginnt mit dem Klienten und dem Planungsziel. Danach führt sie von der Makrostruktur über Wochenphasen zu konkreten Trainingstagen. Jede Stufe ist direkt editierbar, zeigt eine Vorschau und kann ohne erfundene Werte gespeichert werden.

1. **Rahmen:** Klient, Ziel, Zeitraum, verfügbare Trainingstage, Equipment und relevante Einschränkungen. Vorhandene Profil- oder Trainingswerte als belegte Ausgangslage zeigen; fehlende Werte bleiben offen.
2. **Makrozyklus:** Dauer und Phasen auf einer Wochenleiste anlegen, umbenennen, verschieben und verlängern. Volumen, Intensität/RIR und Progressionsregel pro Phase sichtbar machen. Gesamtwochen und Übergänge klar zusammenfassen.
3. **Mikrozyklus:** Wiederkehrende Wochenstruktur mit Trainingstagen und Erholung planen. Pro Phase dürfen Wochenstruktur und Vorgaben gleich bleiben oder gezielt abweichen; Änderungen an einer Phase dürfen andere Phasen nicht still ändern.
4. **Trainingstag:** Übungen in benannte, geordnete Abschnitte gliedern: allgemeines Warm-up, Aktivierung/Mobilität, Primer, Hauptübungen, Ergänzungsübungen und optional Finisher/Abschluss. Abschnitte können ein- und ausgeblendet sowie umsortiert werden.
5. **Vorgaben:** Felder passend zum Trackingtyp anbieten: Dauer/Distanz für Cardio, Wiederholungen oder Zeit für Körpergewicht, Sätze und Wiederholungsband für Kraft, bei Bedarf Last, RIR/RPE, Pause, Tempo und Hinweis. „Noch festzulegen“ ist ein gültiger Zustand.
6. **Prüfen und bereitstellen:** Wochenübersicht und Klientenvorschau zeigen Reihenfolge, Phasen, Vorgaben und offene Werte vor dem Speichern. Speichern bleibt Entwurf; Versionierung und Freigabe bleiben explizite Coach-Aktionen.

## Smart-Vorschlag in Coach

Ein Button im ausgewählten Klienten-Trainingsbereich soll einen bearbeitbaren Entwurf erzeugen. Grundlage sind nur die für den Plan nötigen, verfügbaren Klientendaten und abgeschlossenen Trainingseinheiten. Der Aufruf zeigt vorher die verwendeten Datenquellen. Klientenname und UID sind für die Generierung nicht erforderlich und werden nicht an den Modellanbieter übergeben. Fehlende oder widersprüchliche Daten bleiben als offene Fragen sichtbar.

Der Entwurf wird in den bestehenden Plan-Editor geladen. Die KI darf weder speichern noch veröffentlichen, zuweisen oder eine bestehende Planversion verändern. Der Coach prüft jede Übung und Dosierung. Die Generierung muss an die Plan-SOT und das bestehende Versionierungsmodell anschließen.

## Benchmark: Hevy Coach

Als Referenz übernehmen wir die klare Trennung zwischen Programm und Workout sowie die dichte Vorgaben pro Übung: Reihenfolge per Drag-and-drop, Übungsauswahl, Sätze, Satztypen, Wiederholungen/Last/RPE oder Dauer, Pausen und Notizen. Hevy Coach zeigt außerdem eine Zusammenfassung vor der Zuweisung und erlaubt Programmdauer bis 52 Wochen.

Für VitalOS kommt die explizite Periodisierung über Makro- und Mikrozyklen hinzu. Die Planerstellung soll deshalb Abschnitte innerhalb einer einzelnen Einheit nicht mit den Wochenphasen eines Zyklus vermischen.

Quellen: [Hevy Coach Workout Builder](https://hevycoach.com/features/workout-builder/), [Hevy Coach Programm-Erstellung](https://hevycoach.com/personal-trainer/), [Hevy Coach Help: Programme zuweisen](https://help.hevycoach.com/en/articles/8480529-getting-started-guide).

## Umgesetzte Erweiterung

- Übungen können einem Tagesabschnitt zugeordnet werden: allgemeines Warm-up, Aktivierung/Mobilität, Primer, Hauptübungen, Ergänzungsübungen oder Abschluss.
- Dauer, Wiederholungen, Sätze und Gewicht bleiben die bereits vorhandenen Übungsvorgaben. So lässt sich zum Beispiel Crosstrainer mit 600 Sekunden, Glute-Raises mit 20 Wiederholungen und Leg Extensions mit 20 Wiederholungen plus leichtem Gewicht anlegen.
- Klientenvorschau/Druckansicht gruppiert nach Abschnitt; die Klientenansicht ordnet und beschriftet die Abschnitte ebenfalls. Ältere Pläne ohne Abschnitt bleiben im Hauptteil sichtbar.
- Der Abschnitt wird direkt am einzelnen Übungsobjekt in `routines[].exercises[]` gespeichert. Makrozyklen, Mikrozyklen und Coach-Programm-Editor behalten damit eine gemeinsame Planquelle.
- Coach-Programme übernehmen Mikrozyklen jetzt beim Öffnen, Speichern, Veröffentlichen und Zuweisen in den Klienten-Makrozyklus. Vorher verlor der gemeinsame Editor die Phasen an den `programToPlan`/`planToProgram`-Grenzen.

## Noch offen

- Ramp-up-Sätze vor schweren Hauptübungen als eigene Laststufen abbilden, statt sie als separate Übung zu führen.
- Mikrozyklus-Vorschau pro Woche mit den resultierenden Übungsdosen lesbar machen.
- Praktische Darstellung im Coach-Clientpfad abnehmen und dessen Plan-Gitlink nach dem Plan-PR gezielt aktualisieren.
