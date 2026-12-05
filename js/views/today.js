// Startseite „Heute“: Zyklusstand, Woche, Befinden, Phase, Partner, Ausblick.
import { addDays, statusFor, phaseForDay, ovulationDay, outlook, personalPattern, healthHints, pmddSignal, isPredictedPeriod } from '../cycle.js';
import { PHASE_INFO, MOODS } from '../science.js';
import { partnerMessage } from '../messages.js';
import { state, today, profile, go, rerender, startPeriod, endPeriod, periodRunning } from '../state.js';
import { esc, fmt, num, plural, greeting, toast, initial, icon } from '../ui.js';
import { openEntry } from './entry.js';

export function renderToday(main) {
  const t = today();
  const prof = profile();
  const s = statusFor(t, prof, t);
  const { name, partnerName } = state.data.settings;
  const head = `<div class="greeting"><h1>${greeting()}, ${esc(name)}</h1><p>${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>`;

  if (!s || s.stale) {
    main.innerHTML = `
      <section class="view">
        ${head}
        <article class="card">
          <div class="card-head"><h2>${icon('calendar')}${s ? 'Daten nicht mehr aktuell' : 'Periode eintragen'}</h2></div>
          <p class="ink2">${s
            ? `Deine letzte eingetragene Periode liegt ${plural(s.cycleDay - 1, 'Tag', 'Tage')} zurück. Trag die letzte Periode im Kalender nach, damit die Vorhersagen wieder stimmen.`
            : 'Trag den ersten Tag deiner letzten Periode ein, damit Gezeiten rechnen kann.'}</p>
          <div class="btn-row" style="margin-top:14px">
            <button class="btn rose" data-act="period-start">${icon('drop')}Periode hat heute begonnen</button>
            <button class="btn" data-act="calendar">Im Kalender nachtragen</button>
          </div>
        </article>
      </section>`;
    bind(main);
    return;
  }

  const info = PHASE_INFO[s.phase];
  const patterns = personalPattern(state.data.entries, prof, t);
  const entry = state.data.entries[t];

  main.innerHTML = `
    <section class="view">
      ${head}
      <div class="cols">
        <div>
          ${hero(s, prof, info, t)}
          <article class="card flush">${weekStrip(t, prof)}</article>
          <div class="group">
            <div class="group-title">Befinden</div>
            ${entry ? entrySummary(entry) : moodQuick()}
          </div>
          ${periodCard(s)}
        </div>
        <div>
          ${phaseGroup(info, patterns[s.phase], s)}
          ${partnerTeaser(s, entry, partnerName)}
          ${outlookCard(t, prof, patterns)}
          ${hintsCard(prof)}
        </div>
      </div>
    </section>`;
  bind(main);
}

function bind(main) {
  main.onclick = async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'mood') openEntry(today(), { mood: Number(b.dataset.v) });
    if (act === 'entry') openEntry(today());
    if (act === 'calendar') go('kalender');
    if (act === 'partner') go('partner');
    if (act === 'day') { state.calSelected = b.dataset.date; state.calMonth = `${b.dataset.date.slice(0, 7)}-01`; go('kalender'); }
    if (act === 'period-start') { await startPeriod(); toast('Periodenbeginn eingetragen'); rerender(); }
    if (act === 'period-end') { await endPeriod(); toast('Ende der Periode eingetragen'); rerender(); }
  };
}

// ---------- Zyklusring ----------

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [+(cx + r * Math.cos(rad)).toFixed(2), +(cy + r * Math.sin(rad)).toFixed(2)];
}
function arc(cx, cy, r, a0, a1) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

function ringSvg(s, prof) {
  const len = Math.max(prof.cycleLength, s.cycleDay);
  const c = 64, r = 54, gap = 2.4;
  // Abschnitte nach Phase und nach vergangen/kommend
  const parts = [];
  for (let d = 1; d <= len; d++) {
    const ph = s.overdue && d > prof.cycleLength ? 'praemenstruell' : phaseForDay(d, prof);
    const future = d > s.cycleDay;
    const p = parts.at(-1);
    if (p && p.phase === ph && p.future === future) p.to = d; else parts.push({ phase: ph, future, from: d, to: d });
  }
  const arcs = parts.map((p) => {
    const a0 = ((p.from - 1) / len) * 360 + gap / 2;
    const a1 = (p.to / len) * 360 - gap / 2;
    return `<path class="seg-arc p-${p.phase}${p.future ? ' future' : ''}" d="${arc(c, c, r, a0, Math.max(a1, a0 + .2))}"/>`;
  }).join('');
  const [dx, dy] = polar(c, c, r, ((s.cycleDay - .5) / len) * 360);
  return `<svg viewBox="0 0 128 128" role="img" aria-label="Zyklustag ${s.cycleDay} von etwa ${prof.cycleLength}">${arcs}<circle class="ring-dot" cx="${dx}" cy="${dy}" r="6.5"/></svg>`;
}

function hero(s, prof, info, t) {
  let next;
  if (s.overdue) next = `${plural(s.overdue, 'Tag', 'Tage')} überfällig`;
  else if (s.daysUntilNextPeriod === 0) next = 'heute erwartet';
  else next = `in ${plural(s.daysUntilNextPeriod, 'Tag', 'Tagen')}, ${fmt(s.nextPeriodStart, { day: 'numeric', month: 'short' })}`;

  let fertile;
  const ovDate = addDays(s.cycleStart, ovulationDay(prof) - 1);
  if (s.overdue) fertile = 'keine Prognose';
  else if (s.ovulation) fertile = 'Eisprung wahrscheinlich heute';
  else if (s.fertile) fertile = 'fruchtbares Fenster';
  else if (ovDate > t) fertile = `Eisprung ca. ${fmt(ovDate, { day: 'numeric', month: 'short' })}`;
  else fertile = 'niedrig';

  return `
    <article class="card hero" data-phase="${s.phase}">
      <div class="hero-main">
        <div class="hero-ring">
          ${ringSvg(s, prof)}
          <div class="ring-text" aria-hidden="true"><span class="lbl">Tag</span><span class="num">${s.cycleDay}</span><span class="of">von ~${prof.cycleLength}</span></div>
        </div>
        <div class="hero-text">
          <span class="phase-label">${icon(`phase-${s.phase}`)}${esc(info.name)}</span>
          <h2>${esc(info.headline)}</h2>
          <p>${esc(info.intro)}</p>
        </div>
      </div>
      <div class="hero-facts">
        <div><span class="k">Nächste Periode</span><span class="v">${next}</span></div>
        <div><span class="k">Fruchtbarkeit</span><span class="v">${fertile}</span></div>
      </div>
    </article>`;
}

function weekStrip(t, prof) {
  const days = [];
  for (let i = -3; i <= 3; i++) {
    const d = addDays(t, i);
    const st = statusFor(d, prof, t);
    const cls = [];
    if (state.data.periodDays.includes(d) && d <= t) cls.push('is-period');
    else if (state.data.periodDays.includes(d) || isPredictedPeriod(d, prof, t)) cls.push('is-predicted');
    if (d === t) cls.push('is-today');
    const label = `${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}${st ? `, ${PHASE_INFO[st.phase].name}` : ''}`;
    days.push(`<button type="button" class="${cls.join(' ')}" data-act="day" data-date="${d}" data-phase="${st?.phase ?? ''}" aria-label="${label}">
      <span class="wd">${d === t ? 'Heute' : fmt(d, { weekday: 'short' }).replace('.', '')}</span>
      <span class="dn">${Number(d.slice(8))}</span>
      <span class="mk"></span>
    </button>`);
  }
  return `<div class="week">${days.join('')}</div>`;
}

function moodQuick() {
  return `<article class="card">
    <p class="ink2" style="margin-bottom:12px">Wie fühlst du dich heute?</p>
    <div class="mood-row">
      ${MOODS.map((m) => `<button type="button" class="mood-btn" data-act="mood" data-v="${m.value}">${icon(m.icon)}<span class="tx">${m.label}</span></button>`).join('')}
    </div>
  </article>`;
}

function entrySummary(e) {
  const mood = MOODS.find((m) => m.value === e.mood);
  const facts = [];
  if (e.energy) facts.push(`${icon('energy')}Energie ${e.energy}/5`);
  if (typeof e.pain === 'number') facts.push(`${icon('pain')}Schmerz ${e.pain}/10`);
  if (e.sleep) facts.push(`${icon('sleep')}Schlaf ${['', 'schlecht', 'okay', 'erholsam'][e.sleep]}`);
  const tags = [...(e.feelings ?? []), ...(e.symptoms ?? [])];
  return `<article class="card">
    <div class="entry-summary">
      <span class="big">${icon(mood ? mood.icon : 'note')}</span>
      <div><strong>${mood ? `Stimmung: ${mood.label}` : 'Eintrag gespeichert'}</strong>${facts.length ? `<div class="facts">${facts.map((f) => `<span>${f}</span>`).join('')}</div>` : ''}</div>
      <button class="link-btn" data-act="entry">Ändern</button>
    </div>
    ${tags.length ? `<div class="chips" style="margin-top:12px">${tags.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
  </article>`;
}

function periodCard(s) {
  if (periodRunning()) {
    const run = state.data.periodDays.filter((d) => d >= s.cycleStart && d <= today()).length;
    return `<article class="card flush" data-phase="menstruation"><div class="row">
      <span class="row-icon phase">${icon('drop')}</span>
      <div class="row-main"><strong>Periode, Tag ${run}</strong><span>Die nächsten Tage sind vorgemerkt.</span></div>
      <button class="btn small" data-act="period-end">Beendet</button>
    </div></article>`;
  }
  const near = s.overdue || s.daysUntilNextPeriod <= 4;
  return `<article class="card flush" data-phase="menstruation"><div class="row">
    <span class="row-icon phase">${icon('drop')}</span>
    <div class="row-main"><strong>${near ? 'Hat deine Periode begonnen?' : 'Periode eintragen'}</strong><span>${near ? 'Die Vorhersage passt sich an.' : 'Falls sie früher beginnt als erwartet.'}</span></div>
    <button class="btn small ${near ? 'rose' : ''}" data-act="period-start">Heute</button>
  </div></article>`;
}

function meter(level) {
  return `<span class="meter" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= level ? 'on' : ''}"></i>`).join('')}</span>`;
}

function phaseGroup(info, own, s) {
  const hasOwn = own.n >= 5;
  const t = info.tiles;
  const energy = hasOwn && own.energy ? { level: Math.round(own.energy), label: `bei dir ${num(own.energy)} von 5`, text: t.energy.text } : t.energy;
  const mood = hasOwn && own.mood ? { level: Math.round(own.mood), label: `bei dir ${num(own.mood)} von 5`, text: t.mood.text } : t.mood;
  const body = hasOwn && own.pain != null ? { level: Math.max(1, Math.round(own.pain / 2)), label: `Schmerz bei dir ${num(own.pain)} von 10`, text: t.body.text } : t.body;
  const row = (ic, title, x) => `<li class="two"><span class="row-icon phase">${icon(ic)}</span><div class="row-main"><span class="row-top"><strong>${title}: ${esc(x.label)}</strong>${meter(x.level)}</span><span>${esc(x.text)}</span></div></li>`;
  const tip = info.care[(s.cycleDay + new Date().getDate()) % info.care.length];
  return `<div class="group" data-phase="${s.phase}">
    <div class="group-title">In dieser Phase <span class="hint">${hasOwn ? `aus ${own.n} eigenen Einträgen` : 'laut Studien'}</span></div>
    <ul class="card flush list">
      ${row('energy', 'Energie', energy)}${row('mood', 'Stimmung', mood)}${row('body', 'Körper', body)}
      <li class="two"><span class="row-icon">${icon(tip.icon)}</span><div class="row-main"><strong>Empfehlung</strong><span>${esc(tip.text)}</span></div></li>
    </ul>
  </div>`;
}

function partnerTeaser(s, entry, partnerName) {
  const st = state.data.settings;
  const msg = partnerMessage({ name: st.name, partnerName, status: s, entry, detail: st.partnerDetail, tone: st.partnerTone });
  const body = msg.split('\n').slice(1).join(' ');
  return `<div class="group">
    <div class="group-title">Partner</div>
    <article class="card flush"><button type="button" class="row" data-act="partner">
      <span class="avatar" aria-hidden="true">${partnerName ? esc(initial(partnerName)) : icon('user')}</span>
      <span class="row-main"><strong>Nachricht für ${esc(partnerName || 'deinen Partner')}</strong><span class="clamp2">${esc(body)}</span></span>
      ${icon('right')}
    </button></article>
  </div>`;
}

const LEVEL_WORD = { 1: 'sehr niedrig', 2: 'eher niedrig', 3: 'mittel', 4: 'eher hoch', 5: 'hoch' };

function outlookCard(t, prof, patterns) {
  const days = outlook(t, prof).slice(1);
  if (!days.length) return '';
  const groups = [];
  for (const d of days) {
    const g = groups.at(-1);
    if (g && g.phase === d.phase) g.to = d; else groups.push({ phase: d.phase, from: d, to: d });
  }
  return `<div class="group">
    <div class="group-title">Bis zur nächsten Periode <span class="hint">${plural(days.length, 'Tag', 'Tage')}</span></div>
    <article class="card">
      <div class="tide" role="img" aria-label="Phasen der kommenden ${days.length} Tage">${days.map((d) => `<span data-phase="${d.phase}"></span>`).join('')}</div>
      <ol class="timeline">
        ${groups.map((g) => {
          const info = PHASE_INFO[g.phase];
          const own = patterns[g.phase];
          const energy = own.n >= 5 && own.energy ? `Energie bei dir meist ${num(own.energy)} von 5` : `Energie ${LEVEL_WORD[info.tiles.energy.level]}`;
          const mood = own.n >= 5 && own.mood ? `Stimmung meist ${num(own.mood)} von 5` : info.tiles.mood.text;
          const range = g.from.date === g.to.date ? fmt(g.from.date) : `${fmt(g.from.date)} bis ${fmt(g.to.date)}`;
          return `<li data-phase="${g.phase}"><span class="rail" aria-hidden="true"></span><div class="tl-body"><span class="when">${range}</span><strong>${esc(info.name)}</strong><p>${esc(energy)}. ${esc(mood)}</p></div></li>`;
        }).join('')}
      </ol>
    </article>
  </div>`;
}

export function hintsCard(prof) {
  const hints = healthHints(prof, state.data.entries);
  if (pmddSignal(state.data.entries, prof, today())) {
    hints.push({ text: 'In mehreren Zyklen war deine Stimmung vor der Periode deutlich schlechter als sonst. Das kann auf PMDS hindeuten und ist gut behandelbar.' });
  }
  if (!hints.length) return '';
  return `<article class="card notice">
    <div class="card-head"><h2>${icon('stethoscope')}Hinweis</h2></div>
    <ul class="hints">${hints.map((h) => `<li>${esc(h.text)}</li>`).join('')}</ul>
    <p class="ink2" style="margin-top:10px">Wenn dich das beschäftigt, sprich mit deiner Frauenärztin. Unter „Einblicke“ kannst du einen Bericht für den Termin erstellen.</p>
  </article>`;
}
