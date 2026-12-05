import {
  addDays, todayISO, toDate, cycleProfile, statusFor, isPredictedPeriod, outlook,
  healthHints, personalPattern, pmddSignal, cycleLengths, PHASES,
} from './cycle.js';
import {
  PHASE_INFO, RESEARCH_NOTE, SOURCES, FEELINGS, SYMPTOMS, FLOW, MOOD_LABELS, ENERGY_LABELS, partnerMessage,
} from './science.js';
import * as store from './store.js';

// ---------- Zustand ----------
const state = {
  data: null,
  secret: null, // Schlüssel im Arbeitsspeicher, wenn PIN aktiv
  view: 'heute',
  month: null, // 'YYYY-MM-01' für den Kalender
  partnerExtra: '',
};

const $main = document.getElementById('main');
const $sheet = document.getElementById('sheet');
const $toast = document.getElementById('toast');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const today = () => todayISO();
const fmt = (iso, opts = { day: 'numeric', month: 'long' }) => toDate(iso).toLocaleDateString('de-DE', { ...opts, timeZone: 'UTC' });
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function profile() {
  return cycleProfile(state.data.periodDays, state.data.settings);
}

async function persist() {
  await store.save(state.data, state.secret);
}

function toast(text) {
  $toast.textContent = text;
  $toast.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $toast.classList.remove('show'), 2600);
}

function applyTheme() {
  const t = state.data?.settings.theme ?? 'auto';
  if (t === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
}

// ---------- Start ----------
async function boot() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (store.isLocked()) return renderLock();
  state.data = store.loadPlain();
  start();
}

function start() {
  applyTheme();
  if (!state.data.onboarded) return renderOnboarding();
  document.getElementById('top').hidden = false;
  document.getElementById('tabs').hidden = false;
  window.scrollTo(0, 0);
  go(location.hash.slice(1) || 'heute');
}

function go(view) {
  const views = { heute: renderToday, kalender: renderCalendar, partner: renderPartner, muster: renderPatterns, wissen: renderKnowledge };
  if (!views[view]) view = 'heute';
  state.view = view;
  history.replaceState(null, '', `#${view}`);
  $main.onclick = null;
  $main.onchange = null;
  document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.view === view ? 'page' : 'false'));
  views[view]();
}

document.getElementById('tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-view]');
  if (b) { go(b.dataset.view); $main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
});
document.getElementById('open-settings').addEventListener('click', () => openSettings());
window.addEventListener('hashchange', () => {
  if (state.data?.onboarded && !document.getElementById('tabs').hidden) go(location.hash.slice(1));
});

// ---------- Sperrbildschirm ----------
function renderLock(error = '') {
  $main.innerHTML = `
    <section class="center-screen">
      ${ringMark()}
      <h1 class="display">Gezeiten ist gesperrt</h1>
      <p class="muted">Deine Daten sind verschlüsselt. Gib deine PIN ein, um sie zu öffnen.</p>
      <form id="lock-form" class="stack narrow" autocomplete="off">
        <label class="field"><span>PIN</span>
          <input id="pin" type="password" inputmode="numeric" autocomplete="current-password" minlength="4" required autofocus>
        </label>
        ${error ? `<p class="error" role="alert">${esc(error)}</p>` : ''}
        <button class="btn primary" type="submit">Entsperren</button>
      </form>
    </section>`;
  document.getElementById('lock-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; btn.textContent = 'Entschlüssle …';
    try {
      const { data, secret } = await store.unlock(document.getElementById('pin').value);
      state.data = data; state.secret = secret;
      start();
    } catch {
      renderLock('Die PIN passt nicht. Versuch es noch einmal.');
    }
  });
}

function ringMark() {
  return `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="9 3.5"/><circle cx="32" cy="10" r="6" fill="var(--rose)"/></svg>`;
}

// ---------- Einrichtung ----------
function renderOnboarding() {
  const t = today();
  $main.innerHTML = `
    <section class="onboarding">
      ${ringMark()}
      <h1 class="display">Dein Zyklus,<br>nur auf deinem Gerät.</h1>
      <p class="lede">Gezeiten speichert alles lokal. Kein Konto, kein Server, keine Werbung – niemand außer dir sieht deine Daten.</p>
      <form id="onb" class="stack">
        <label class="field"><span>Wie heißt du?</span><input name="name" required maxlength="40" autocomplete="given-name"></label>
        <label class="field"><span>Name deines Partners <small>(optional)</small></span><input name="partnerName" maxlength="40" autocomplete="off"></label>
        <label class="field"><span>Wann hat deine letzte Periode begonnen?</span><input name="lastStart" type="date" max="${t}" required></label>
        <div class="row2">
          <label class="field"><span>Periode dauert meist</span><span class="unit"><input name="periodLength" type="number" min="2" max="10" value="5" required> Tage</span></label>
          <label class="field"><span>Zyklus dauert meist</span><span class="unit"><input name="cycleLength" type="number" min="18" max="50" value="28" required> Tage</span></label>
        </div>
        <p class="hint">Unsicher? Lass 28 und 5 stehen. Nach zwei Zyklen rechnet Gezeiten mit deinen echten Werten.</p>
        <button class="btn primary" type="submit">Loslegen</button>
        <button class="btn ghost" type="button" id="demo">Erst ausprobieren – mit Beispieldaten</button>
      </form>
    </section>`;
  document.getElementById('onb').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const s = state.data.settings;
    s.name = f.get('name').trim();
    s.partnerName = f.get('partnerName').trim();
    s.periodLength = Number(f.get('periodLength'));
    s.cycleLength = Number(f.get('cycleLength'));
    const lastStart = f.get('lastStart');
    const days = [];
    for (let i = 0; i < s.periodLength; i++) { const d = addDays(lastStart, i); if (d <= t) days.push(d); }
    state.data.periodDays = days;
    state.data.onboarded = true;
    await persist();
    start();
  });
  document.getElementById('demo').addEventListener('click', async () => {
    state.data = demoData();
    await persist();
    start();
    toast('Beispieldaten geladen. Unter Einstellungen kannst du sie löschen.');
  });
}

// ---------- Heute ----------
function renderToday() {
  const t = today();
  const prof = profile();
  const s = statusFor(t, prof, t);
  const { name } = state.data.settings;
  const entry = state.data.entries[t];

  if (!s) {
    $main.innerHTML = `<section class="view"><h1 class="display">Hallo ${esc(name)}</h1>
      <p>Trag den ersten Tag deiner letzten Periode ein, damit Gezeiten rechnen kann.</p>
      <button class="btn primary" data-act="period-start">Periode hat heute begonnen</button>
      <button class="btn ghost" data-act="open-cal">Im Kalender eintragen</button></section>`;
    bindToday();
    return;
  }

  const info = PHASE_INFO[s.phase];
  const pattern = personalPattern(state.data.entries, prof, t)[s.phase];
  const hasPattern = pattern.n >= 5;
  const inPeriodToday = state.data.periodDays.includes(t);
  const next = s.overdue
    ? `Deine Periode ist ${plural(s.overdue, 'Tag', 'Tage')} später als erwartet.`
    : s.daysUntilNextPeriod === 0 ? 'Deine Periode wird heute erwartet.'
    : `Nächste Periode in ${plural(s.daysUntilNextPeriod, 'Tag', 'Tagen')}, um den ${fmt(s.nextPeriodStart)}.`;

  $main.innerHTML = `
    <section class="view today">
      <p class="date-line">${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <div class="ring-wrap">
        ${cycleRing(s, prof)}
        <div class="ring-center" aria-hidden="true">
          <span class="ring-day">${s.cycleDay}</span>
          <span class="ring-label">Zyklustag</span>
          <span class="ring-phase" data-phase="${s.phase}">${esc(info.name)}</span>
        </div>
      </div>
      <p class="sr-only">Zyklustag ${s.cycleDay}, ${esc(info.name)}.</p>
      <p class="next">${next}</p>
      ${s.fertile ? `<p class="badge fertile">Fruchtbares Fenster${s.ovulation ? ' · voraussichtlich Eisprung' : ''}</p>` : ''}

      <div class="quick">
        ${inPeriodToday
          ? `<button class="btn soft" data-act="period-end">Periode ist vorbei</button>`
          : `<button class="btn rose" data-act="period-start">Periode hat heute begonnen</button>`}
      </div>

      ${entry ? checkinSummary(entry, t) : `
        <button class="checkin-cta" data-act="checkin" data-date="${t}">
          <span class="cta-title">Wie geht es dir heute, ${esc(name)}?</span>
          <span class="cta-sub">Stimmung, Energie, Schmerz – dauert 20 Sekunden.</span>
        </button>`}

      <article class="panel phase-today" data-phase="${s.phase}">
        <h2>Was in dieser Phase typisch ist</h2>
        <dl class="tendency">
          <div><dt>Energie</dt><dd>${esc(info.tendency.energy)}</dd></div>
          <div><dt>Stimmung</dt><dd>${esc(info.tendency.mood)}</dd></div>
          <div><dt>Körper</dt><dd>${esc(info.tendency.pain)}</dd></div>
        </dl>
        ${hasPattern ? personalBlock(pattern) : `<p class="hint">Nach ein paar Einträgen in dieser Phase siehst du hier, wie es <em>dir</em> typischerweise geht – nicht nur der Durchschnitt aus Studien.</p>`}
        <details><summary>Was dir jetzt guttun kann</summary><ul class="care">${info.care.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></details>
      </article>

      ${outlookBlock(t, prof)}
      ${hintsBlock(prof)}
    </section>`;
  bindToday();
}

function personalBlock(p) {
  const parts = [];
  if (p.mood) parts.push(`Stimmung im Schnitt <strong>${String(p.mood).replace('.', ',')}</strong> von 5`);
  if (p.energy) parts.push(`Energie <strong>${String(p.energy).replace('.', ',')}</strong> von 5`);
  if (p.pain != null) parts.push(`Schmerz <strong>${String(p.pain).replace('.', ',')}</strong> von 10`);
  const feel = p.feelings.filter(([, r]) => r >= 0.25).map(([f]) => f);
  return `<div class="personal"><h3>So geht es dir meist in dieser Phase</h3>
    <p>${parts.join(' · ')}</p>
    ${feel.length ? `<p>Oft eingetragen: ${feel.map(esc).join(', ')}</p>` : ''}
    <p class="hint">Aus ${p.n} deiner Einträge.</p></div>`;
}

function checkinSummary(e, date) {
  const bits = [];
  if (e.mood) bits.push(`Stimmung: ${MOOD_LABELS[e.mood]}`);
  if (e.energy) bits.push(`Energie: ${ENERGY_LABELS[e.energy]}`);
  if (typeof e.pain === 'number') bits.push(`Schmerz: ${e.pain}/10`);
  if (e.flow) bits.push(`Blutung: ${FLOW[e.flow]}`);
  const tags = [...(e.feelings ?? []), ...(e.symptoms ?? [])];
  return `<article class="panel checked">
    <div class="checked-head"><h2>Dein Eintrag für heute</h2><button class="link" data-act="checkin" data-date="${date}">Ändern</button></div>
    <p>${bits.map(esc).join(' · ') || 'Noch keine Werte.'}</p>
    ${tags.length ? `<p class="tags">${tags.map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
    ${e.note ? `<p class="note">„${esc(e.note)}“</p>` : ''}
  </article>`;
}

const EXPECT_WORD = { 1: 'sehr niedrig', 2: 'niedriger', 3: 'mittel', 4: 'höher', 5: 'hoch' };

function outlookBlock(t, prof) {
  const days = outlook(t, prof).slice(1);
  if (!days.length) return '';
  const pattern = personalPattern(state.data.entries, prof, t);
  // Zusammenhängende Abschnitte gleicher Phase
  const groups = [];
  for (const d of days) {
    const g = groups.at(-1);
    if (g && g.phase === d.phase) g.to = d; else groups.push({ phase: d.phase, from: d, to: d });
  }
  return `<article class="panel">
    <h2>Ausblick bis zur nächsten Periode</h2>
    <div class="tide" role="img" aria-label="Phasen der kommenden ${days.length} Tage">
      ${days.map((d) => `<span data-phase="${d.phase}" title="${fmt(d.date)}: ${PHASE_INFO[d.phase].name}"></span>`).join('')}
    </div>
    <ol class="outlook">
      ${groups.map((g) => {
        const info = PHASE_INFO[g.phase];
        const own = pattern[g.phase];
        const energy = own.n >= 5 && own.energy ? `deine Energie meist ${String(own.energy).replace('.', ',')}/5` : `Energie eher ${EXPECT_WORD[info.expect.energy]}`;
        const mood = own.n >= 5 && own.mood ? `Stimmung meist ${String(own.mood).replace('.', ',')}/5` : info.tendency.mood;
        const range = g.from.date === g.to.date ? fmt(g.from.date) : `${fmt(g.from.date)} – ${fmt(g.to.date)}`;
        return `<li data-phase="${g.phase}"><span class="when">${range}</span><strong>${esc(info.name)}</strong><span>${esc(energy)}; ${esc(mood)}.</span></li>`;
      }).join('')}
    </ol>
  </article>`;
}

function hintsBlock(prof) {
  const hints = healthHints(prof, state.data.entries);
  if (pmddSignal(state.data.entries, prof, today())) {
    hints.push({ id: 'pmdd', text: 'In mehreren Zyklen war deine Stimmung vor der Periode deutlich schlechter als sonst. Das kann auf PMDS hindeuten – das ist gut behandelbar.' });
  }
  if (!hints.length) return '';
  return `<article class="panel notice">
    <h2>Gut zu wissen</h2>
    <ul>${hints.map((h) => `<li>${esc(h.text)}</li>`).join('')}</ul>
    <p>Wenn dich das beschäftigt, sprich mit deiner Frauenärztin. Unter „Muster“ kannst du einen Bericht für den Termin drucken.</p>
  </article>`;
}

function bindToday() {
  $main.onclick = async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const t = today();
    if (b.dataset.act === 'checkin') openEntry(b.dataset.date);
    if (b.dataset.act === 'open-cal') go('kalender');
    if (b.dataset.act === 'period-start') {
      const days = new Set(state.data.periodDays);
      days.add(t);
      state.data.periodDays = [...days].sort();
      await persist();
      toast('Periodenbeginn eingetragen.');
      renderToday();
    }
    if (b.dataset.act === 'period-end') {
      // Heute zählt nicht mehr: heute und ggf. vorhergesagte, künftige Tage entfernen
      state.data.periodDays = state.data.periodDays.filter((d) => d < t);
      await persist();
      toast('Notiert: Periode vorbei.');
      renderToday();
    }
  };
}

// Gezeitenring: jeder Tag ein Segment in Phasenfarbe, heute hervorgehoben
function cycleRing(s, prof) {
  const len = Math.max(prof.cycleLength, s.cycleDay);
  const cx = 160, cy = 160, r = 128, gapDeg = len > 34 ? 1.4 : 2.2;
  const segs = [];
  const start = s.cycleStart;
  for (let i = 0; i < len; i++) {
    const day = i + 1;
    const date = addDays(start, i);
    const st = statusFor(date, prof, today());
    const phase = s.overdue && day > prof.cycleLength ? 'praemenstruell' : st?.phase ?? 'luteal';
    const isPeriod = state.data.periodDays.includes(date);
    const a0 = (i / len) * 360 + gapDeg / 2;
    const a1 = ((i + 1) / len) * 360 - gapDeg / 2;
    const past = day < s.cycleDay;
    const cls = ['seg', `p-${phase}`, isPeriod ? 'is-period' : '', day === s.cycleDay ? 'is-today' : '', past ? 'is-past' : ''].join(' ');
    segs.push(`<path class="${cls}" style="--i:${i}" d="${arc(cx, cy, r, a0, a1)}"/>`);
  }
  const ta = ((s.cycleDay - 0.5) / len) * 360;
  const [mx, my] = polar(cx, cy, r, ta);
  const [ox, oy] = polar(cx, cy, r + 26, ta);
  // Fruchtbares Fenster als feiner Innenbogen
  let fertile = '';
  const ov = Math.max(prof.cycleLength - prof.lutealLength, prof.periodLength + 3);
  if (!s.overdue) {
    const f0 = ((ov - 6) / len) * 360, f1 = (ov / len) * 360;
    fertile = `<path class="fertile-arc" d="${arc(cx, cy, r - 24, f0 + 1, f1 - 1)}"/>`;
  }
  return `<svg class="ring" viewBox="0 0 320 320" role="img" aria-label="Zyklusring: Tag ${s.cycleDay} von etwa ${prof.cycleLength}">
    <g class="segs">${segs.join('')}</g>
    ${fertile}
    <line class="today-tick" x1="${mx}" y1="${my}" x2="${ox}" y2="${oy}"/>
    <circle class="today-dot" cx="${ox}" cy="${oy}" r="7"/>
  </svg>`;
}

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [+(cx + r * Math.cos(rad)).toFixed(2), +(cy + r * Math.sin(rad)).toFixed(2)];
}
function arc(cx, cy, r, a0, a1) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

// ---------- Eintrag (Dialog) ----------
function scale(name, value, labels, max) {
  return `<div class="scale" role="radiogroup" aria-label="${name}">
    ${Array.from({ length: max }, (_, i) => i + 1).map((v) => `
      <label class="scale-opt"><input type="radio" name="${name}" value="${v}" ${value === v ? 'checked' : ''}><span title="${labels[v]}">${v}</span></label>`).join('')}
    </div><p class="scale-caption" data-caption="${name}">${value ? labels[value] : 'Tippe auf eine Zahl'}</p>`;
}

function chips(name, list, selected = []) {
  return `<div class="chips">${list.map((x) => `<label class="chip"><input type="checkbox" name="${name}" value="${esc(x)}" ${selected.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`;
}

function openEntry(date) {
  const e = state.data.entries[date] ?? {};
  const isPeriod = state.data.periodDays.includes(date);
  const isToday = date === today();
  $sheet.innerHTML = `
    <form method="dialog" class="entry" id="entry-form">
      <header class="sheet-head">
        <h2 id="sheet-title">${isToday ? 'Wie geht es dir heute?' : fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        <button class="icon-btn" value="cancel" formnovalidatearia-label="Schließen">✕</button>
      </header>
      <label class="switch"><input type="checkbox" name="period" ${isPeriod ? 'checked' : ''}><span>Periodentag</span></label>
      <fieldset class="flow-field" ${isPeriod ? '' : 'hidden'}><legend>Blutung</legend>
        <div class="seg-control">${FLOW.map((f, i) => `<label><input type="radio" name="flow" value="${i}" ${(e.flow ?? (isPeriod ? 3 : 0)) === i ? 'checked' : ''}><span>${f}</span></label>`).join('')}</div>
      </fieldset>
      <fieldset><legend>Stimmung</legend>${scale('mood', e.mood, MOOD_LABELS, 5)}</fieldset>
      <fieldset><legend>Energie</legend>${scale('energy', e.energy, ENERGY_LABELS, 5)}</fieldset>
      <fieldset><legend>Schmerz</legend>
        <div class="pain"><input type="range" name="pain" min="0" max="10" step="1" value="${e.pain ?? 0}" aria-describedby="pain-out"><output id="pain-out">${e.pain ?? 0} von 10</output></div>
      </fieldset>
      <fieldset><legend>Gefühle</legend>${chips('feelings', FEELINGS, e.feelings)}</fieldset>
      <fieldset><legend>Körper</legend>${chips('symptoms', SYMPTOMS, e.symptoms)}</fieldset>
      <label class="field"><span>Notiz <small>(nur für dich)</small></span><textarea name="note" rows="2" maxlength="500">${esc(e.note ?? '')}</textarea></label>
      <div class="sheet-actions">
        ${state.data.entries[date] ? `<button class="btn ghost danger" type="button" id="del-entry">Eintrag löschen</button>` : ''}
        <button class="btn primary" type="submit" value="save">Speichern</button>
      </div>
    </form>`;
  const form = document.getElementById('entry-form');
  form.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.name === 'pain') form.querySelector('#pain-out').textContent = `${el.value} von 10`;
    if (el.name === 'mood' || el.name === 'energy') form.querySelector(`[data-caption="${el.name}"]`).textContent = (el.name === 'mood' ? MOOD_LABELS : ENERGY_LABELS)[el.value];
    if (el.name === 'period') {
      form.querySelector('.flow-field').hidden = !el.checked;
      const none = form.querySelector('[name=flow][value="0"]');
      if (el.checked && none.checked) form.querySelector('[name=flow][value="3"]').checked = true;
    }
  });
  form.querySelector('#del-entry')?.addEventListener('click', async () => {
    delete state.data.entries[date];
    await persist();
    $sheet.close();
    toast('Eintrag gelöscht.');
    go(state.view);
  });
  form.addEventListener('submit', async (ev) => {
    if (ev.submitter?.value !== 'save') return;
    ev.preventDefault();
    const f = new FormData(form);
    const painTouched = form.querySelector('[name=pain]').dataset.touched || e.pain != null || Number(f.get('pain')) > 0;
    const entry = {
      mood: f.get('mood') ? Number(f.get('mood')) : undefined,
      energy: f.get('energy') ? Number(f.get('energy')) : undefined,
      pain: painTouched ? Number(f.get('pain')) : undefined,
      flow: f.get('period') ? Number(f.get('flow') ?? 3) : 0,
      feelings: f.getAll('feelings'),
      symptoms: f.getAll('symptoms'),
      note: f.get('note').trim(),
    };
    Object.keys(entry).forEach((k) => (entry[k] === undefined || entry[k] === '' || (Array.isArray(entry[k]) && !entry[k].length)) && delete entry[k]);
    if (!entry.flow) delete entry.flow;
    const days = new Set(state.data.periodDays);
    if (f.get('period')) days.add(date); else days.delete(date);
    state.data.periodDays = [...days].sort();
    if (Object.keys(entry).length) state.data.entries[date] = entry; else delete state.data.entries[date];
    await persist();
    $sheet.close();
    toast('Gespeichert.');
    go(state.view);
  });
  form.querySelector('[name=pain]').addEventListener('input', (ev) => { ev.target.dataset.touched = '1'; }, { once: true });
  $sheet.showModal();
}

// ---------- Kalender ----------
function renderCalendar() {
  const t = today();
  if (!state.month) state.month = `${t.slice(0, 7)}-01`;
  const m = state.month;
  const prof = profile();
  const first = toDate(m);
  const offset = (first.getUTCDay() + 6) % 7; // Montag zuerst
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const period = new Set(state.data.periodDays);
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push('<span class="cal-empty" aria-hidden="true"></span>');
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = addDays(m, d - 1);
    const st = statusFor(iso, prof, t);
    const cls = ['cal-day'];
    let label = fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' });
    if (period.has(iso)) { cls.push('is-period'); label += ', Periodentag'; }
    else if (isPredictedPeriod(iso, prof, t)) { cls.push('is-predicted'); label += ', Periode erwartet'; }
    if (st && st.fertile && !period.has(iso)) { cls.push('is-fertile'); label += ', fruchtbar'; }
    if (st && st.ovulation && !period.has(iso)) { cls.push('is-ovulation'); label += ', voraussichtlicher Eisprung'; }
    if (state.data.entries[iso]) { cls.push('has-entry'); label += ', Eintrag vorhanden'; }
    if (iso === t) { cls.push('is-today'); label += ', heute'; }
    if (iso > t) cls.push('is-future');
    cells.push(`<button type="button" class="${cls.join(' ')}" data-date="${iso}" aria-label="${label}"><span>${d}</span></button>`);
  }
  const monthName = first.toLocaleDateString('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  $main.innerHTML = `
    <section class="view">
      <div class="cal-head">
        <button class="icon-btn" data-nav="-1" aria-label="Vorheriger Monat">‹</button>
        <h1 class="display small" aria-live="polite">${monthName}</h1>
        <button class="icon-btn" data-nav="1" aria-label="Nächster Monat">›</button>
      </div>
      <div class="cal-grid" role="grid">
        ${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((w) => `<span class="cal-wd" aria-hidden="true">${w}</span>`).join('')}
        ${cells.join('')}
      </div>
      <ul class="legend">
        <li><i class="lg period"></i>Periode</li>
        <li><i class="lg predicted"></i>Periode erwartet</li>
        <li><i class="lg fertile"></i>Fruchtbare Tage</li>
        <li><i class="lg ovulation"></i>Eisprung (geschätzt)</li>
        <li><i class="lg entry"></i>Eintrag</li>
      </ul>
      <p class="hint">Tippe auf einen Tag, um ihn als Periodentag zu markieren oder nachzutragen, wie es dir ging. Prognosen sind Schätzungen und keine Verhütungsmethode.</p>
      ${m !== `${t.slice(0, 7)}-01` ? '<button class="btn ghost" data-nav="0">Zurück zu heute</button>' : ''}
    </section>`;
  $main.onclick = (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      const n = Number(nav.dataset.nav);
      if (n === 0) state.month = `${t.slice(0, 7)}-01`;
      else {
        const d = toDate(state.month);
        d.setUTCMonth(d.getUTCMonth() + n);
        state.month = d.toISOString().slice(0, 10);
      }
      renderCalendar();
      return;
    }
    const day = e.target.closest('.cal-day');
    if (day) {
      if (day.dataset.date > t) { toast('Zukünftige Tage kannst du noch nicht eintragen.'); return; }
      openEntry(day.dataset.date);
    }
  };
}

// ---------- Partner ----------
function renderPartner() {
  const t = today();
  const prof = profile();
  const s = statusFor(t, prof, t);
  const { name, partnerName, partnerDetail } = state.data.settings;
  const entry = state.data.entries[t];
  const msg = s ? partnerMessage({ name, status: s, entry, detail: partnerDetail, extra: state.partnerExtra }) : '';
  const canShare = typeof navigator.share === 'function';
  $main.innerHTML = `
    <section class="view">
      <h1 class="display small">Nachricht an ${esc(partnerName || 'deinen Partner')}</h1>
      <p class="muted">${entry ? 'Basiert auf deinem heutigen Eintrag.' : 'Basiert auf deiner Zyklusphase. Mit einem Eintrag für heute wird sie persönlicher.'}</p>
      ${!entry && s ? `<button class="btn soft" data-act="checkin">Erst eintragen, wie es mir geht</button>` : ''}

      <figure class="bubble">
        <blockquote id="msg">${esc(msg).replaceAll('\n', '<br>') || 'Trag zuerst deine Periode ein.'}</blockquote>
        <figcaption>Vorschau – nichts wird automatisch verschickt.</figcaption>
      </figure>

      <fieldset class="detail-level"><legend>Wie viel möchtest du teilen?</legend>
        <div class="seg-control">
          ${[['minimal', 'Wenig', 'nur wie es dir geht'], ['standard', 'Normal', '+ Zyklusphase'], ['ausfuehrlich', 'Viel', '+ Schmerzstärke & Symptome']]
            .map(([v, l, d]) => `<label><input type="radio" name="detail" value="${v}" ${partnerDetail === v ? 'checked' : ''}><span>${l}<small>${d}</small></span></label>`).join('')}
        </div>
      </fieldset>
      <label class="field"><span>Eigener Zusatz <small>(optional)</small></span><input id="extra" maxlength="200" value="${esc(state.partnerExtra)}" placeholder="z. B. Ich freu mich auf heute Abend"></label>

      <div class="share-row">
        ${canShare ? '<button class="btn primary" data-act="share">Teilen …</button>' : ''}
        <button class="btn ${canShare ? 'ghost' : 'primary'}" data-act="copy">Text kopieren</button>
      </div>

      <article class="panel">
        <h2>Sicher verschicken</h2>
        <p>Wähle im Teilen-Menü <strong>Signal</strong>. Signal verschlüsselt Ende-zu-Ende, ist quelloffen und speichert kaum Metadaten – nur ihr beide könnt die Nachricht lesen.</p>
        <p>Gezeiten selbst schickt nie etwas ab. Du entscheidest jeden Tag, ob und was du teilst. Die Nachricht enthält keine Notizen und nichts, was du nicht oben freigibst.</p>
        <p class="hint">Damit du es nicht vergisst: Unter Einstellungen kannst du eine tägliche Erinnerung in deinen Kalender übernehmen.</p>
      </article>
    </section>`;

  $main.onclick = async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const text = s ? partnerMessage({ name, status: s, entry, detail: state.data.settings.partnerDetail, extra: state.partnerExtra }) : '';
    if (b.dataset.act === 'checkin') openEntry(t);
    if (b.dataset.act === 'copy' && text) {
      try { await navigator.clipboard.writeText(text); toast('Kopiert. Füge den Text in Signal ein.'); }
      catch { toast('Kopieren nicht möglich – markiere den Text und kopiere ihn von Hand.'); }
    }
    if (b.dataset.act === 'share' && text) {
      try { await navigator.share({ text }); } catch { /* abgebrochen */ }
    }
  };
  $main.onchange = async (e) => {
    if (e.target.name === 'detail') {
      state.data.settings.partnerDetail = e.target.value;
      await persist();
      renderPartner();
    }
  };
  document.getElementById('extra').addEventListener('input', (e) => {
    state.partnerExtra = e.target.value;
    const text = s ? partnerMessage({ name, status: s, entry, detail: state.data.settings.partnerDetail, extra: state.partnerExtra }) : '';
    document.getElementById('msg').innerHTML = esc(text).replaceAll('\n', '<br>');
  });
}

// ---------- Muster ----------
function renderPatterns() {
  const t = today();
  const prof = profile();
  const lengths = cycleLengths(prof.periods).slice(-12);
  const pattern = personalPattern(state.data.entries, prof, t);
  const entryCount = Object.keys(state.data.entries).length;
  const vals = lengths.map((c) => c.length);
  const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  const spread = vals.length >= 2 ? Math.max(...vals) - Math.min(...vals) : null;

  $main.innerHTML = `
    <section class="view">
      <h1 class="display small">Deine Muster</h1>
      <div class="stats">
        <div><span class="stat">${avg ?? prof.cycleLength}</span><span class="stat-label">Tage Zyklus im Schnitt${avg ? '' : ' (Angabe)'}</span></div>
        <div><span class="stat">${prof.periodLength}</span><span class="stat-label">Tage Periode im Schnitt</span></div>
        <div><span class="stat">${spread ?? '–'}</span><span class="stat-label">Tage Schwankung</span></div>
      </div>
      <p class="hint">Üblich sind 24–38 Tage pro Zyklus und eine Schwankung bis etwa 9 Tage (FIGO).</p>

      <article class="panel">
        <h2>Zykluslängen</h2>
        ${lengths.length ? lengthChart(lengths) : '<p class="muted">Sobald zwei Perioden eingetragen sind, erscheint hier der Verlauf.</p>'}
      </article>

      <article class="panel">
        <h2>Wie es dir in den Phasen geht</h2>
        ${entryCount < 5 ? `<p class="muted">Noch ${plural(5 - entryCount, 'Eintrag', 'Einträge')}, dann zeigt Gezeiten erste Muster.</p>` : phaseTable(pattern)}
      </article>

      ${hintsBlock(prof)}

      <article class="panel">
        <h2>Für deinen Arzttermin</h2>
        <p>Ein Bericht mit Zyklusverlauf und Symptomtagebuch. Speichere ihn als PDF oder drucke ihn aus – er wird nur auf deinem Gerät erstellt.</p>
        <button class="btn ghost" data-act="report">Bericht erstellen</button>
      </article>
    </section>`;
  $main.onclick = (e) => {
    if (e.target.closest('[data-act="report"]')) printReport();
  };
}

function lengthChart(lengths) {
  const W = 320, H = 150, padL = 26, padB = 22, top = 10;
  const maxV = Math.max(40, ...lengths.map((c) => c.length));
  const n = lengths.length;
  const band = (W - padL) / n;
  const bw = Math.min(26, band - 6);
  const y = (v) => top + (H - padB - top) * (1 - v / maxV);
  const grid = [0, 20, 40].filter((v) => v <= maxV).map((v) => `<line class="grid" x1="${padL}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${padL - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const normal = `<rect class="normal-band" x="${padL}" width="${W - padL}" y="${y(38)}" height="${y(24) - y(38)}"/>`;
  const bars = lengths.map((c, i) => {
    const x = padL + i * band + (band - bw) / 2;
    const h = y(0) - y(c.length);
    const label = `Zyklus ab ${fmt(c.start)}: ${c.length} Tage`;
    return `<g class="bar-g" tabindex="0" aria-label="${label}"><title>${label}</title>
      <rect class="hit" x="${padL + i * band}" y="${top}" width="${band}" height="${H - padB - top}"/>
      <path class="bar" d="M${x} ${y(0)}V${y(c.length) + 4}q0 -4 4 -4h${bw - 8}q4 0 4 4V${y(0)}z"/>
      ${i === n - 1 || n <= 6 ? `<text class="val" x="${x + bw / 2}" y="${y(c.length) - 5}" text-anchor="middle">${c.length}</text>` : ''}
      <text class="axis" x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${fmt(c.start, { month: 'short' }).replace('.', '')}</text></g>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Zykluslängen der letzten ${n} Zyklen">${normal}${grid}${bars}</svg>
    <p class="hint"><i class="lg normal"></i> heller Bereich: übliche Länge 24–38 Tage</p>
    <details><summary>Als Tabelle</summary><table class="data"><thead><tr><th>Beginn</th><th>Länge</th></tr></thead><tbody>
      ${lengths.map((c) => `<tr><td>${fmt(c.start, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td>${c.length} Tage</td></tr>`).join('')}
    </tbody></table></details>`;
}

function phaseTable(pattern) {
  const num = (v, max) => (v == null ? '–' : `${String(v).replace('.', ',')}<small>/${max}</small>`);
  return `<table class="data phases">
    <thead><tr><th>Phase</th><th>Stimmung</th><th>Energie</th><th>Schmerz</th></tr></thead>
    <tbody>${PHASES.map((p) => {
      const x = pattern[p];
      return `<tr data-phase="${p}"><th scope="row"><i class="dot"></i>${PHASE_INFO[p].short}<small>${x.n} Tage</small></th><td>${num(x.mood, 5)}</td><td>${num(x.energy, 5)}</td><td>${num(x.pain, 10)}</td></tr>`;
    }).join('')}</tbody></table>
    ${PHASES.filter((p) => pattern[p].symptoms.length).map((p) => `<p class="sym-line"><strong>${PHASE_INFO[p].short}:</strong> ${pattern[p].symptoms.map(([s, r]) => `${esc(s)} (${Math.round(r * 100)} %)`).join(', ')}</p>`).join('')}`;
}

function printReport() {
  const t = today();
  const prof = profile();
  const lengths = cycleLengths(prof.periods);
  const entries = Object.entries(state.data.entries).filter(([d]) => d >= addDays(t, -120)).sort(([a], [b]) => a.localeCompare(b));
  const $r = document.getElementById('report');
  $r.innerHTML = `
    <h1>Zyklusbericht</h1>
    <p>${esc(state.data.settings.name)} · erstellt am ${fmt(t, { day: 'numeric', month: 'long', year: 'numeric' })} mit Gezeiten (lokal, ohne Server)</p>
    <h2>Übersicht</h2>
    <p>Durchschnittliche Zykluslänge: ${prof.cycleLength} Tage (aus ${prof.basedOnCycles} Zyklen) · Periodendauer: ${prof.periodLength} Tage</p>
    <h2>Perioden</h2>
    <table><thead><tr><th>Beginn</th><th>Ende</th><th>Dauer</th><th>Zykluslänge</th></tr></thead><tbody>
      ${prof.periods.map((p) => {
        const c = lengths.find((l) => l.start === p.start);
        return `<tr><td>${fmt(p.start, { day: '2-digit', month: '2-digit', year: 'numeric' })}</td><td>${fmt(p.end, { day: '2-digit', month: '2-digit', year: 'numeric' })}</td><td>${p.length} T.</td><td>${c ? `${c.length} T.` : '–'}</td></tr>`;
      }).join('')}
    </tbody></table>
    <h2>Symptomtagebuch (letzte 120 Tage)</h2>
    <table><thead><tr><th>Datum</th><th>ZT</th><th>Stimmung</th><th>Energie</th><th>Schmerz</th><th>Blutung</th><th>Gefühle / Symptome</th></tr></thead><tbody>
      ${entries.map(([d, e]) => {
        const s = statusFor(d, prof, t);
        return `<tr><td>${fmt(d, { day: '2-digit', month: '2-digit' })}</td><td>${s?.cycleDay ?? ''}</td><td>${e.mood ?? ''}</td><td>${e.energy ?? ''}</td><td>${e.pain ?? ''}</td><td>${e.flow ? FLOW[e.flow] : ''}</td><td>${esc([...(e.feelings ?? []), ...(e.symptoms ?? [])].join(', '))}</td></tr>`;
      }).join('')}
    </tbody></table>
    <p class="small">Skalen: Stimmung und Energie 1–5, Schmerz 0–10. ZT = Zyklustag. Selbst erfasste Daten, keine Diagnose.</p>`;
  window.print();
}

// ---------- Wissen ----------
function renderKnowledge() {
  const srcList = (keys) => `<ol class="sources">${keys.map((k) => `<li>${esc(SOURCES[k])}</li>`).join('')}</ol>`;
  $main.innerHTML = `
    <section class="view">
      <h1 class="display small">Dein Zyklus, erklärt</h1>
      <article class="panel research">
        <h2>${RESEARCH_NOTE.title}</h2>
        <ul>${RESEARCH_NOTE.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        <details><summary>Quellen</summary>${srcList(RESEARCH_NOTE.sources)}</details>
      </article>
      ${PHASES.map((p) => {
        const i = PHASE_INFO[p];
        return `<article class="panel phase-card" data-phase="${p}">
          <h2><i class="dot"></i>${esc(i.name)}</h2>
          <p>${esc(i.hormones)}</p>
          <dl class="tendency">
            <div><dt>Energie</dt><dd>${esc(i.tendency.energy)}</dd></div>
            <div><dt>Stimmung</dt><dd>${esc(i.tendency.mood)}</dd></div>
            <div><dt>Körper</dt><dd>${esc(i.tendency.pain)}</dd></div>
          </dl>
          <p class="muted">Häufig: ${i.body.map(esc).join(', ')}</p>
          <details><summary>Was guttun kann</summary><ul class="care">${i.care.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></details>
          <details><summary>Quellen</summary>${srcList(i.sources)}</details>
        </article>`;
      }).join('')}
      <p class="hint">Gezeiten ist kein Medizinprodukt und keine Verhütungsmethode. Bei starken Schmerzen, sehr starker Blutung oder großer Unsicherheit: ab zur Frauenärztin.</p>
    </section>`;
  $main.onclick = null;
}

// ---------- Einstellungen ----------
function openSettings() {
  const s = state.data.settings;
  $sheet.innerHTML = `
    <form method="dialog" class="settings" id="settings-form">
      <header class="sheet-head"><h2 id="sheet-title">Einstellungen</h2><button class="icon-btn" value="cancel" formnovalidatearia-label="Schließen">✕</button></header>
      <fieldset><legend>Über dich</legend>
        <label class="field"><span>Dein Name</span><input name="name" value="${esc(s.name)}" maxlength="40" required></label>
        <label class="field"><span>Name deines Partners</span><input name="partnerName" value="${esc(s.partnerName)}" maxlength="40"></label>
        <div class="row2">
          <label class="field"><span>Zyklus (Startwert)</span><span class="unit"><input name="cycleLength" type="number" min="18" max="50" value="${s.cycleLength}"> Tage</span></label>
          <label class="field"><span>Periode (Startwert)</span><span class="unit"><input name="periodLength" type="number" min="2" max="10" value="${s.periodLength}"> Tage</span></label>
        </div>
        <p class="hint">Sobald zwei Zyklen eingetragen sind, rechnet Gezeiten mit deinen echten Durchschnittswerten.</p>
        <label class="field"><span>Darstellung</span>
          <select name="theme">${[['auto', 'wie das Gerät'], ['light', 'hell'], ['dark', 'dunkel']].map(([v, l]) => `<option value="${v}" ${s.theme === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        </label>
        <button class="btn primary" type="submit" value="save">Speichern</button>
      </fieldset>

      <fieldset><legend>PIN-Sperre</legend>
        <p class="muted">${state.secret ? 'Aktiv. Deine Daten sind mit AES-256 verschlüsselt.' : 'Aus. Mit PIN werden deine Daten verschlüsselt gespeichert – ohne PIN kann sie niemand lesen.'}</p>
        <p class="hint">Wichtig: Eine vergessene PIN lässt sich nicht zurücksetzen. Mach vorher ein Backup.</p>
        <div class="btn-row">
          <button class="btn ghost" type="button" data-act="set-pin">${state.secret ? 'PIN ändern' : 'PIN festlegen'}</button>
          ${state.secret ? '<button class="btn ghost" type="button" data-act="remove-pin">PIN entfernen</button>' : ''}
          ${state.secret ? '<button class="btn ghost" type="button" data-act="lock">Jetzt sperren</button>' : ''}
        </div>
      </fieldset>

      <fieldset><legend>Tägliche Erinnerung</legend>
        <p class="muted">Gezeiten hat keinen Server, der dich erinnern könnte. Lade stattdessen einen täglichen Termin in deinen Kalender – mit neutralem Titel, ohne Gesundheitsdaten.</p>
        <div class="btn-row">
          <label class="field inline"><span>Uhrzeit</span><input type="time" name="reminderTime" value="${s.reminderTime}"></label>
          <button class="btn ghost" type="button" data-act="ics">Erinnerung herunterladen</button>
        </div>
      </fieldset>

      <fieldset><legend>Deine Daten</legend>
        <p class="muted">${plural(state.data.periodDays.length, 'Periodentag', 'Periodentage')}, ${plural(Object.keys(state.data.entries).length, 'Eintrag', 'Einträge')}. Alles liegt nur auf diesem Gerät.</p>
        <div class="btn-row">
          <button class="btn ghost" type="button" data-act="export">Backup speichern${state.secret ? ' (verschlüsselt)' : ''}</button>
          <label class="btn ghost file-btn">Backup laden<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        </div>
        <button class="btn ghost danger" type="button" data-act="wipe">Alle Daten löschen</button>
      </fieldset>
      <p class="hint">Gezeiten · kein Medizinprodukt, keine Verhütungsmethode · keine Werbung, kein Tracking, keine Weitergabe.</p>
    </form>`;
  const form = document.getElementById('settings-form');
  form.addEventListener('submit', async (ev) => {
    if (ev.submitter?.value !== 'save') return;
    ev.preventDefault();
    const f = new FormData(form);
    Object.assign(s, {
      name: f.get('name').trim(),
      partnerName: f.get('partnerName').trim(),
      cycleLength: clamp(Number(f.get('cycleLength')), 18, 50),
      periodLength: clamp(Number(f.get('periodLength')), 2, 10),
      theme: f.get('theme'),
      reminderTime: f.get('reminderTime') || s.reminderTime,
    });
    await persist();
    applyTheme();
    $sheet.close();
    toast('Einstellungen gespeichert.');
    go(state.view);
  });
  form.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'set-pin') {
      const pin = await askPin('Neue PIN (mindestens 4 Ziffern)', true);
      if (!pin) return openSettings();
      state.secret = await store.deriveKey(pin);
      await persist();
      toast('PIN gesetzt. Deine Daten sind jetzt verschlüsselt.');
      openSettings();
    }
    if (act === 'remove-pin') {
      state.secret = null;
      await persist();
      toast('PIN entfernt.');
      openSettings();
    }
    if (act === 'lock') location.reload();
    if (act === 'ics') {
      s.reminderTime = form.querySelector('[name=reminderTime]').value || s.reminderTime;
      await persist();
      download('gezeiten-erinnerung.ics', reminderICS(s.reminderTime), 'text/calendar');
      toast('Öffne die Datei, um den Termin in deinen Kalender zu übernehmen.');
    }
    if (act === 'export') {
      const payload = state.secret ? await store.encrypt(state.data, state.secret) : { app: 'gezeiten', encrypted: false, data: state.data };
      download(`gezeiten-backup-${today()}.json`, JSON.stringify(payload), 'application/json');
    }
    if (act === 'wipe') {
      if (!confirm('Wirklich alle Daten auf diesem Gerät löschen? Das lässt sich nicht rückgängig machen.')) return;
      store.wipe();
      $sheet.close();
      location.hash = '';
      location.reload();
    }
  });
  form.querySelector('[data-act="import"]').addEventListener('change', async (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    try {
      const payload = JSON.parse(await file.text());
      if (payload.app !== 'gezeiten') throw new Error('Keine Gezeiten-Datei.');
      let data;
      if (payload.encrypted) {
        const pin = await askPin('PIN des Backups');
        if (!pin) return openSettings();
        const res = await store.decryptWithPin(payload, pin);
        data = res.data;
        state.secret = res.secret; // Backup-PIN wird zur App-PIN
      } else {
        data = store.migrate(payload.data);
      }
      if (!confirm('Backup laden? Die aktuellen Daten auf diesem Gerät werden ersetzt.')) return openSettings();
      state.data = data;
      await persist();
      $sheet.close();
      applyTheme();
      toast('Backup geladen.');
      start();
    } catch (err) {
      toast(err?.name === 'OperationError' ? 'Die PIN passt nicht zu diesem Backup.' : 'Diese Datei konnte nicht gelesen werden.');
    }
  });
  if (!$sheet.open) $sheet.showModal();
}

function askPin(title, confirmTwice = false) {
  return new Promise((resolve) => {
    $sheet.innerHTML = `
      <form method="dialog" class="pin-form" id="pin-form" autocomplete="off">
        <header class="sheet-head"><h2 id="sheet-title">${esc(title)}</h2><button class="icon-btn" value="cancel" formnovalidatearia-label="Abbrechen">✕</button></header>
        <label class="field"><span>PIN</span><input name="p1" type="password" inputmode="numeric" minlength="4" maxlength="32" required autofocus autocomplete="new-password"></label>
        ${confirmTwice ? '<label class="field"><span>PIN wiederholen</span><input name="p2" type="password" inputmode="numeric" minlength="4" maxlength="32" required autocomplete="new-password"></label>' : ''}
        <p class="error" id="pin-err" role="alert"></p>
        <button class="btn primary" type="submit" value="ok">Weiter</button>
      </form>`;
    const form = document.getElementById('pin-form');
    form.addEventListener('submit', (ev) => {
      if (ev.submitter?.value !== 'ok') { resolve(null); return; }
      ev.preventDefault();
      const p1 = form.p1.value;
      if (confirmTwice && p1 !== form.p2.value) { document.getElementById('pin-err').textContent = 'Die beiden PINs sind verschieden.'; return; }
      resolve(p1);
    });
    $sheet.addEventListener('close', () => resolve(null), { once: true });
    if (!$sheet.open) $sheet.showModal();
  });
}

function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo)); }

function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function reminderICS(time) {
  const [h, m] = time.split(':');
  const start = today().replaceAll('-', '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gezeiten//DE', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:gezeiten-reminder-${start}@local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}T${h}${m}00`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Kurz innehalten',
    'DESCRIPTION:Tagebuch-Eintrag in Gezeiten.',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Kurz innehalten', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

// ---------- Beispieldaten ----------
function demoData() {
  const d = store.emptyData();
  d.settings.name = 'Lena';
  d.settings.partnerName = 'Jonas';
  d.onboarded = true;
  const t = today();
  const lens = [29, 27, 30, 28];
  let start = addDays(t, -(lens.reduce((a, b) => a + b, 0) + 9));
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let c = 0; c <= lens.length; c++) {
    const plen = 4 + (c % 2);
    for (let i = 0; i < plen; i++) {
      const day = addDays(start, i);
      if (day > t) break;
      d.periodDays.push(day);
    }
    const cycleLen = lens[c] ?? 40;
    for (let i = 0; i < cycleLen; i++) {
      const day = addDays(start, i);
      if (day > t) break;
      if (rnd() < 0.35) continue; // nicht jeden Tag eingetragen
      const late = i >= cycleLen - 6;
      const period = i < plen;
      const peak = i >= 11 && i <= 16;
      const e = {
        mood: clamp(Math.round((late ? 2.2 : peak ? 4.4 : period ? 3 : 3.8) + (rnd() - 0.5)), 1, 5),
        energy: clamp(Math.round((late ? 2.3 : peak ? 4.6 : period ? 2.2 : 3.6) + (rnd() - 0.5)), 1, 5),
        pain: period ? clamp(Math.round((i < 2 ? 7 : 3) + (rnd() * 2 - 1)), 0, 10) : late ? Math.round(rnd() * 3) : 0,
      };
      if (period) e.flow = i < 2 ? 4 : i < 3 ? 3 : 2;
      const f = [];
      if (late && rnd() < 0.7) f.push(rnd() < 0.5 ? 'gereizt' : 'angespannt');
      if (late && rnd() < 0.4) f.push('sensibel');
      if (peak && rnd() < 0.6) f.push('voller Energie');
      if (!late && !period && rnd() < 0.3) f.push('glücklich');
      if (f.length) e.feelings = f;
      const sy = [];
      if (period && i < 2) sy.push('Krämpfe');
      if (late && rnd() < 0.5) sy.push('Brustspannen');
      if (late && rnd() < 0.4) sy.push('Heißhunger');
      if (period && rnd() < 0.5) sy.push('müde');
      if (sy.length) e.symptoms = sy;
      d.entries[day] = e;
    }
    start = addDays(start, cycleLen);
  }
  return d;
}

boot();
