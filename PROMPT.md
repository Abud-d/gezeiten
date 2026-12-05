# Prompt: „Gezeiten“ – ein privater Zyklus-Tracker mit Partner-Modus

## 1. Ziel

Baue eine eigenständige, installierbare Web-App (PWA) auf Deutsch, mit der eine Person ihren
Menstruationszyklus dokumentiert, versteht und – wenn sie will – ihren Partner einbezieht.
Vorbild ist das Genre der Zyklus-Apps (z. B. Flow), aber mit eigenem Namen, eigenem Design und
einem klaren Unterschied: **Alle Daten bleiben auf dem Gerät. Kein Server, kein Konto, kein
Tracking, kein Verkauf an Dritte.**

## 2. Datenschutz (nicht verhandelbar)

1. Speicherung ausschließlich lokal im Browser (localStorage), keine Netzwerkanfragen.
2. Technisch erzwungen über eine Content-Security-Policy (`connect-src 'self'`), keine
   externen Schriften, CDNs, Analytics oder Werbung.
3. Optionale **PIN-Sperre mit echter Verschlüsselung**: AES-GCM 256, Schlüssel per PBKDF2
   (SHA-256, 250 000 Iterationen) aus der PIN abgeleitet. Ohne PIN sind die Daten unlesbar.
4. Export/Import als Datei (verschlüsselt, wenn eine PIN gesetzt ist) – für Backups und
   Gerätewechsel. „Alle Daten löschen“ mit Bestätigung.
5. Offline-fähig per Service Worker.

## 3. Funktionen

### 3.1 Einrichtung
Name, Name des Partners, letzter Periodenbeginn, übliche Zykluslänge (Standard 28) und
Periodendauer (Standard 5). Alles später änderbar.

### 3.2 Heute
- **Gezeitenring**: ein großer Kreis, der den ganzen Zyklus in Phasenfarben zeigt, mit
  Markierung für heute. In der Mitte: Zyklustag, Phase, Tage bis zur nächsten Periode.
- **Tägliche Abfrage** „Wie geht es dir heute?“: Stimmung (1–5), Energie (1–5), Schmerz (0–10),
  Blutung (keine/Schmierblutung/leicht/mittel/stark), Gefühle (gereizt, angespannt, traurig,
  sensibel, …), Symptome (Krämpfe, Kopfschmerzen, Brustspannen, Blähungen, Heißhunger, …),
  Notiz. Erscheint als Hinweis, solange heute noch nichts eingetragen ist.
- **Was ist heute typisch** (aus Studien) und – sobald genug Daten da sind – **dein
  persönliches Muster** für diese Phase.
- **Ausblick bis Zyklusende**: Zeitleiste der kommenden Tage mit Phase und erwarteter
  Tendenz (Energie, Stimmung, Schmerz).
- Schnellaktion „Periode hat heute begonnen“ / „Periode ist vorbei“.

### 3.3 Kalender
Monatsansicht mit: eingetragenen Periodentagen, vorhergesagten Periodentagen, fruchtbarem
Fenster, geschätztem Eisprung und Punkten für Tage mit Eintrag. Tippen auf einen Tag öffnet
den Eintrag für diesen Tag (auch rückwirkend), inklusive „Periodentag ja/nein“.

### 3.4 Wissen
Fünf Phasen (Menstruation, Follikelphase, Eisprung, Lutealphase, prämenstruelle Tage) mit
Hormonen, typischen Tendenzen, Selbstfürsorge-Tipps und Quellenangaben. Dazu ein ehrlicher
Abschnitt „Was die Forschung wirklich sagt“: Stimmung schwankt individuell stark, deshalb lernt
die App vor allem aus den eigenen Einträgen.

### 3.5 Partner-Nachricht
Die App formuliert täglich eine Nachricht für den Partner, z. B.:
- „Heute ist Lena an Tag 1 ihrer Periode – die Schmerzen sind jetzt oft am stärksten. Sei
  geduldig, bring Wärme und nimm ihr etwas ab.“
- „Lena ist in der Phase rund um den Eisprung. Viele haben jetzt besonders viel Energie –
  ein guter Tag für etwas Gemeinsames.“

Regeln:
- Ein heutiger Eintrag hat Vorrang vor der Prognose (echte Schmerzen/Stimmung statt Statistik).
- Drei Detailstufen: **Minimal** (nur Stimmung + Wunsch), **Standard** (+ Phase),
  **Ausführlich** (+ Schmerzstärke, Symptome).
- Versand per Teilen-Menü des Handys → Empfehlung **Signal** (Ende-zu-Ende-verschlüsselt,
  quelloffen, keine Metadaten-Werbung). Fallback: Text kopieren.
- Die Nachricht wird nie automatisch verschickt – die Person entscheidet jeden Tag selbst.
- Optionaler eigener Zusatz („Ich freue mich auf heute Abend“).

### 3.6 Muster & Arztbericht
- Statistik: durchschnittliche Zykluslänge, Spannweite, Periodendauer, Verlauf als
  Balkendiagramm, häufigste Symptome je Phase, Stimmung/Energie/Schmerz je Phase.
- Sanfte Gesundheitshinweise nach FIGO-Kriterien (Zyklus < 24 oder > 38 Tage, Schwankung
  > 9 Tage, Blutung > 8 Tage, durchgehend starke Schmerzen, deutlich schlechtere Stimmung in
  den Tagen vor der Periode über mehrere Zyklen → „Sprich mit deiner Frauenärztin“).
- **Arztbericht** zum Drucken/PDF: Zyklusverlauf und Symptomtagebuch – genau das, was
  Ärztinnen für die Diagnose von PMS/PMDS (prospektive Aufzeichnung über ≥ 2 Zyklen) brauchen.

### 3.7 Erinnerung ohne Server
Eine `.ics`-Datei mit täglicher Erinnerung zur Wunschzeit (neutraler Titel, ohne
Gesundheitsdaten), die in jede Kalender-App importiert werden kann.

## 4. Wissenschaftliche Grundlage

| Aussage in der App | Quelle |
|---|---|
| Zykluslänge variiert stark, Mittel ≈ 29 Tage, nur ~13 % haben 28 Tage | Bull et al. 2019, *npj Digital Medicine* (600 000 Zyklen) |
| Normal: 24–38 Tage, Schwankung ≤ 7–9 Tage, Blutung ≤ 8 Tage | Munro et al. 2018, FIGO, *Int J Gynecol Obstet* |
| Eisprung ≈ 12–14 Tage vor der nächsten Periode, die Follikelphase schwankt stärker | Fehring et al. 2006, *JOGNN* |
| Fruchtbares Fenster: 6 Tage, endet am Eisprungtag | Wilcox et al. 1995, *NEJM* |
| Regelschmerz durch Prostaglandine, am stärksten in den ersten 24–48 h | Iacovides et al. 2015, *Hum Reprod Update* |
| PMS-Symptome in den Tagen vor der Periode, enden kurz nach Beginn | Yonkers et al. 2008, *Lancet* |
| Ein typisches „Zyklus-Stimmungsmuster“ ist in der Allgemeinbevölkerung schwach belegt – große individuelle Unterschiede | Romans et al. 2012, *Gender Medicine* |
| PMDS-Diagnose braucht tägliche Aufzeichnung über ≥ 2 Zyklen | DSM-5 (APA 2013) |

Formulierungen sind immer **Tendenzen** („viele erleben …“), nie Vorschriften („du solltest
dich … fühlen“).

## 5. Technik

- Reines HTML/CSS/JavaScript (ES-Module), keine Abhängigkeiten, kein Build-Schritt.
- `js/cycle.js` – reine, getestete Zykluslogik (Perioden gruppieren, Längen, Prognose,
  Phase, fruchtbares Fenster, Statistik, Hinweise).
- `js/science.js` – Phaseninhalte, Quellen, Partner-Nachrichten.
- `js/store.js` – Speicherung und Verschlüsselung (Web Crypto).
- `js/app.js` – Oberfläche.
- Tests mit `node --test`.
- Mobil zuerst, Tastaturbedienung, sichtbarer Fokus, `prefers-reduced-motion`, Dunkelmodus.

## 6. Design

- Bild: Ebbe und Flut – der Zyklus als wiederkehrende Gezeiten, nicht als rosa Blümchen-App.
- Farben: kühles Perlgrau `#EDF0EF` als Grund, Tiefsee-Schiefer `#1C2A32` als Schrift,
  Phasenfarben mit Bedeutung: Blut-Rose `#B8324A` (Periode), Algengrün `#3E8C77`
  (Follikel), Sonnengold `#D99A1E` (Eisprung), Abendviolett `#6A5898` (Luteal),
  Dämmerblau `#4A6A8C` (prämenstruell).
- Schrift: Palatino-Familie für Überschriften und Zahlen, Systemschrift für Text – keine
  Webfonts, damit keine einzige externe Anfrage nötig ist.
- Ein einziges auffälliges Element: der Gezeitenring. Alles andere ruhig.

## 7. Grenzen (in der App sichtbar)

- Keine Verhütungsmethode und kein Medizinprodukt; Prognosen sind Schätzungen.
- Tägliche Partner-Nachrichten werden nicht automatisch verschickt (das ginge nur mit Server,
  was dem Datenschutzziel widerspricht).

## 8. Fertig ist es, wenn

- Alle Logik-Tests grün sind.
- Einrichtung, Eintrag, Kalender, Wissen, Partner-Nachricht, Muster, PIN-Sperre,
  Export/Import im Browser durchgespielt wurden, ohne Konsolenfehler.
- Die App ohne Netzwerk weiterläuft.

---

## Prüfung des Prompts (was gegenüber der Idee geändert wurde und warum)

1. **„Wie meine Stimmung sein sollte“ → „was typisch ist + dein eigenes Muster“.** Studien
   zeigen große individuelle Unterschiede (Romans 2012). Eine App, die vorschreibt, wie man
   sich fühlen soll, wäre wissenschaftlich falsch. Darum lernt die App aus den Einträgen.
2. **Automatische Nachricht an den Freund → Ein-Tipp-Versand über Signal.** Automatischer
   Versand braucht einen Server, der die Gesundheitsdaten sieht. Das Teilen-Menü + Signal ist
   Ende-zu-Ende-verschlüsselt und die Person behält die Kontrolle.
3. **Eigener Name und eigenes Design** statt Nachbau von Flow.
4. **Ergänzt:** PIN-Verschlüsselung, Detailstufen für den Partner, Ausblick bis Zyklusende,
   Arztbericht, FIGO-Gesundheitshinweise, Kalender-Erinnerung ohne Server, Export/Backup,
   Offline-Modus, Hinweis „keine Verhütung“.
