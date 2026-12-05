# Gezeiten – Zyklus-Tagebuch, das nur dir gehört

Installierbare Web-App (PWA) ohne Server, ohne Konto, ohne Tracking.
Die vollständige Spezifikation steht in [PROMPT.md](PROMPT.md).

## Starten (am Computer)

```powershell
python -m http.server 5173 --bind 127.0.0.1
```

Dann http://localhost:5173 öffnen. „Erst mit Beispieldaten ausprobieren“ zeigt die App mit vier Zyklen Testdaten.

## Aufs iPhone bringen

Ohne jede Veröffentlichung geht es auf dem iPhone nicht: iOS installiert Apps nur aus dem App Store, über TestFlight
oder per Xcode von einem Mac, und Safari kann eine Web-App nur von einer HTTPS-Adresse auf den Home-Bildschirm legen.

**Empfohlen – Web-App auf den Home-Bildschirm (kostenlos, ohne Mac):**

1. Die Dateien statisch veröffentlichen, z. B. mit GitHub Pages. Dort liegen nur die App-Dateien; deine
   Zyklusdaten bleiben auf dem iPhone, weil die App keine Daten sendet (per Content-Security-Policy blockiert).
2. Die Adresse in Safari öffnen → Teilen → „Zum Home-Bildschirm“.
3. Gezeiten startet dann mit eigenem Icon, ohne Browserleiste und funktioniert offline.

**Echte App aus dem App Store / TestFlight:** braucht einen Mac mit Xcode und ein Apple-Entwicklerkonto (99 €/Jahr).
Mit einer kostenlosen Apple-ID läuft eine selbst installierte App nur 7 Tage.

Die App-Icons (PNG) erzeugt `node tools/make-icons.mjs`.

## Automatische Nachricht an den Partner – ohne Server

Eine Web-App kann im Hintergrund keine Nachrichten verschicken. Deshalb:

1. Gezeiten erstellt unter **Partner → Jeden Tag automatisch** einen Nachrichtenplan (`gezeiten-nachrichten.json`)
   für die nächsten 35 Tage: `{ "2026-12-06": "Hey Jonas 💛 …", … }`.
2. Die Automatik des Handys liest jeden Morgen die Nachricht für das heutige Datum und verschickt sie:
   - **iPhone:** Kurzbefehle → Automation „Tageszeit“ → Datei → Wörterbuch abrufen → Datum formatieren (`yyyy-MM-dd`)
     → Wörterbuchwert abrufen → Nachricht senden (iMessage/SMS).
   - **Android:** App „Automate“ → Time await → File read text → SMS send mit
     `jsonDecode(plan)[dateFormat(Now, "yyyy-MM-dd")]`.
3. Wenn die Periode beginnt, den Plan neu speichern (Datei ersetzen).

Für Nachrichten mit dem echten Tagesbefinden gibt es „Jetzt senden“ (WhatsApp, SMS/iMessage, Teilen, Kopieren).

## Tests

```powershell
node --test tests/
```

## Aufbau

| Datei | Aufgabe |
|---|---|
| `js/cycle.js` | Zykluslogik: Perioden, Prognose, Phasen, fruchtbares Fenster, Muster, FIGO-Hinweise |
| `js/science.js` | Phaseninhalte, Fakten, FAQ, Studienquellen mit Links |
| `js/messages.js` | Partner-Nachrichten (3 Tonarten, 3 Detailstufen) und Nachrichtenplan |
| `js/store.js` | lokale Speicherung, AES-GCM-Verschlüsselung mit PIN, Migration |
| `js/state.js` | gemeinsamer Zustand, Perioden-Aktionen, Beispieldaten |
| `js/views/*` | Oberfläche: Heute, Kalender, Eintrag, Einblicke, Partner, Einrichtung, Sperre, Einstellungen |
| `fonts/` | Nunito (SIL Open Font License), lokal eingebunden |
| `sw.js` | Offline-Betrieb |

## Grenzen

- Kein Medizinprodukt, keine Verhütungsmethode.
- Eine vergessene PIN lässt sich nicht zurücksetzen – vorher ein Backup speichern.
- Daten liegen im Browser-Speicher. Wer die Browserdaten löscht, löscht auch Gezeiten.
