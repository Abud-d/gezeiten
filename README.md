# Gezeiten – Zyklus-Tagebuch, das nur auf deinem Gerät lebt

Installierbare Web-App (PWA) ohne Server, ohne Konto, ohne Tracking.
Die vollständige Spezifikation steht in [PROMPT.md](PROMPT.md).

## Starten (am Computer)

```powershell
python -m http.server 5173 --bind 127.0.0.1
```

Dann http://localhost:5173 öffnen. „Erst ausprobieren – mit Beispieldaten“ zeigt die App mit vier Zyklen Testdaten.

## Aufs Handy bringen

Eine PWA braucht HTTPS. Die Dateien lassen sich kostenlos statisch hosten, z. B. mit GitHub Pages oder Netlify.
Der Host liefert nur die App-Dateien aus – deine Zyklusdaten landen nie dort, weil die App keine Daten sendet
(per Content-Security-Policy technisch blockiert). Danach im Browser „Zum Startbildschirm hinzufügen“.

## Tests

```powershell
node --test tests/
```

## Aufbau

| Datei | Aufgabe |
|---|---|
| `js/cycle.js` | Zykluslogik: Perioden, Prognose, Phasen, fruchtbares Fenster, Muster, FIGO-Hinweise |
| `js/science.js` | Phaseninhalte, Studienquellen, Partner-Nachrichten |
| `js/store.js` | lokale Speicherung, AES-GCM-Verschlüsselung mit PIN |
| `js/app.js` | Oberfläche |
| `sw.js` | Offline-Betrieb |

## Grenzen

- Kein Medizinprodukt, keine Verhütungsmethode.
- Partner-Nachrichten werden bewusst nicht automatisch verschickt – das ginge nur über einen Server.
- Eine vergessene PIN lässt sich nicht zurücksetzen. Vorher ein Backup speichern.
- Daten liegen im Browser-Speicher. Wer die Browserdaten löscht, löscht auch Gezeiten – regelmäßig Backups machen.
