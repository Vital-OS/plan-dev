# Trainingspläne erstellen · UX-Entwurf V2

**Entwurfsstand · 6. Dezember 2026.** Der Coach kennt oft schon die nächste Einheit, während Dauer, Wochentage und Arbeitsgewichte noch offen sind. Deshalb beginnt ein neuer Plan mit einer editierbaren Einheit. Eine zweite Einheit, ein Wochenrhythmus und eine längerfristige Progression lassen sich ergänzen, sobald der Coach sie braucht. Der umgekehrte Einstieg über einen bestehenden Makrozyklus führt in denselben Editor.

## So sieht eine fertige Einheit aus

Die folgende Tabelle ist zugleich die fachliche Abnahmevorlage. B folgt der Vorgabe des Coaches. Die Vorbereitung für A ist ein Vorschlag. Die Hauptübungen beider Tage stehen fest. Die neun Übungen der bereits absolvierten FITINN-Einheit gehören ins Trainingslog und werden hier nicht automatisch als Ergänzungsübungen eingeplant.

| Abschnitt in Ausführungsreihenfolge | Workout A · Deadlift und Dips | Workout B · Front Squat und Chin-Up |
| --- | --- | --- |
| Globales Warm-up | 6 Min. lockeres Rudern | 10 Min. Crosstrainer |
| Lokales Warm-up | 8 Hip Hinges ohne Zusatzlast, danach 6 kontrollierte Schulterblattbewegungen im Stütz | 20 Glute-Raises |
| Primer | Deadlift, 2 aufsteigende Vorbereitungssätze. Last und Wiederholungen offen. | Leg Extensions, 20 Wdh., leicht |
| Hauptübungen | Deadlift → Dips | Front Squat → Chin-Up |

Bei B gehört der Primer zum Front Squat, obwohl er eine andere Übung ist. Bei A kommt der Deadlift zweimal vor. Beide Zeilen verweisen auf dieselbe Katalogübung und haben eigene Vorgaben. Die Klientenansicht zeigt die zwei Vorbereitungssätze vor den Arbeitssätzen. Beim Front Squat bleiben Satzanzahl, Last und Wiederholungen offen, bis der Coach sie festlegt.

## Eine Einheit schreiben

Der Desktop zeigt links die Einheiten des Plans, in der Mitte die ausgewählte Einheit und rechts bei Bedarf die Übungssuche. Im Kopf stehen Planname, Entwurfsstatus und **Klientenansicht**. Auf dem Handy öffnet die Suche als eigene Ansicht und führt nach der Auswahl zur bearbeiteten Stelle zurück.

1. **Einheit anlegen.** Der Coach nennt sie „B“ und fügt Front Squat und Chin-Up im Hauptteil hinzu. Eine neue Einheit braucht weder Startdatum noch Wochentag. Die Reihenfolge A/B funktioniert auch bei wechselnden Trainingstagen.
2. **Vorbereitung einfügen.** Über „Abschnitt hinzufügen“ wählt er globales Warm-up, lokales Warm-up oder Primer. Der Cursor landet in der Übungssuche dieses Abschnitts. Beim Primer kann er unter „Bereitet vor“ direkt den Front Squat auswählen. Ergänzung und Abschluss erscheinen erst, wenn sie gebraucht werden.
3. **Vorgaben in der Zeile setzen.** Beim Crosstrainer trägt er „10“ und „Min.“ ein. Bei Glute-Raises reicht „20 Wdh.“. Bei Leg Extensions wählt er zusätzlich „leicht“. Leere Satz- oder Gewichtsfelder bleiben leer. Weitere Einstellungen öffnen sich nur für die gewählte Zeile.
4. **Reihenfolge prüfen.** Jede Zeile lässt sich verschieben, auch per Tastatur oder über „Nach oben / unten“. Eine am Hauptlift befestigte Vorbereitung folgt beim Verschieben dem Lift. Beim Entfernen fragt der Editor, ob die Vorbereitung eigenständig erhalten bleiben soll.
5. **Aus Klientensicht lesen.** Die Vorschau zeigt dieselbe Reihenfolge und dieselben Einheiten wie die spätere Trainingsansicht. Ein Dauerziel erscheint als „10 Min.“, eine qualitative Last als „leicht“. Der Coach kann aus der Vorschau direkt zur betreffenden Zeile springen.

### Was sich festlegen lässt

| Ebene | Direkt sichtbar | Bei Bedarf |
| --- | --- | --- |
| Plan | Name, Einheiten, Reihenfolge | Ziel, Startdatum, Zeitraum, Wochenstruktur |
| Einheit | Name, Abschnitte, Übungen | Wochentag, Hinweis, Kopie als Ausgangspunkt für einen weiteren Tag |
| Übung | Katalogübung, Wiederholungen oder Dauer passend zur Bewegung | Distanz, Pausenzeit, Tempo, Ausführungshinweis, Zielübung des Primers |
| Satz | Anzahl, Einzelwert oder Wiederholungsbereich | Abweichende Vorgaben je Satz, Last in kg oder qualitative Last, RIR oder RPE, Satztyp |
| Woche / Phase | Gültigkeitsbereich, betroffene Einheiten | Volumen, Intensitätsänderung, Lastprogression, einzelne Abweichungen |

Equipment dient der Übungssuche. Wer „Kettlebell vorhanden“ auswählt, findet **Goblet Squat** über die Equipment-Metadaten. Der Übungstitel bleibt „Goblet Squat“. Ein Equipment-Wechsel markiert bereits eingeplante, nun unpassende Übungen zur Prüfung. Er ersetzt keine Bewegung automatisch. Bei mehrdeutiger Suche entscheidet der Coach, welcher Katalogeintrag gemeint ist.

## Von A/B zum Makrozyklus

Unter **Wochen planen** sieht der Coach A und B zunächst als geordnete Folge. Er kann sie auf Wochentage legen und als Mikrozyklus wiederholen. Der Makrozyklus umfasst den gesamten Zeitraum. Eine mehrwöchige Phase gruppiert Wochen mit denselben Regeln. Im bestehenden Datenmodell bezeichnet `microcycles` solche Phasen. Die UI zeigt sie als „Phase“ und die konkrete wiederkehrende Woche als „Wochenrhythmus“.

**Beispiel für die Bedienung:** Der Coach legt vier Wochen an, wählt Woche 4 und reduziert dort die Arbeitssätze. Vor dem Übernehmen zeigt der Editor für jede betroffene Hauptübung den bisherigen und den neuen Wert. Das globale Warm-up von B bleibt bei 10 Minuten und der Primer bei 20 Wiederholungen. Fehlt beim Front Squat die ursprüngliche Satzanzahl, erscheint „Satzanzahl offen“. Die App kann dafür keine Reduktion ausrechnen.

Bei einer Änderung in der Wochenansicht wählt der Coach „Nur diese Woche“ oder „Wochenvorlage ändern“. In der Vorschau steht an jedem abweichenden Wert seine Herkunft, etwa „Woche 4“ oder „aus Aufbauphase“. Eine einzelne Ausnahme lässt sich auf die Vorlage zurücksetzen. Eine veröffentlichte Version bleibt für bereits geloggte Einheiten nachvollziehbar.

## Entwurf, Freigabe und KI

**Speichern** hält den aktuellen Entwurf fest, auch mit offenen Vorgaben. **Zuweisen** in Coach zeigt Empfänger, Planversion und die erste sichtbare Einheit. Ein fehlender Katalogbezug führt direkt zur betroffenen Zeile. Offene Dosierungen werden zusammengefasst und können bewusst offen bleiben. Bei einem Speicherfehler bleibt der Entwurf geöffnet und zeigt den letzten erfolgreichen Speicherstand.

**Smart-Vorschlag** startet im ausgewählten Klientenprofil. Der Vorschlag verwendet verfügbare Trainingsziele, Equipment und relevante Trainingshistorie. Die Vorschau unterscheidet feste Coach-Vorgaben von ergänzten Vorschlägen. Beispielsweise bleiben die Hauptübungen von A/B und die gesamte Vorbereitung von B erhalten. Der Coach kann nur das Warm-up von A übernehmen. Die Übernahme bearbeitet denselben Entwurf wie eine manuelle Eingabe. Über die Zuweisung entscheidet der Coach anschließend separat.

## Umsetzung und praktische Abnahme

| Lieferung | Anschluss im bestehenden Code | Nachweis aus Sicht des Coaches |
| --- | --- | --- |
| 1 · Tageseditor und Vorschau | PlanEditor, ExerciseRow, workoutSections, PlanDocument, TodayPlan | B anlegen, speichern und erneut öffnen. Vorschau, Druck und Trainingsansicht zeigen 10 Min., 20 Wdh., 20 Wdh. leicht und anschließend beide Hauptübungen. |
| 2 · Einzelne Übungsvorkommen und Primer | Pro Vorkommen eine stabile Zeilen-ID zusätzlich zur Katalog-ID. Primer verweist auf die Zielzeile. ProgramEditor und Programmkonvertierung erhalten diese Beziehungen. | A duplizieren und nur die zweite Ramp-up-Stufe ändern. Original und Arbeitsvorgaben bleiben erhalten. Die Volumenübersicht trennt Vorbereitung und Arbeitssätze. |
| 3 · Wochenrhythmus und Phasen | Vorhandene Phasenregeln in microcycles.js verwenden. Wochenausnahmen nach Woche und Zeilen-ID speichern. Vorschau und Auslieferung nutzen dieselbe Berechnung. | Woche 4 verändern und zu Woche 1 zurückgehen. Der Unterschied ist sichtbar und betrifft nur die gewählten Arbeitssätze. Alte Pläne ohne Abschnitte öffnen weiterhin im Hauptteil. |
| 4 · Coach-Einstieg und Zuweisung | Coach verwendet die gepinnte Plan-Oberfläche. Fitness konsumiert den zugewiesenen Stand und speichert ausgeführte Sätze separat. | Im Coach-Profil einen Vorschlag erzeugen, einen Abschnitt übernehmen, neu öffnen und die gewählte Version zuweisen. Erst nach der Zuweisung erscheint sie beim Klienten. |

**Stand der Vorlage.** Der lokale Plan-Code enthält Abschnittsgruppierung und mehrwöchige Phasenregeln. Die Gruppierung sortiert aktuell nach festen Abschnittstypen. Eine konkrete Verknüpfung eines Primers mit einem Lift ist eine Erweiterung. Die vier Nachweise oben sind Abnahmekriterien für die Umsetzung. Sie dokumentieren keine bereits erfolgte praktische Abnahme.

**Benchmark.** Bei Hevy Coach sind Katalogsuche, Satzvorgaben und Zusammenfassung im Workout Builder eng verbunden. Für diese V2 übernehmen wir den kurzen Weg von der Übungsauswahl zur Dosierung. Die für A/B entscheidende Ergänzung ist die sichtbare Beziehung zwischen Vorbereitung und Hauptübung, die auch in der Wochenplanung erhalten bleibt. [Hevy Coach Workout Builder](https://hevycoach.com/features/workout-builder/)
