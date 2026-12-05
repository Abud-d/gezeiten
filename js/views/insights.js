// Einblicke: „Meine Muster“ (eigene Daten, Diagramme, Arztbericht) und „Wissen“ (Phasen, Studien, FAQ).
import { addDays, cycleLengths, personalPattern, cycleDayAverages, smooth, phaseForDay, statusFor, PHASES } from '../cycle.js';
import { PHASE_INFO, FACTS, RESEARCH, FAQ, SOURCES, FLOW } from '../science.js';
import { state, today, profile, rerender } from '../state.js';
import { esc, fmt, num, plural, ICON } from '../ui.js';
import { hintsCard } from './today.js';

export function renderInsights(main) {
  const tab = state.insightsTab;
  main.innerHTML = `
    <section class="view">
      <div class="view-head"><h1>Einblicke</h1><p>${tab === 'muster' ? 'Was deine Einträge über dich verraten.' : 'Was die Forschung über den Zyklus weiß.'}</p></div>
      <div class="seg" role="tablist" aria-label="Bereich wählen">
        <label><input type="radio" name="itab" value="muster" ${tab === 'muster' ? 'checked' : ''}><span>📈 Meine Muster</span></label>
        <label><input type="radio" name="itab" value="wissen" ${tab === 'wissen' ? 'checked' : ''}><span>📚 Wissen</span></label>
      </div>
      ${tab === 'muster' ? patterns() : knowledge()}
    </section>`;

  main.onchange = (e) => {
    if (e.target.name === 'itab') { state.insightsTab = e.target.value; rerender(); }
  };
  main.onclick = (e) => {
    if (e.target.closest('[data-act="report"]')) printReport();
  };
  if (tab === 'muster') bindLineChart(main);
}

// ================= Meine Muster =================

function patterns() {
  const t = today();
  const prof = profile();
  const lengths = cycleLengths(prof.periods).slice(-12);
  const vals = lengths.map((c) => c.length);
  const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  const spread = vals.length >= 2 ? Math.max(...vals) - Math.min(...vals) : null;
  const entryCount = Object.keys(state.data.entries).length;
  const pattern = personalPattern(state.data.entries, prof, t);

  return `
    <div class="stats">
      <div class="stat"><span class="si" aria-hidden="true">🔄</span><span class="sv">${avg ?? prof.cycleLength}<small>Tage</small></span><span class="sl">Zykluslänge im Schnitt${avg ? '' : ' (deine Angabe)'}</span></div>
      <div class="stat"><span class="si" aria-hidden="true">🩸</span><span class="sv">${prof.periodLength}<small>Tage</small></span><span class="sl">Periodendauer im Schnitt</span></div>
      <div class="stat"><span class="si" aria-hidden="true">↔️</span><span class="sv">${spread ?? '–'}${spread != null ? '<small>Tage</small>' : ''}</span><span class="sl">Schwankung der Zykluslänge</span></div>
      <div class="stat"><span class="si" aria-hidden="true">📝</span><span class="sv">${entryCount}</span><span class="sl">Tage eingetragen</span></div>
    </div>

    <div class="cols">
      <div>
        <article class="card">
          <div class="card-head"><h2>Deine Zykluslängen</h2></div>
          ${lengths.length ? barChart(lengths) : '<p class="ink2">Sobald du zwei Perioden eingetragen hast, siehst du hier deinen Verlauf.</p>'}
          <p class="hint" style="margin-top:10px">Üblich sind 24–38 Tage pro Zyklus und eine Schwankung bis etwa 9 Tage (FIGO 2018). Der helle Streifen zeigt diesen Bereich.</p>
        </article>

        <article class="card">
          <div class="card-head"><h2>Stimmung &amp; Energie im Zyklus</h2></div>
          ${entryCount >= 10 ? lineChart(prof, t) : `<p class="ink2">Noch ${plural(10 - entryCount, 'Eintrag', 'Einträge')}, dann zeigt dir Gezeiten, wie sich deine Stimmung über den Zyklus verändert.</p>`}
        </article>
      </div>
      <div>
        <article class="card">
          <div class="card-head"><h2>So geht es dir in den Phasen</h2></div>
          ${entryCount >= 5 ? phaseStats(pattern) : `<p class="ink2">Noch ${plural(5 - entryCount, 'Eintrag', 'Einträge')}, dann erscheinen hier deine ersten Muster.</p>`}
        </article>
        ${hintsCard(prof)}
        <article class="card soft">
          <div class="card-head"><h2><span class="card-icon">🩺</span>Für deinen Arzttermin</h2></div>
          <p class="ink2">Ein übersichtlicher Bericht mit Zyklusverlauf und Symptomtagebuch der letzten vier Monate. Er entsteht nur auf deinem Gerät – speichere ihn als PDF oder drucke ihn aus.</p>
          <button class="btn primary" style="margin-top:12px" data-act="report">${ICON.download} Bericht erstellen</button>
        </article>
      </div>
    </div>`;
}

function barChart(lengths) {
  const W = 340, H = 170, padL = 28, padB = 26, top = 18;
  const maxV = Math.max(42, ...lengths.map((c) => c.length));
  const n = lengths.length;
  const band = (W - padL) / n;
  const bw = Math.min(30, band - 8);
  const y = (v) => top + (H - padB - top) * (1 - v / maxV);
  const grid = [0, 20, 40].map((v) => `<line class="grid" x1="${padL}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${padL - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const normal = `<rect class="band" x="${padL}" width="${W - padL}" y="${y(38)}" height="${y(24) - y(38)}" rx="4"/>`;
  const bars = lengths.map((c, i) => {
    const x = padL + i * band + (band - bw) / 2;
    const label = `Zyklus ab ${fmt(c.start)}: ${c.length} Tage`;
    const r = 6;
    return `<g class="bar-g" tabindex="0" role="img" aria-label="${label}"><title>${label}</title>
      <rect class="hit" x="${padL + i * band}" y="${top}" width="${band}" height="${H - padB - top}"/>
      <path class="bar" d="M${x} ${y(0)}V${y(c.length) + r}q0 -${r} ${r} -${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${y(0)}z"/>
      <text class="val" x="${x + bw / 2}" y="${y(c.length) - 6}" text-anchor="middle">${c.length}</text>
      <text class="axis" x="${x + bw / 2}" y="${H - 8}" text-anchor="middle">${fmt(c.start, { day: 'numeric', month: 'numeric' })}</text></g>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="Zykluslängen der letzten ${n} Zyklen">${normal}${grid}${bars}</svg>
    <details class="more"><summary>Als Tabelle anzeigen</summary>
      <table style="width:100%;border-collapse:collapse">${lengths.map((c) => `<tr><td style="padding:6px 0">${fmt(c.start, { day: 'numeric', month: 'long', year: 'numeric' })}</td><td style="text-align:right;font-weight:800">${c.length} Tage</td></tr>`).join('')}</table>
    </details>`;
}

let chartData = null;

function lineChart(prof, t) {
  const raw = cycleDayAverages(state.data.entries, prof, t);
  const mood = smooth(raw.map((r) => r.mood));
  const energy = smooth(raw.map((r) => r.energy));
  const len = raw.length;
  const W = 340, H = 190, padL = 24, padR = 54, top = 26, padB = 24;
  const x = (day) => padL + ((day - 1) / (len - 1)) * (W - padL - padR);
  const y = (v) => top + (H - padB - top) * (1 - (v - 1) / 4);
  chartData = { raw, mood, energy, len, W, padL, padR, prof };

  // Phasen als Hintergrundbänder
  const groups = [];
  for (let d = 1; d <= len; d++) {
    const ph = phaseForDay(d, prof);
    const g = groups.at(-1);
    if (g && g.phase === ph) g.to = d; else groups.push({ phase: ph, from: d, to: d });
  }
  const bands = groups.map((g) => {
    const x0 = g.from === 1 ? padL : (x(g.from - 1) + x(g.from)) / 2;
    const x1 = g.to === len ? W - padR : (x(g.to) + x(g.to + 1)) / 2;
    const short = { menstruation: 'Periode', follikel: 'Follikel', ovulation: 'Eisprung', luteal: 'Luteal', praemenstruell: 'PMS' }[g.phase];
    return `<rect class="phase-bg" data-phase="${g.phase}" style="fill:var(--phase)" x="${x0}" y="${top}" width="${x1 - x0}" height="${H - padB - top}"/>
      <text class="phase-lbl" x="${(x0 + x1) / 2}" y="${top - 8}" text-anchor="middle">${x1 - x0 > 30 ? short : ''}</text>`;
  }).join('');
  const path = (vals) => {
    let d = '', pen = false;
    vals.forEach((v, i) => {
      if (v == null) { pen = false; return; }
      d += `${pen ? 'L' : 'M'}${x(i + 1).toFixed(1)} ${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };
  const last = (vals) => { for (let i = vals.length - 1; i >= 0; i--) if (vals[i] != null) return [i + 1, vals[i]]; return null; };
  const lm = last(mood), le = last(energy);
  let lmY = lm ? y(lm[1]) : 0, leY = le ? y(le[1]) : 0;
  if (lm && le && Math.abs(lmY - leY) < 14) { if (lmY <= leY) { lmY -= 7; leY += 7; } else { lmY += 7; leY -= 7; } }
  const grid = [1, 3, 5].map((v) => `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${padL - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
  const xt = [1, Math.round(len / 2), len].map((d) => `<text class="axis" x="${x(d)}" y="${H - 6}" text-anchor="middle">Tag ${d}</text>`).join('');

  return `<div class="chart-wrap" id="line-wrap">
    <svg class="chart" id="line-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Durchschnittliche Stimmung und Energie je Zyklustag, Skala 1 bis 5">
      ${bands}${grid}${xt}
      <path class="line energy" d="${path(energy)}"/>
      <path class="line mood" d="${path(mood)}"/>
      ${lm ? `<text class="end-lbl" x="${x(lm[0]) + 6}" y="${lmY + 4}">Stimmung</text>` : ''}
      ${le ? `<text class="end-lbl" x="${x(le[0]) + 6}" y="${leY + 4}" style="fill:var(--ink-2)">Energie</text>` : ''}
      <line class="xhair" id="xhair" y1="${top}" y2="${H - padB}" x1="-10" x2="-10"/>
      <circle class="pt" id="pt-m" r="5" cx="-10" cy="-10" fill="var(--ink)"/>
      <circle class="pt" id="pt-e" r="5" cx="-10" cy="-10" fill="var(--ink-2)"/>
      <rect id="line-hit" x="${padL}" y="${top}" width="${W - padL - padR}" height="${H - padB - top}" fill="transparent"/>
    </svg>
    <div class="tooltip" id="line-tip" role="status"></div>
  </div>
  <div class="chart-legend">
    <span><svg viewBox="0 0 26 8" aria-hidden="true"><path d="M1 4h24" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/></svg>Stimmung</span>
    <span><svg viewBox="0 0 26 8" aria-hidden="true"><path d="M1 4h24" stroke="var(--ink-2)" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/></svg>Energie</span>
    <span class="muted">Skala 1–5, Mittel über alle Zyklen</span>
  </div>`;
}

function bindLineChart(main) {
  const hit = main.querySelector('#line-hit');
  if (!hit || !chartData) return;
  const svg = main.querySelector('#line-chart');
  const tip = main.querySelector('#line-tip');
  const { raw, mood, energy, len, W, padL, padR, prof } = chartData;
  const H = 190, top = 26, padB = 24;
  const x = (day) => padL + ((day - 1) / (len - 1)) * (W - padL - padR);
  const y = (v) => top + (H - padB - top) * (1 - (v - 1) / 4);
  const show = (clientX) => {
    const box = svg.getBoundingClientRect();
    const sx = ((clientX - box.left) / box.width) * W;
    const day = Math.min(len, Math.max(1, Math.round(((sx - padL) / (W - padL - padR)) * (len - 1) + 1)));
    const X = x(day);
    svg.querySelector('#xhair').setAttribute('x1', X);
    svg.querySelector('#xhair').setAttribute('x2', X);
    const pm = svg.querySelector('#pt-m'), pe = svg.querySelector('#pt-e');
    if (mood[day - 1] != null) { pm.setAttribute('cx', X); pm.setAttribute('cy', y(mood[day - 1])); } else pm.setAttribute('cx', -10);
    if (energy[day - 1] != null) { pe.setAttribute('cx', X); pe.setAttribute('cy', y(energy[day - 1])); } else pe.setAttribute('cx', -10);
    const ph = PHASE_INFO[phaseForDay(day, prof)];
    tip.innerHTML = `<strong>Tag ${day} · ${esc(ph.short)}</strong><br>Stimmung ${mood[day - 1] != null ? num(mood[day - 1].toFixed(1)) : '–'}<br>Energie ${energy[day - 1] != null ? num(energy[day - 1].toFixed(1)) : '–'}<br><span style="opacity:.75">${plural(raw[day - 1].n, 'Eintrag', 'Einträge')}</span>`;
    tip.style.left = `${(X / W) * box.width}px`;
    tip.style.top = `${(top / 190) * box.height + 30}px`;
    tip.classList.add('show');
    svg.classList.add('hover');
  };
  hit.addEventListener('pointermove', (e) => show(e.clientX));
  hit.addEventListener('pointerdown', (e) => show(e.clientX));
  hit.addEventListener('pointerleave', () => { tip.classList.remove('show'); svg.classList.remove('hover'); });
}

function phaseStats(pattern) {
  const bar = (label, v, max) => `<div class="ps-bar"><span>${label}</span><span class="track"><span class="fill" style="width:${v == null ? 0 : (v / max) * 100}%"></span></span><span class="v">${v == null ? '–' : num(v)}</span></div>`;
  return `<div class="phase-stats">${PHASES.map((p) => {
    const x = pattern[p];
    const tags = [...x.feelings, ...x.symptoms].filter(([, r]) => r >= 0.25).map(([s]) => s);
    return `<div class="phase-stat" data-phase="${p}">
      <div class="ps-head"><strong>${esc(PHASE_INFO[p].name)}</strong><span class="hint">${plural(x.n, 'Tag', 'Tage')}</span></div>
      <div class="ps-bars">${bar('Stimmung', x.mood, 5)}${bar('Energie', x.energy, 5)}${bar('Schmerz', x.pain, 10)}</div>
      ${tags.length ? `<div class="chips">${tags.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>` : ''}
    </div>`;
  }).join('')}</div>`;
}

// ================= Wissen =================

const srcLinks = (keys) => `<ol class="sources">${keys.map((k) => {
  const s = SOURCES[k];
  return `<li>${s.url ? `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.text)}</a>` : esc(s.text)}</li>`;
}).join('')}</ol>`;

function knowledge() {
  return `
    <div class="facts-grid">
      ${FACTS.map((f) => `<div class="fact"><span class="fv">${f.value}<small>${f.unit}</small></span><p>${esc(f.text)}</p><a href="${SOURCES[f.source].url}" target="_blank" rel="noopener noreferrer">Quelle</a></div>`).join('')}
    </div>

    <h2 style="margin:8px 4px 0">Die Phasen deines Zyklus</h2>
    <p class="ink2" style="margin:0 4px">Tippe auf eine Phase, um mehr zu erfahren.</p>
    <div class="cols">
      <div>${PHASES.slice(0, 3).map(phaseCard).join('')}</div>
      <div>${PHASES.slice(3).map(phaseCard).join('')}</div>
    </div>

    <h2 style="margin:8px 4px 0">Was die Forschung sagt</h2>
    <div class="cols">
      <div>${RESEARCH.slice(0, 2).map(researchCard).join('')}</div>
      <div>${RESEARCH.slice(2).map(researchCard).join('')}</div>
    </div>

    <article class="card faq">
      <div class="card-head"><h2><span class="card-icon">💬</span>Häufige Fragen</h2></div>
      ${FAQ.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
    </article>

    <p class="hint center">Gezeiten ist kein Medizinprodukt und keine Verhütungsmethode. Bei starken Schmerzen, sehr starker Blutung oder Unsicherheit: bitte zur Frauenärztin.</p>`;
}

function phaseCard(p) {
  const i = PHASE_INFO[p];
  const tile = (icon, title, x) => `<div class="mini-tile"><span class="ti" aria-hidden="true">${icon}</span><div><strong>${title}: ${esc(x.label)}</strong><p>${esc(x.text)}</p></div></div>`;
  return `<details class="card phase-card" data-phase="${p}">
    <summary><span class="pc-emoji" aria-hidden="true">${i.emoji}</span><span class="pc-title"><strong>${esc(i.name)}</strong><span>${esc(i.headline)}</span></span>${ICON.down}</summary>
    <div class="pc-body">
      <p>${esc(i.hormones)}</p>
      <div class="mini-tiles">${tile('⚡', 'Energie', i.tiles.energy)}${tile('💭', 'Stimmung', i.tiles.mood)}${tile('🌿', 'Körper', i.tiles.body)}</div>
      <div><h3 style="margin-bottom:10px">Das kann dir guttun</h3><ul class="care">${i.care.map((c) => `<li><span class="ci" aria-hidden="true">${c.icon}</span><span>${esc(c.text)}</span></li>`).join('')}</ul></div>
      <details class="more"><summary>Quellen</summary>${srcLinks(i.sources)}</details>
    </div>
  </details>`;
}

function researchCard(r) {
  return `<article class="card">
    <h3 style="margin-bottom:8px">${esc(r.title)}</h3>
    <p class="ink2">${esc(r.text)}</p>
    <details class="more"><summary>Quellen</summary>${srcLinks(r.sources)}</details>
  </article>`;
}

// ================= Arztbericht =================

function printReport() {
  const t = today();
  const prof = profile();
  const lengths = cycleLengths(prof.periods);
  const since = addDays(t, -120);
  const entries = Object.entries(state.data.entries).filter(([d]) => d >= since).sort(([a], [b]) => a.localeCompare(b));
  const d2 = (iso) => fmt(iso, { day: '2-digit', month: '2-digit', year: 'numeric' });
  document.getElementById('report').innerHTML = `
    <h1>Zyklusbericht</h1>
    <p>${esc(state.data.settings.name)} · erstellt am ${d2(t)} mit Gezeiten (lokal auf dem Gerät)</p>
    <h2>Übersicht</h2>
    <p>Durchschnittliche Zykluslänge: ${prof.cycleLength} Tage (aus ${prof.basedOnCycles} Zyklen) · Periodendauer: ${prof.periodLength} Tage</p>
    <h2>Perioden</h2>
    <table><thead><tr><th>Beginn</th><th>Ende</th><th>Dauer</th><th>Zykluslänge</th></tr></thead><tbody>
      ${prof.periods.filter((p) => p.start <= t).map((p) => {
        const c = lengths.find((l) => l.start === p.start);
        return `<tr><td>${d2(p.start)}</td><td>${d2(p.end > t ? t : p.end)}</td><td>${p.length} T.</td><td>${c ? `${c.length} T.` : 'läuft'}</td></tr>`;
      }).join('')}
    </tbody></table>
    <h2>Symptomtagebuch (letzte 120 Tage)</h2>
    <table><thead><tr><th>Datum</th><th>ZT</th><th>Stimmung</th><th>Energie</th><th>Schlaf</th><th>Schmerz</th><th>Blutung</th><th>Gefühle / Symptome</th></tr></thead><tbody>
      ${entries.map(([d, e]) => {
        const s = statusFor(d, prof, t);
        return `<tr><td>${fmt(d, { day: '2-digit', month: '2-digit' })}</td><td>${s?.cycleDay ?? ''}</td><td>${e.mood ?? ''}</td><td>${e.energy ?? ''}</td><td>${e.sleep ?? ''}</td><td>${e.pain ?? ''}</td><td>${e.flow ? FLOW[e.flow] : ''}</td><td>${esc([...(e.feelings ?? []), ...(e.symptoms ?? [])].join(', '))}</td></tr>`;
      }).join('')}
    </tbody></table>
    <p style="font-size:8.5pt;color:#444">Skalen: Stimmung und Energie 1–5, Schlaf 1–3, Schmerz 0–10. ZT = Zyklustag. Selbst erfasste Daten, keine Diagnose.</p>`;
  window.print();
}
