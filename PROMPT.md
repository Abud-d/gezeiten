# Prompt: „Gezeiten“ – ein privater, herzlicher Zyklus-Tracker mit Partner-Modus (Version 2)

## 1. Ziel

Eine installierbare Web-App (PWA) auf Deutsch, mit der eine Person ihren Zyklus dokumentiert, versteht und ihren
Partner einbezieht. Genre-Vorbild: Zyklus-Apps wie Flow – aber mit eigenem Namen, eigenem Design und einem klaren
Versprechen: **Alle Daten bleiben auf dem Gerät. Kein Server, kein Konto, kein Tracking, kein Verkauf an Dritte.**

Die App soll **einladend, warm und übersichtlich** wirken – kein Minimalismus, keine kühle Technik-Optik.
Sie begrüßt mit Namen, arbeitet mit Emojis, Farben und klaren Karten und erklärt alles in einfachen Worten.

## 2. Datenschutz

1. Speicherung nur lokal (localStorage); Content-Security-Policy blockiert jede Verbindung zu fremden Servern.
2. Keine externen Schriften oder Skripte – auch die Schrift (Nunito) liegt in der App.
3. Optionale PIN mit echter Verschlüsselung (AES-GCM 256, PBKDF2-SHA-256 mit 250 000 Iterationen).
4. Backup als Datei (verschlüsselt, wenn PIN aktiv), Wiederherstellen, alles löschen.
5. Offline-fähig per Service Worker.

## 3. Bereiche

### Einrichtung (5 kurze Schritte)
Willkommen mit Vorteilen → Name → letzte Periode (Schnellwahl „Heute/Gestern/Vor einer Woche“ oder Datum) →
Zyklus- und Periodenlänge mit +/–-Knöpfen → Partner (optional, Name + Nummer) → „Alles bereit“.
Alternativ: mit Beispieldaten ausprobieren.

### Heute
- Begrüßung nach Tageszeit („Guten Abend, Lena 🌒“).
- Zyklus-Karte: Ring in Phasenfarben mit Tag X, Phase, freundliche Überschrift („Deine Energie kommt zurück“),
  Tage bis zur Periode, fruchtbare Tage.
- Wochenleiste (3 Tage zurück, 3 voraus).
- „Wie fühlst du dich heute?“ mit 5 Emojis – ein Tipp öffnet den vollständigen Eintrag.
- Perioden-Knopf: „Heute begonnen“ (merkt die erwarteten Tage vor) bzw. „Ist vorbei“.
- „Heute typisch“: Energie, Stimmung, Körper – aus Studien oder (ab 5 Einträgen) aus dem eigenen Muster.
- Tipp des Tages, Vorschau der Partner-Nachricht, Ausblick bis zur nächsten Periode, Gesundheitshinweise.

### Eintrag
Periode + Blutungsstärke, Stimmung (Emojis), Energie (Batterie), Schmerz 0–10 mit Worten, Schlaf, Gefühle,
Körper-Symptome, private Notiz.

### Kalender
Monatsansicht mit Periode, Prognose, fruchtbaren Tagen, Eisprung und Stimmungs-Emoji pro Tag. Darunter
Detailkarte des gewählten Tages mit „Eintrag bearbeiten“ und „Periodentag“.

### Einblicke
- **Meine Muster:** Kennzahlen, Zykluslängen-Diagramm mit Normalbereich, Linien-Diagramm „Stimmung & Energie im
  Zyklus“ mit Phasenbändern und Tooltip, Auswertung je Phase, Gesundheitshinweise, Arztbericht zum Drucken.
- **Wissen:** Faktenkarten, aufklappbare Phasen mit Tipps, Forschungsstand, FAQ – jede Aussage mit Quelle.

### Partner
- Nachricht als Chat-Vorschau; ein heutiger Eintrag hat Vorrang vor der Prognose.
- Tonfall: liebevoll 💛 / sachlich 📋 / locker 😄 („Lenas Tageswetter ☀️“).
- Detailstufen: Wenig / Normal / Viel. Notizen und „Lust“ werden nie geteilt.
- **Jetzt senden:** WhatsApp und SMS/iMessage öffnen sich mit fertigem Text (und dem Partner als Empfänger, wenn
  seine Nummer hinterlegt ist), dazu Teilen und Kopieren.
- **Jeden Tag automatisch – ohne Server:** Die App erzeugt einen Nachrichtenplan (JSON, 35 Tage). Die
  Automatik des Handys (iPhone: Kurzbefehle, Android: Automate) verschickt daraus täglich die passende Nachricht.
  Schritt-für-Schritt-Anleitung in der App; Hinweis, wenn der Plan abgelaufen oder durch eine neue Periode veraltet ist.

### Einstellungen
Name, Partner (Name, Nummer), Zykluswerte inkl. Lutealphase, Hell/Dunkel/Wie Gerät, PIN, tägliche Erinnerung als
Kalendertermin (.ics, neutraler Titel), Backup, Löschen.

## 4. Wissenschaftliche Grundlage (im Dezember 2026 geprüft)

| Aussage | Quelle |
|---|---|
| Zyklus im Mittel 29,3 Tage, nur 13 % genau 28 Tage; Lutealphase im Mittel 12,4 Tage | Bull et al. 2019, *npj Digital Medicine* |
| Normal: 24–38 Tage, Schwankung ≤ 7–9 Tage, Blutung ≤ 8 Tage | Munro et al. 2018, FIGO |
| Follikelphase schwankt stärker als Lutealphase | Fehring et al. 2006 |
| Fruchtbares Fenster: 6 Tage, endet am Eisprungtag | Wilcox et al. 1995, *NEJM* |
| Kalender-Apps treffen den Eisprungtag oft nicht | Johnson et al. 2018 |
| Regelschmerz durch Prostaglandine | Iacovides et al. 2015; ACOG 2018 |
| Wärme lindert Regelschmerz | Jo & Lee 2018 (Meta-Analyse) |
| Bewegung kann Regelschmerz lindern (Evidenz niedrig) | Armour et al. 2019, Cochrane |
| Im Mittel Stimmungstief vor der Periode | Pierson et al. 2021, *Nature Human Behaviour* |
| … aber bei vielen kein messbarer Zusammenhang | Romans et al. 2012 |
| 13–18 % beeinträchtigende prämenstruelle Beschwerden | Halbreich et al. 2003 |
| PMDS: ca. 3,2 % (bestätigte Diagnose) | Reilly et al. 2024 |
| Mehr Lust im fruchtbaren Fenster, weniger in der Lutealphase | Roney & Simmons 2013 |
| ~170 kcal/Tag mehr Energieaufnahme in der Lutealphase | Tucker et al. 2024 |
| Unruhigerer Schlaf in der späten Lutealphase | Shechter & Boivin 2010 |
| Partner-Einbindung verbessert Bewältigung und Beziehung | Ussher & Perz 2017, *PLoS ONE* |

## 5. Gefundene und behobene Fehler aus Version 1

1. **Lutealphase 14 → 13 Tage.** Studien zeigen im Mittel 12,4 Tage; die Eisprung-Schätzung liegt jetzt näher an der Realität.
2. **PMDS „3–8 %“ → „rund 3 %“.** Die neueste Meta-Analyse (Reilly 2024) korrigiert ältere Schätzungen.
3. **„Haut oft klarer“ entfernt** – dafür gab es keinen belastbaren Beleg.
4. **„Energie am höchsten beim Eisprung“** abgeschwächt zu „viele berichten“ – die Datenlage ist dünn.
5. **Stimmung:** Jetzt beide Seiten belegt (Pierson 2021 Durchschnitt vs. Romans 2012 Einzelfall).
6. **„Überfällig“** wird dem Partner nur noch in der ausführlichen Stufe mitgeteilt (sensibel).
7. Perioden-Start merkt jetzt die erwarteten Folgetage vor; vorher musste jeder Tag einzeln eingetragen werden.
8. Lange keine Periode eingetragen → freundlicher Hinweis statt unsinniger Prognose.
9. Signal-Hinweis entfernt; Versand per WhatsApp/SMS/iMessage und Automatik ergänzt.

## 6. Design

- Schrift: **Nunito** (rund, freundlich, sehr gut lesbar), lokal eingebunden.
- Farben: Lavendel-Grund `#F6F1FA`, weiße Karten, Aubergine `#3B2652` für Text und Hauptknöpfe.
  Phasenfarben mit Bedeutung, geprüft auf Farbsehschwäche: Periode `#B0234A`, Follikel `#13A38B`,
  Eisprung `#B07A00`, Luteal `#3F6FD8`, vor der Periode `#8E3FA8`. Dunkelmodus mit eigenen, geprüften Tönen.
- Handy: Navigation unten mit großem „+“ zum Eintragen. Desktop: Seitenleiste und zwei Spalten.
- Emojis als freundliche Orientierung, Wellen-Motiv („Gezeiten“) in der Zyklus-Karte.

## 7. Grenzen

- Kein Medizinprodukt und keine Verhütungsmethode.
- Automatischer Versand braucht die Automatik des Handys; iOS kann je nach Version einmalig nachfragen,
  WhatsApp lässt sich nicht voll automatisch bedienen (SMS/iMessage schon).
