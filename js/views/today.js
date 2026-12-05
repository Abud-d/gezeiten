// Startseite „Heute“: Begrüßung, Zyklus-Karte, Woche, Befinden, Tipps, Ausblick.
import { addDays, statusFor, phaseForDay, outlook, personalPattern, healthHints, pmddSignal, isPredictedPeriod } from '../cycle.js';
import { PHASE_INFO, MOODS } from '../science.js';
import { partnerMessage } from '../messages.js';
import { state, today, profile, go, rerender, startPeriod, endPeriod, periodRunning } from '../state.js';
import { esc, fmt, num, plural, greeting, toast, initial } from '../ui.js';
import { openEntry } from './entry.js';

export function renderToday(main) {
  const t = today();
  const prof = profile();
  const s = statusFor(t, prof, t);
  const { name, partnerName } = state.data.settings;

  if (!s || s.stale) {
    main.innerHTML = `
      <section class="view">
        <div class="greeting"><h1>${greeting()}, ${esc(name)} 👋</h1><p>${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
        <article class="card tinted" data-phase="menstruation">
          <div class="card-head"><h2><span class="card-icon">🗓️</span>${s ? 'Lange nichts gehört' : 'Los geht’s'}</h2></div>
          <p>${s ? `Deine letzte eingetragene Periode liegt ${plural(s.cycleDay - 1, 'Tag', 'Tage')} zurück. Trag deine letzte Periode im Kalender nach, damit die Vorhersagen wieder stimmen.` : 'Trag den ersten Tag deiner letzten Periode ein – dann kann Gezeiten für dich rechnen.'}</p>
          <div class="btn-row" style="margin-top:14px">
            <button class="btn rose" data-act="period-start">Meine Periode hat heute begonnen</button>
            <button class="btn outline" data-act="calendar">Im Kalender nachtragen</button>
          </div>
        </article>
      </section>`;
    bind(main);
    return;
  }

  const info = PHASE_INFO[s.phase];
  const patterns = personalPattern(state.data.entries, prof, t);
  const own = patterns[s.phase];
  const entry = state.data.entries[t];

  main.innerHTML = `
    <section class="view">
      <div class="greeting">
        <h1>${greeting()}, ${esc(name)} ${info.emoji}</h1>
        <p>${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>

      <div class="cols">
        <div>
          ${hero(s, prof, info)}
          ${weekStrip(t, prof)}
          ${entry ? entrySummary(entry) : moodQuick(name)}
          ${periodCard(s, prof)}
        </div>
        <div>
          ${tiles(info, own, s.phase)}
          ${tipCard(info, s)}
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
    if (act === 'entry') openEntry(b.dataset.date || today());
    if (act === 'calendar') go('kalender');
    if (act === 'partner') go('partner');
    if (act === 'day') { state.calSelected = b.dataset.date; state.calMonth = `${b.dataset.date.slice(0, 7)}-01`; go('kalender'); }
    if (act === 'period-start') { await startPeriod(); toast('Eingetragen. Gute Besserung, falls es zwickt 💛'); rerender(); }
    if (act === 'period-end') { await endPeriod(); toast('Notiert: Periode vorbei'); rerender(); }
  };
}

// ---------- Bausteine ----------

function ringSvg(s, prof) {
  const len = Math.max(prof.cycleLength, s.cycleDay);
  const size = 150, c = size / 2, r = 62, gap = 7; // gap in Grad
  const groups = [];
  for (let d = 1; d <= len; d++) {
    const ph = s.overdue && d > prof.cycleLength ? 'praemenstruell' : phaseForDay(d, prof);
    const g = groups.at(-1);
    if (g && g.phase === ph) g.to = d; else groups.push({ phase: ph, from: d, to: d });
  }
  const arcs = groups.map((g, i) => {
    const a0 = ((g.from - 1) / len) * 360 + gap / 2;
    const a1 = (g.to / len) * 360 - gap / 2;
    const L = ((a1 - a0) * Math.PI * r) / 180;
    return `<path class="seg-arc p-${g.phase}" style="--i:${i};--len:${L.toFixed(1)}" d="${arc(c, c, r, a0, Math.max(a1, a0 + .1))}"/>`;
  }).join('');
  const ang = ((s.cycleDay - .5) / len) * 360;
  const [dx, dy] = polar(c, c, r, ang);
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Zyklusring: Tag ${s.cycleDay} von etwa ${prof.cycleLength}">
    <circle class="ring-track" cx="${c}" cy="${c}" r="${r}" opacity=".5"/>
    ${arcs}
    <circle class="ring-dot" cx="${dx}" cy="${dy}" r="9"/>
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

function hero(s, prof, info) {
  let next;
  if (s.overdue) next = `Periode ${plural(s.overdue, 'Tag', 'Tage')} später als erwartet`;
  else if (s.daysUntilNextPeriod === 0) next = 'Periode heute erwartet';
  else next = `Periode in ${plural(s.daysUntilNextPeriod, 'Tag', 'Tagen')} · ${fmt(s.nextPeriodStart, { day: 'numeric', month: 'short' })}`;
  return `
    <article class="hero" data-phase="${s.phase}">
      <div class="hero-grid">
        <div class="hero-ring">
          ${ringSvg(s, prof)}
          <div class="ring-text" aria-hidden="true"><span class="lbl">Tag</span><span class="num">${s.cycleDay}</span></div>
        </div>
        <div class="hero-text">
          <span class="phase-badge"><span class="dot"></span>${esc(info.name)}</span>
          <h2>${esc(info.headline)}</h2>
          <p>${esc(info.intro)}</p>
        </div>
      </div>
      <div class="hero-facts">
        <span class="pill" data-phase="menstruation"><span class="dot"></span>${next}</span>
        ${s.fertile ? `<span class="pill" data-phase="ovulation"><span class="dot"></span>${s.ovulation ? 'Eisprung wahrscheinlich' : 'Fruchtbare Tage'}</span>` : ''}
      </div>
      <svg class="hero-wave" viewBox="0 0 400 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26c50-18 100-18 150 0s100 18 150 0 70-14 100-6V46H0z"/></svg>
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
  return `<article class="card" style="padding:14px 12px"><div class="week">${days.join('')}</div></article>`;
}

function moodQuick(name) {
  return `
    <article class="card">
      <div class="card-head"><h2>Wie fühlst du dich heute?</h2></div>
      <div class="mood-row">
        ${MOODS.map((m) => `<button type="button" class="mood-btn" data-act="mood" data-v="${m.value}" aria-label="${m.label}"><span class="em">${m.emoji}</span><span class="tx">${m.label}</span></button>`).join('')}
      </div>
      <p class="hint" style="margin:12px 0 0">Ein Tipp genügt – danach kannst du Energie, Schmerzen und mehr ergänzen, ${esc(name)}.</p>
    </article>`;
}

function entrySummary(e) {
  const mood = MOODS.find((m) => m.value === e.mood);
  const facts = [];
  if (e.energy) facts.push(`⚡ Energie ${e.energy}/5`);
  if (typeof e.pain === 'number') facts.push(`🌡️ Schmerz ${e.pain}/10`);
  if (e.sleep) facts.push(`😴 Schlaf ${['', 'schlecht', 'okay', 'erholsam'][e.sleep]}`);
  const tags = [...(e.feelings ?? []), ...(e.symptoms ?? [])];
  return `
    <article class="card">
      <div class="card-head"><h2>Dein Tag</h2><button class="link-btn" data-act="entry">Bearbeiten</button></div>
      <div class="entry-summary">
        <span class="big-emoji" aria-hidden="true">${mood ? mood.emoji : '📝'}</span>
        <div>
          <strong>${mood ? `Du fühlst dich ${mood.label}` : 'Eintrag gespeichert'}</strong>
          ${facts.length ? `<div class="facts">${facts.map((f) => `<span>${f}</span>`).join('')}</div>` : ''}
        </div>
      </div>
      ${tags.length ? `<div class="chips" style="margin-top:14px">${tags.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
    </article>`;
}

function periodCard(s) {
  if (periodRunning()) {
    const run = state.data.periodDays.filter((d) => d >= s.cycleStart && d <= today()).length;
    return `<article class="card tinted period-card" data-phase="menstruation">
      <div class="txt"><strong>🩸 Periode · Tag ${run}</strong><span class="ink2">Gezeiten hat die nächsten Tage vorgemerkt.</span></div>
      <button class="btn small" data-act="period-end">Ist vorbei</button>
    </article>`;
  }
  const near = s.overdue || s.daysUntilNextPeriod <= 4;
  return `<article class="card ${near ? 'tinted' : ''} period-card" data-phase="menstruation">
    <div class="txt"><strong>${near ? 'Hat deine Periode begonnen?' : 'Periode eintragen'}</strong><span class="ink2">${near ? 'Ein Tipp – und die Vorhersage passt sich an.' : 'Falls sie früher kommt als gedacht.'}</span></div>
    <button class="btn ${near ? 'rose' : 'outline'} small" data-act="period-start">Heute begonnen</button>
  </article>`;
}

function meter(level) {
  return `<span class="meter" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= level ? 'on' : ''}"></i>`).join('')}</span>`;
}

function tiles(info, own, phase) {
  const hasOwn = own.n >= 5;
  const t = info.tiles;
  const energy = hasOwn && own.energy ? { level: Math.round(own.energy), label: `bei dir ${num(own.energy)}/5`, text: t.energy.text } : t.energy;
  const mood = hasOwn && own.mood ? { level: Math.round(own.mood), label: `bei dir ${num(own.mood)}/5`, text: t.mood.text } : t.mood;
  const body = hasOwn && own.pain != null ? { level: Math.max(1, Math.round(own.pain / 2)), label: `Schmerz bei dir ${num(own.pain)}/10`, text: t.body.text } : t.body;
  const tile = (icon, title, x) => `<div class="tile" data-phase="${phase}"><span class="ti" aria-hidden="true">${icon}</span><span class="tl">${title}</span><span class="tv">${esc(x.label)}</span>${meter(x.level)}<p>${esc(x.text)}</p></div>`;
  return `<div>
    <div class="card-head" style="margin:0 4px 10px"><h2>Heute typisch</h2><span class="hint">${hasOwn ? `aus ${own.n} deiner Einträge` : 'laut Studien'}</span></div>
    <div class="tiles">${tile('⚡', 'Energie', energy)}${tile('💭', 'Stimmung', mood)}${tile('🌿', 'Körper', body)}</div>
  </div>`;
}

function tipCard(info, s) {
  const tip = info.care[(s.cycleDay + new Date().getDate()) % info.care.length];
  return `<article class="card tinted" data-phase="${s.phase}">
    <div class="tip"><span class="tip-icon" aria-hidden="true">${tip.icon}</span><div><h3 style="margin-bottom:4px">Tipp für heute</h3><p class="ink2">${esc(tip.text)}</p></div></div>
  </article>`;
}

function partnerTeaser(s, entry, partnerName) {
  const st = state.data.settings;
  const msg = partnerMessage({ name: st.name, partnerName, status: s, entry, detail: st.partnerDetail, tone: st.partnerTone });
  const body = msg.split('\n').slice(1).join(' ');
  return `<article class="card">
    <div class="partner-teaser">
      <span class="avatar" aria-hidden="true">${esc(initial(partnerName || '♡'))}</span>
      <div><strong>Nachricht für ${esc(partnerName || 'deinen Partner')}</strong><div class="preview">${esc(body)}</div></div>
    </div>
    <button class="btn block" style="margin-top:14px" data-act="partner">Ansehen &amp; senden</button>
  </article>`;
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
  return `<article class="card">
    <div class="card-head"><h2>Bis zur nächsten Periode</h2></div>
    <div class="tide" role="img" aria-label="Phasen der kommenden ${days.length} Tage">${days.map((d) => `<span data-phase="${d.phase}"></span>`).join('')}</div>
    <ol class="timeline">
      ${groups.map((g) => {
        const info = PHASE_INFO[g.phase];
        const own = patterns[g.phase];
        const energy = own.n >= 5 && own.energy ? `Energie bei dir meist ${num(own.energy)}/5` : `Energie ${LEVEL_WORD[info.tiles.energy.level]}`;
        const mood = own.n >= 5 && own.mood ? `Stimmung meist ${num(own.mood)}/5` : info.tiles.mood.text;
        const range = g.from.date === g.to.date ? fmt(g.from.date) : `${fmt(g.from.date)} – ${fmt(g.to.date)}`;
        return `<li data-phase="${g.phase}"><span class="rail" aria-hidden="true"></span><div class="tl-body"><span class="when">${range}</span><strong>${info.emoji} ${esc(info.name)}</strong><p>${esc(energy)}. ${esc(mood)}</p></div></li>`;
      }).join('')}
    </ol>
  </article>`;
}

export function hintsCard(prof) {
  const hints = healthHints(prof, state.data.entries);
  if (pmddSignal(state.data.entries, prof, today())) {
    hints.push({ text: 'In mehreren Zyklen war deine Stimmung vor der Periode deutlich schlechter als sonst. Das kann auf PMDS hindeuten – und ist gut behandelbar.' });
  }
  if (!hints.length) return '';
  return `<article class="card notice">
    <div class="card-head"><h2><span class="card-icon">🩺</span>Gut zu wissen</h2></div>
    <ul class="hints">${hints.map((h) => `<li><span aria-hidden="true">•</span><span>${esc(h.text)}</span></li>`).join('')}</ul>
    <p class="ink2" style="margin-top:12px">Wenn dich das beschäftigt, sprich mit deiner Frauenärztin. Unter „Einblicke“ kannst du einen Bericht für den Termin erstellen.</p>
  </article>`;
}
