// Kalender: Monatsansicht mit Periode, Prognose, fruchtbaren Tagen und Stimmung; darunter der gewählte Tag.
import { addDays, toDate, statusFor, isPredictedPeriod } from '../cycle.js';
import { PHASE_INFO, MOODS, FLOW } from '../science.js';
import { state, today, profile, rerender, togglePeriodDay } from '../state.js';
import { esc, fmt, fmtLong, ICON, toast } from '../ui.js';
import { openEntry } from './entry.js';

export function renderCalendar(main) {
  const t = today();
  if (!state.calMonth) state.calMonth = `${t.slice(0, 7)}-01`;
  if (!state.calSelected) state.calSelected = t;
  const m = state.calMonth;
  const prof = profile();
  const first = toDate(m);
  const offset = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const period = new Set(state.data.periodDays);

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push('<span class="cal-day is-other" aria-hidden="true"></span>');
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = addDays(m, d - 1);
    const st = statusFor(iso, prof, t);
    const cls = ['cal-day'];
    const bits = [fmtLong(iso)];
    const realPeriod = period.has(iso) && iso <= t;
    if (realPeriod) { cls.push('is-period'); bits.push('Periodentag'); }
    else if (period.has(iso) || isPredictedPeriod(iso, prof, t)) { cls.push('is-predicted'); bits.push('Periode erwartet'); }
    if (st?.fertile && !realPeriod) { cls.push('is-fertile'); bits.push('fruchtbar'); }
    if (st?.ovulation && !realPeriod) { cls.push('is-ovulation'); bits.push('Eisprung wahrscheinlich'); }
    if (iso === t) { cls.push('is-today'); bits.push('heute'); }
    if (iso === state.calSelected) cls.push('is-selected');
    if (iso > t) cls.push('is-future');
    const e = state.data.entries[iso];
    const mood = e?.mood ? MOODS.find((x) => x.value === e.mood).emoji : '';
    if (e) bits.push('mit Eintrag');
    cells.push(`<button type="button" class="${cls.join(' ')}" data-date="${iso}" aria-label="${bits.join(', ')}" aria-pressed="${iso === state.calSelected}"><span class="n">${d}</span>${mood ? `<span class="mood" aria-hidden="true">${mood}</span>` : ''}</button>`);
  }
  const monthName = first.toLocaleDateString('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const isCurrent = m === `${t.slice(0, 7)}-01`;

  main.innerHTML = `
    <section class="view">
      <div class="view-head"><h1>Kalender</h1><p>Tippe auf einen Tag, um ihn anzusehen oder etwas einzutragen.</p></div>
      <div class="cols">
        <div>
          <article class="card cal-card">
            <div class="cal-head">
              <button class="icon-btn plain" data-nav="-1" aria-label="Vorheriger Monat">${ICON.left}</button>
              <h2 aria-live="polite">${monthName}</h2>
              <button class="icon-btn plain" data-nav="1" aria-label="Nächster Monat">${ICON.right}</button>
            </div>
            <div class="cal-grid">
              ${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((w) => `<span class="cal-wd" aria-hidden="true">${w}</span>`).join('')}
              ${cells.join('')}
            </div>
            ${isCurrent ? '' : '<div class="center" style="margin-top:12px"><button class="btn small outline" data-nav="0">Zurück zu heute</button></div>'}
          </article>
          <div class="legend" aria-label="Legende">
            <span><i class="lg period"></i>Periode</span>
            <span><i class="lg predicted"></i>erwartet</span>
            <span><i class="lg fertile"></i>fruchtbar</span>
            <span><i class="lg ovulation"></i>Eisprung</span>
            <span>🙂 Stimmung</span>
          </div>
        </div>
        <div>${dayPanel(state.calSelected, prof, t)}</div>
      </div>
      <p class="hint center">Vorhersagen sind Schätzungen und ersetzen keine Verhütung.</p>
    </section>`;

  main.onclick = async (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      const n = Number(nav.dataset.nav);
      if (n === 0) { state.calMonth = `${t.slice(0, 7)}-01`; state.calSelected = t; }
      else { const d = toDate(state.calMonth); d.setUTCMonth(d.getUTCMonth() + n); state.calMonth = d.toISOString().slice(0, 10); }
      rerender();
      return;
    }
    const day = e.target.closest('.cal-day[data-date]');
    if (day) { state.calSelected = day.dataset.date; rerender(); return; }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const date = state.calSelected;
    if (act.dataset.act === 'edit') openEntry(date);
    if (act.dataset.act === 'toggle-period') {
      const on = !state.data.periodDays.includes(date);
      await togglePeriodDay(date, on);
      toast(on ? 'Als Periodentag markiert' : 'Markierung entfernt');
      rerender();
    }
  };
}

function dayPanel(date, prof, t) {
  const st = statusFor(date, prof, t);
  const e = state.data.entries[date];
  const isPeriod = state.data.periodDays.includes(date);
  const future = date > t;
  const info = st ? PHASE_INFO[st.phase] : null;
  const meta = [];
  if (st) meta.push(`<span class="pill" data-phase="${st.phase}"><span class="dot"></span>${esc(info.name)}</span>`, `<span class="pill">Zyklustag ${st.cycleDay}${st.predicted ? ' (Prognose)' : ''}</span>`);
  if (st?.fertile && !isPeriod) meta.push('<span class="pill" data-phase="ovulation"><span class="dot"></span>fruchtbar</span>');

  let body;
  if (e) {
    const mood = MOODS.find((x) => x.value === e.mood);
    const facts = [
      mood && `${mood.emoji} ${mood.label}`,
      e.energy && `⚡ Energie ${e.energy}/5`,
      typeof e.pain === 'number' && `🌡️ Schmerz ${e.pain}/10`,
      e.flow && `🩸 ${FLOW[e.flow]}`,
    ].filter(Boolean);
    const tags = [...(e.feelings ?? []), ...(e.symptoms ?? [])];
    body = `<div class="chips">${facts.map((f) => `<span class="tag">${esc(f)}</span>`).join('')}${tags.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</div>
      ${e.note ? `<p class="ink2" style="margin-top:12px">„${esc(e.note)}“</p>` : ''}`;
  } else if (future) {
    body = `<p class="ink2">${info ? esc(info.intro) : 'Für diesen Tag gibt es noch keine Prognose.'}</p>`;
  } else {
    body = '<p class="ink2">Für diesen Tag hast du noch nichts eingetragen.</p>';
  }

  return `<article class="card day-panel" data-phase="${st?.phase ?? ''}">
    <div class="dp-head"><h2>${date === t ? 'Heute' : fmtLong(date)}</h2></div>
    ${meta.length ? `<div class="dp-meta">${meta.join('')}</div>` : ''}
    ${body}
    ${future ? '' : `<div class="btn-row" style="margin-top:16px">
      <button class="btn primary" data-act="edit">${e ? 'Eintrag bearbeiten' : 'Eintrag hinzufügen'}</button>
      <button class="btn ${isPeriod ? 'outline' : 'rose'}" data-act="toggle-period">${isPeriod ? 'Kein Periodentag' : '🩸 Periodentag'}</button>
    </div>`}
  </article>`;
}
