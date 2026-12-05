// Einstellungen als Sheet: Profil, Partner, Zyklus, Darstellung, PIN, Erinnerung, Daten.
import * as store from '../store.js';
import { state, today, persist, rerender, applyTheme } from '../state.js';
import { esc, plural, openSheet, closeSheet, toast, download, clamp, ICON } from '../ui.js';

export function openSettings() {
  const s = state.data.settings;
  openSheet(`
    <form class="sheet-inner" id="settings-form" novalidate>
      <header class="sheet-head">
        <div><h2 id="sheet-title">Einstellungen</h2><p>Alles bleibt auf diesem Gerät.</p></div>
        <button class="icon-btn" type="button" data-close aria-label="Schließen">${ICON.close}</button>
      </header>

      <section class="set-group">
        <h3><span class="card-icon">🙋‍♀️</span>Über dich</h3>
        <label class="field"><span>Dein Name</span><input name="name" value="${esc(s.name)}" maxlength="40"></label>
      </section>

      <section class="set-group">
        <h3><span class="card-icon">💌</span>Partner</h3>
        <div class="row2">
          <label class="field"><span>Name</span><input name="partnerName" value="${esc(s.partnerName)}" maxlength="40"></label>
          <label class="field"><span>Handynummer</span><input name="partnerPhone" type="tel" inputmode="tel" value="${esc(s.partnerPhone)}" placeholder="+49 …"></label>
        </div>
        <p class="hint">Mit Ländervorwahl (z. B. +49), damit WhatsApp ihn direkt findet.</p>
      </section>

      <section class="set-group">
        <h3><span class="card-icon">🔄</span>Dein Zyklus</h3>
        <div class="row2">
          <label class="field"><span>Zykluslänge</span><input name="cycleLength" type="number" min="18" max="50" value="${s.cycleLength}"></label>
          <label class="field"><span>Periodendauer</span><input name="periodLength" type="number" min="2" max="10" value="${s.periodLength}"></label>
        </div>
        <p class="hint">Startwerte in Tagen. Sobald zwei Zyklen eingetragen sind, rechnet Gezeiten mit deinen echten Durchschnittswerten.</p>
        <details class="more"><summary>Für Fortgeschrittene</summary>
          <label class="field"><span>Länge der Lutealphase</span><input name="lutealLength" type="number" min="9" max="17" value="${s.lutealLength}"></label>
          <p class="hint" style="margin-top:8px">Tage vom Eisprung bis zur Periode. Im Mittel 12–13 Tage (Bull 2019). Kennst du deinen Wert, z. B. aus Temperaturmessung, trag ihn hier ein.</p>
        </details>
      </section>

      <section class="set-group">
        <h3><span class="card-icon">🎨</span>Darstellung</h3>
        <div class="seg">
          ${[['light', '☀️ Hell'], ['dark', '🌙 Dunkel'], ['auto', '📱 Wie Gerät']].map(([v, l]) => `<label><input type="radio" name="theme" value="${v}" ${s.theme === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}
        </div>
      </section>

      <section class="set-group">
        <h3><span class="card-icon">🔐</span>PIN-Schutz</h3>
        <p class="ink2">${state.secret ? '<strong>Aktiv.</strong> Deine Daten sind mit AES-256 verschlüsselt.' : 'Mit einer PIN werden deine Daten verschlüsselt gespeichert. Ohne PIN kann sie niemand lesen – auch nicht, wer dein entsperrtes Handy in der Hand hat.'}</p>
        <p class="hint">Eine vergessene PIN lässt sich nicht zurücksetzen. Speichere vorher ein Backup.</p>
        <div class="btn-row">
          <button class="btn ${state.secret ? 'outline' : 'primary'}" type="button" data-act="set-pin">${ICON.lock} ${state.secret ? 'PIN ändern' : 'PIN festlegen'}</button>
          ${state.secret ? '<button class="btn outline" type="button" data-act="lock">Jetzt sperren</button><button class="btn danger" type="button" data-act="remove-pin">PIN entfernen</button>' : ''}
        </div>
      </section>

      <section class="set-group">
        <h3><span class="card-icon">⏰</span>Tägliche Erinnerung</h3>
        <p class="ink2">Ein täglicher Termin für deinen Kalender – mit neutralem Titel, ohne Gesundheitsdaten.</p>
        <div class="row2" style="align-items:end">
          <label class="field"><span>Uhrzeit</span><input type="time" name="reminderTime" value="${s.reminderTime}"></label>
          <button class="btn outline" type="button" data-act="ics">${ICON.download} Termin laden</button>
        </div>
      </section>

      <section class="set-group">
        <h3><span class="card-icon">💾</span>Deine Daten</h3>
        <p class="ink2">${plural(state.data.periodDays.length, 'Periodentag', 'Periodentage')} und ${plural(Object.keys(state.data.entries).length, 'Eintrag', 'Einträge')} – gespeichert nur auf diesem Gerät.</p>
        <div class="btn-row">
          <button class="btn outline" type="button" data-act="export">${ICON.download} Backup speichern</button>
          <label class="btn outline" style="cursor:pointer">📂 Backup laden<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        </div>
        <p class="hint">${state.secret ? 'Das Backup ist mit deiner PIN verschlüsselt.' : 'Tipp: Mit PIN wird auch das Backup verschlüsselt.'}</p>
        <button class="btn danger" type="button" data-act="wipe">Alle Daten löschen</button>
      </section>

      <p class="hint center">Gezeiten · Version 2 · kein Medizinprodukt, keine Verhütungsmethode<br>Keine Werbung, kein Tracking, keine Weitergabe von Daten.</p>

      <footer class="sheet-foot"><button class="btn primary" type="submit">${ICON.check} Speichern</button></footer>
    </form>`);

  const form = document.getElementById('settings-form');
  form.querySelector('[data-close]').addEventListener('click', closeSheet);

  form.addEventListener('change', async (e) => {
    if (e.target.name === 'theme') { s.theme = e.target.value; applyTheme(); await persist(); }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    Object.assign(s, {
      name: f.get('name').trim() || s.name,
      partnerName: f.get('partnerName').trim(),
      partnerPhone: f.get('partnerPhone').trim(),
      cycleLength: clamp(Number(f.get('cycleLength')), 18, 50),
      periodLength: clamp(Number(f.get('periodLength')), 2, 10),
      lutealLength: clamp(Number(f.get('lutealLength')), 9, 17),
      reminderTime: f.get('reminderTime') || s.reminderTime,
    });
    await persist();
    closeSheet();
    toast('Einstellungen gespeichert');
    rerender();
  });

  form.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'set-pin') {
      const pin = await askPin(state.secret ? 'Neue PIN festlegen' : 'PIN festlegen', true);
      if (pin) {
        state.secret = await store.deriveKey(pin);
        await persist();
        toast('PIN gesetzt – deine Daten sind jetzt verschlüsselt 🔐');
      }
      return openSettings();
    }
    if (act === 'remove-pin') {
      if (!confirm('PIN wirklich entfernen? Deine Daten werden dann unverschlüsselt gespeichert.')) return;
      state.secret = null;
      await persist();
      toast('PIN entfernt');
      return openSettings();
    }
    if (act === 'lock') return location.reload();
    if (act === 'ics') {
      s.reminderTime = form.querySelector('[name=reminderTime]').value || s.reminderTime;
      await persist();
      download('gezeiten-erinnerung.ics', reminderICS(s.reminderTime), 'text/calendar');
      toast('Öffne die Datei, um den Termin in deinen Kalender zu übernehmen');
    }
    if (act === 'export') {
      const payload = state.secret ? await store.encrypt(state.data, state.secret) : { app: 'gezeiten', encrypted: false, data: state.data };
      download(`gezeiten-backup-${today()}.json`, JSON.stringify(payload), 'application/json');
      toast('Backup gespeichert');
    }
    if (act === 'wipe') {
      if (!confirm('Wirklich alle Daten auf diesem Gerät löschen? Das lässt sich nicht rückgängig machen.')) return;
      store.wipe();
      location.hash = '';
      location.reload();
    }
  });

  form.querySelector('[data-act="import"]').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const payload = JSON.parse(await file.text());
      if (payload.app !== 'gezeiten') throw new Error('fremd');
      let data;
      let secret = null;
      if (payload.encrypted) {
        const pin = await askPin('PIN des Backups');
        if (!pin) return openSettings();
        ({ data, secret } = await store.decryptWithPin(payload, pin));
      } else {
        data = store.migrate(payload.data);
      }
      if (!confirm('Backup laden? Die aktuellen Daten auf diesem Gerät werden dabei ersetzt.')) return openSettings();
      state.data = data;
      state.secret = secret ?? state.secret;
      await persist();
      applyTheme();
      closeSheet();
      toast('Backup geladen');
      rerender();
    } catch (err) {
      toast(err?.name === 'OperationError' ? 'Die PIN passt nicht zu diesem Backup.' : 'Diese Datei ist kein Gezeiten-Backup.');
      openSettings();
    }
  });
}

function askPin(title, twice = false) {
  return new Promise((resolve) => {
    openSheet(`
      <form class="sheet-inner" id="pin-form" autocomplete="off">
        <header class="sheet-head"><h2 id="sheet-title">${esc(title)}</h2><button class="icon-btn" type="button" data-cancel aria-label="Abbrechen">${ICON.close}</button></header>
        <section class="set-group">
          <label class="field"><span>PIN (mindestens 4 Ziffern)</span><input name="p1" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="12" autofocus autocomplete="new-password"></label>
          ${twice ? '<label class="field"><span>PIN wiederholen</span><input name="p2" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="12" autocomplete="new-password"></label>' : ''}
          <p class="error" id="pin-err" role="alert"></p>
        </section>
        <footer class="sheet-foot"><button class="btn primary" type="submit">Weiter</button></footer>
      </form>`);
    const form = document.getElementById('pin-form');
    const err = form.querySelector('#pin-err');
    form.querySelector('[data-cancel]').addEventListener('click', () => resolve(null));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const p1 = form.p1.value;
      if (!/^\d{4,12}$/.test(p1)) { err.textContent = 'Bitte 4 bis 12 Ziffern eingeben.'; return; }
      if (twice && p1 !== form.p2.value) { err.textContent = 'Die beiden PINs sind verschieden.'; return; }
      resolve(p1);
    });
  });
}

function reminderICS(time) {
  const [h, m] = time.split(':');
  const start = today().replaceAll('-', '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gezeiten//DE', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', `UID:gezeiten-reminder-${start}@local`, `DTSTAMP:${stamp}`,
    `DTSTART:${start}T${h}${m}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY',
    'SUMMARY:Kurz innehalten 🌙', 'DESCRIPTION:Tageseintrag in Gezeiten.',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Kurz innehalten', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
