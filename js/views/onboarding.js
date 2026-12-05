// Einrichtung in kleinen, freundlichen Schritten.
import { addDays } from '../cycle.js';
import { state, today, persist, demoData } from '../state.js';
import { esc, fmt, toast, LOGO, clamp, icon } from '../ui.js';

const draft = { name: '', lastStart: '', cycleLength: 28, periodLength: 5, partnerName: '', partnerPhone: '' };
let step = 0;
const STEPS = 5;

export function renderOnboarding(main, done) {
  const progress = step > 0 ? `<div class="onb-progress" aria-label="Schritt ${step} von ${STEPS}">${Array.from({ length: STEPS }, (_, i) => `<i class="${i < step ? 'on' : ''}"></i>`).join('')}</div>` : '';
  const back = step > 0 ? '<button class="btn outline" type="button" data-back>Zurück</button>' : '';
  const t = today();
  let body = '';

  if (step === 0) {
    body = `
      <div class="onb-hero">
        ${LOGO}
        <h1>Willkommen bei Gezeiten</h1>
        <p>Ein Zyklus-Tagebuch, das deine Daten auf deinem Gerät lässt.</p>
      </div>
      <ul class="card flush list">
        <li><span class="row-icon">${icon('lock')}</span><div class="row-main"><strong>Nur auf deinem Gerät</strong><span>Kein Konto, kein Server, keine Werbung.</span></div><span></span></li>
        <li><span class="row-icon">${icon('book')}</span><div class="row-main"><strong>Auf Studien gestützt</strong><span>Phasen, Prognosen und dein persönliches Muster.</span></div><span></span></li>
        <li><span class="row-icon">${icon('heart')}</span><div class="row-main"><strong>Partner einbeziehen</strong><span>Eine kurze Nachricht, wie es dir heute geht.</span></div><span></span></li>
      </ul>
      <button class="btn primary block" data-next>Einrichten</button>
      <button class="link-btn" data-demo style="justify-self:center">Mit Beispieldaten ansehen</button>`;
  }
  if (step === 1) {
    body = `<form class="onb-step" id="onb-form">
      <h1>Wie dürfen wir dich nennen?</h1>
      <p>Dein Name erscheint in der Begrüßung und in den Nachrichten an deinen Partner.</p>
      <label class="field"><span>Dein Vorname</span><input name="name" value="${esc(draft.name)}" maxlength="40" required autocomplete="given-name" autofocus></label>
    </form>`;
  }
  if (step === 2) {
    body = `<form class="onb-step" id="onb-form">
      <h1>Wann hat deine letzte Periode begonnen?</h1>
      <p>Der erste Tag mit Blutung zählt. Ungefähr reicht völlig – du kannst es später im Kalender anpassen.</p>
      <div class="quick-dates" style="margin-bottom:14px">
        ${[['Heute', 0], ['Gestern', -1], ['Vor 3 Tagen', -3], ['Vor einer Woche', -7], ['Vor zwei Wochen', -14]].map(([l, d]) => `<button type="button" class="btn small ${draft.lastStart === addDays(t, d) ? 'primary' : 'outline'}" data-quick="${addDays(t, d)}">${l}</button>`).join('')}
      </div>
      <label class="field"><span>Oder Datum wählen</span><input type="date" name="lastStart" value="${draft.lastStart}" max="${t}" min="${addDays(t, -120)}" required></label>
      ${draft.lastStart ? `<p class="hint" style="margin-top:10px">Gewählt: ${fmt(draft.lastStart, { weekday: 'long', day: 'numeric', month: 'long' })}</p>` : ''}
    </form>`;
  }
  if (step === 3) {
    body = `<form class="onb-step" id="onb-form">
      <h1>Wie lang ist dein Zyklus meistens?</h1>
      <p>Vom ersten Tag einer Periode bis zum Tag vor der nächsten. Nicht sicher? Lass einfach die Werte stehen – nach zwei Zyklen rechnet Gezeiten mit deinen echten Daten.</p>
      <div class="field"><span>Zykluslänge</span>
        <div class="stepper"><button type="button" data-step="cycleLength:-1" aria-label="Einen Tag weniger">−</button><output id="o-cycle">${draft.cycleLength} <small>Tage</small></output><button type="button" data-step="cycleLength:1" aria-label="Einen Tag mehr">+</button></div>
      </div>
      <div class="field" style="margin-top:16px"><span>Periodendauer</span>
        <div class="stepper"><button type="button" data-step="periodLength:-1" aria-label="Einen Tag weniger">−</button><output id="o-period">${draft.periodLength} <small>Tage</small></output><button type="button" data-step="periodLength:1" aria-label="Einen Tag mehr">+</button></div>
      </div>
      <p class="hint" style="margin-top:12px">Gut zu wissen: Nur etwa 13 % aller Zyklen sind genau 28 Tage lang. Alles zwischen 24 und 38 Tagen ist normal.</p>
    </form>`;
  }
  if (step === 4) {
    body = `<form class="onb-step" id="onb-form">
      <h1>Möchtest du deinen Partner einbeziehen?</h1>
      <p>Gezeiten formuliert dann jeden Tag eine Nachricht für ihn – du entscheidest, ob und was du teilst. Das kannst du auch später einrichten.</p>
      <label class="field"><span>Sein Name <small class="muted">(optional)</small></span><input name="partnerName" value="${esc(draft.partnerName)}" maxlength="40" placeholder="z. B. Jonas"></label>
      <label class="field" style="margin-top:14px"><span>Seine Handynummer <small class="muted">(optional)</small></span><input name="partnerPhone" type="tel" inputmode="tel" value="${esc(draft.partnerPhone)}" placeholder="+49 170 1234567"></label>
      <p class="hint" style="margin-top:10px">Die Nummer bleibt auf deinem Gerät und wählt ihn nur beim Senden direkt aus.</p>
    </form>`;
  }
  if (step === 5) {
    body = `<div class="onb-hero">
        ${LOGO}
        <h1>Fertig eingerichtet</h1>
        <p>Trag möglichst täglich ein, wie es dir geht, ${esc(draft.name)}. Nach einigen Wochen zeigt Gezeiten dein persönliches Muster.</p>
      </div>
      <div class="card flush"><div class="row"><span class="row-icon">${icon('shield')}</span><div class="row-main"><strong>PIN einrichten</strong><span>In den Einstellungen kannst du deine Daten mit einer PIN verschlüsseln.</span></div><span></span></div></div>`;
  }

  const nextLabel = step === 5 ? 'Zur App' : step === 4 && !draft.partnerName ? 'Überspringen' : 'Weiter';
  main.innerHTML = `<section class="onb">
    ${progress}
    ${body}
    ${step > 0 ? `<div class="btn-row" style="justify-content:space-between">${back}<button class="btn primary" type="button" data-next style="flex:1">${nextLabel}</button></div>` : ''}
  </section>`;

  const form = main.querySelector('#onb-form');
  form?.addEventListener('submit', (e) => { e.preventDefault(); next(); });
  form?.addEventListener('input', (e) => {
    if (e.target.name) draft[e.target.name] = e.target.value;
    if (e.target.name === 'partnerName') main.querySelector('[data-next]').textContent = e.target.value ? 'Weiter' : 'Überspringen';
  });

  async function next() {
    if (step === 1 && !draft.name.trim()) return toast('Wie heißt du?');
    if (step === 2 && !draft.lastStart) return toast('Wähle einen Tag – ungefähr reicht.');
    if (step < STEPS) { step++; return renderOnboarding(main, done); }
    // Fertig: Daten übernehmen
    const s = state.data.settings;
    Object.assign(s, {
      name: draft.name.trim(), partnerName: draft.partnerName.trim(), partnerPhone: draft.partnerPhone.trim(),
      cycleLength: draft.cycleLength, periodLength: draft.periodLength,
    });
    const days = [];
    for (let i = 0; i < draft.periodLength; i++) days.push(addDays(draft.lastStart, i));
    state.data.periodDays = days;
    state.data.onboarded = true;
    await persist();
    step = 0;
    done();
  }

  main.onclick = async (e) => {
    if (e.target.closest('[data-next]')) return next();
    if (e.target.closest('[data-back]')) { step--; return renderOnboarding(main, done); }
    const q = e.target.closest('[data-quick]');
    if (q) { draft.lastStart = q.dataset.quick; return renderOnboarding(main, done); }
    const st = e.target.closest('[data-step]');
    if (st) {
      const [k, d] = st.dataset.step.split(':');
      draft[k] = k === 'cycleLength' ? clamp(draft[k] + Number(d), 18, 50) : clamp(draft[k] + Number(d), 2, 10);
      main.querySelector(k === 'cycleLength' ? '#o-cycle' : '#o-period').innerHTML = `${draft[k]} <small>Tage</small>`;
    }
    if (e.target.closest('[data-demo]')) {
      state.data = demoData();
      await persist();
      done();
      toast('Beispieldaten geladen – unter Einstellungen kannst du sie löschen.');
    }
  };
}
