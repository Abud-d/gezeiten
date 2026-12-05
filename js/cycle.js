// Reine Zykluslogik – keine DOM-, keine Speicherzugriffe. Getestet in tests/cycle.test.mjs.
// Alle Datumswerte sind ISO-Strings "YYYY-MM-DD" und werden in UTC gerechnet (keine Sommerzeit-Fehler).

const DAY = 86400000;

export function toDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISO(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso, n) {
  return toISO(new Date(toDate(iso).getTime() + n * DAY));
}

export function diffDays(a, b) {
  return Math.round((toDate(b) - toDate(a)) / DAY);
}

export function todayISO(now = new Date()) {
  return toISO(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

/**
 * Gruppiert einzelne Periodentage zu Perioden. Ein fehlender Tag dazwischen
 * (z. B. vergessen einzutragen oder ein blutungsfreier Tag) trennt nicht.
 * @param {string[]} days
 * @returns {{start: string, end: string, length: number}[]}
 */
export function groupPeriods(days) {
  const sorted = [...new Set(days)].sort();
  const periods = [];
  for (const day of sorted) {
    const last = periods[periods.length - 1];
    if (last && diffDays(last.end, day) <= 2) {
      last.end = day;
    } else {
      periods.push({ start: day, end: day });
    }
  }
  return periods.map((p) => ({ ...p, length: diffDays(p.start, p.end) + 1 }));
}

const MIN_CYCLE = 15;
const MAX_CYCLE = 60; // längere Abstände gelten als Lücke (z. B. nicht eingetragen), nicht als Zyklus

/** Abgeschlossene Zykluslängen in Tagen (Abstand zwischen zwei Periodenbeginnen). */
export function cycleLengths(periods) {
  const lengths = [];
  for (let i = 1; i < periods.length; i++) {
    const len = diffDays(periods[i - 1].start, periods[i].start);
    if (len >= MIN_CYCLE && len <= MAX_CYCLE) lengths.push({ start: periods[i - 1].start, length: len });
  }
  return lengths;
}

function mean(values) {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/**
 * Leitet die Kennzahlen ab, mit denen vorhergesagt wird.
 * Nutzt die letzten bis zu 6 Zyklen; ohne Verlauf die Angaben aus der Einrichtung.
 */
export function cycleProfile(periodDays, settings, today) {
  const periods = groupPeriods(periodDays);
  const lengths = cycleLengths(periods).map((c) => c.length);
  const recent = lengths.slice(-6);
  // Für die Periodendauer zählen nur abgeschlossene Perioden: keine 1-Tages-Einträge und keine,
  // die noch läuft oder vorgemerkte Tage in der Zukunft enthält.
  const finished = periods.filter((p) => p.length > 1 && (!today || p.end < today)).slice(-6);
  const cycleLength = recent.length ? Math.round(mean(recent)) : settings.cycleLength;
  const periodLength = finished.length ? Math.round(mean(finished.map((p) => p.length))) : settings.periodLength;
  return {
    periods,
    cycleLength,
    periodLength: Math.min(periodLength, cycleLength - 10),
    // Lutealphase im Mittel 12,4 Tage (Bull 2019, Fehring 2006) – daher 13 statt der Lehrbuch-14
    lutealLength: settings.lutealLength ?? 13,
    basedOnCycles: recent.length,
  };
}

export const PHASES = ['menstruation', 'follikel', 'ovulation', 'luteal', 'praemenstruell'];

/**
 * Phase für einen Zyklustag.
 * Eisprung ≈ Zykluslänge − Lutealphase (Fehring 2006); fruchtbares Fenster = 5 Tage davor
 * bis Eisprungtag (Wilcox 1995). Prämenstruell = die letzten 6 Tage (Yonkers 2008).
 */
export function phaseForDay(cycleDay, profile) {
  const { cycleLength, periodLength, lutealLength } = profile;
  const ovulationDay = Math.max(cycleLength - lutealLength, periodLength + 3);
  if (cycleDay <= periodLength) return 'menstruation';
  if (cycleDay >= ovulationDay - 2 && cycleDay <= ovulationDay + 1) return 'ovulation';
  if (cycleDay < ovulationDay - 2) return 'follikel';
  if (cycleDay > cycleLength - 6) return 'praemenstruell';
  return 'luteal';
}

export function ovulationDay(profile) {
  return Math.max(profile.cycleLength - profile.lutealLength, profile.periodLength + 3);
}

export function isFertileDay(cycleDay, profile) {
  const ov = ovulationDay(profile);
  return cycleDay >= ov - 5 && cycleDay <= ov;
}

/**
 * Status für ein Datum: Zyklustag, Phase, Prognosen.
 * Liegt das Datum nach der erwarteten Periode, wird in die Zukunft weitergerechnet
 * (Prognose) – außer für heute, dort gilt „überfällig“.
 */
export function statusFor(dateISO, profile, today = dateISO) {
  const starts = profile.periods.map((p) => p.start).filter((s) => s <= dateISO);
  if (!starts.length) return null;
  const lastStart = starts[starts.length - 1];
  const lastRealStart = profile.periods[profile.periods.length - 1].start;
  let dayIndex = diffDays(lastStart, dateISO); // 0-basiert
  let cycleStart = lastStart;
  let predicted = false;

  const isLatestCycle = lastStart === lastRealStart;
  const lateBy = isLatestCycle ? diffDays(addDays(lastStart, profile.cycleLength), today) + 1 : 0;

  if (isLatestCycle && dateISO > today && dayIndex >= profile.cycleLength) {
    // Zukünftige Zyklen vorhersagen – ab heute bzw. ab dem erwarteten Termin
    const base = lateBy > 0 ? addDays(today, 1) : addDays(lastStart, profile.cycleLength);
    const sinceBase = diffDays(base, dateISO);
    const k = Math.floor(sinceBase / profile.cycleLength);
    cycleStart = addDays(base, k * profile.cycleLength);
    dayIndex = sinceBase - k * profile.cycleLength;
    predicted = true;
  }

  // Abgeschlossener Zyklus: mit der tatsächlichen Länge rechnen statt mit dem Durchschnitt
  let p = profile;
  if (!isLatestCycle) {
    const next = profile.periods.find((x) => x.start > lastStart);
    const actual = diffDays(lastStart, next.start);
    if (actual >= MIN_CYCLE && actual <= MAX_CYCLE) p = { ...profile, cycleLength: actual };
  }

  const cycleDay = dayIndex + 1;
  const overdue = isLatestCycle && !predicted && cycleDay > p.cycleLength ? cycleDay - p.cycleLength : 0;
  const phase = overdue ? 'praemenstruell' : phaseForDay(cycleDay, p);
  const nextStart = overdue ? addDays(dateISO, 1) : addDays(cycleStart, p.cycleLength);

  return {
    date: dateISO,
    cycleStart,
    cycleDay,
    phase,
    predicted,
    overdue,
    // Sehr lange keine Periode eingetragen: Prognosen sind dann wenig aussagekräftig
    stale: overdue > 20,
    fertile: !overdue && isFertileDay(cycleDay, p),
    ovulation: !overdue && cycleDay === ovulationDay(p),
    nextPeriodStart: nextStart,
    daysUntilNextPeriod: diffDays(dateISO, nextStart),
  };
}

/** Ist dieses Datum ein vorhergesagter Periodentag (für Kalender)? */
export function isPredictedPeriod(dateISO, profile, today) {
  if (dateISO <= today) return false;
  const s = statusFor(dateISO, profile, today);
  // Auch die restlichen Tage einer gerade begonnenen Periode gelten als erwartet
  return !!s && !s.overdue && s.cycleDay <= profile.periodLength;
}

/** Kommende Tage bis zum Ende des aktuellen Zyklus (inkl. heute). */
export function outlook(today, profile, maxDays = 40) {
  const now = statusFor(today, profile, today);
  if (!now) return [];
  const days = [];
  const remaining = Math.max(now.daysUntilNextPeriod, 1);
  for (let i = 0; i < Math.min(remaining, maxDays); i++) {
    const date = addDays(today, i);
    const cycleDay = now.cycleDay + i;
    const phase = now.overdue ? 'praemenstruell' : phaseForDay(cycleDay, profile);
    days.push({ date, cycleDay, phase });
  }
  return days;
}

/**
 * Gesundheitshinweise nach FIGO (Munro et al. 2018):
 * normal 24–38 Tage, Schwankung kürzester/längster Zyklus ≤ 7–9 Tage, Blutung ≤ 8 Tage.
 */
export function healthHints(profile, entries = {}) {
  const hints = [];
  const lengths = cycleLengths(profile.periods).map((c) => c.length).slice(-6);
  if (lengths.length >= 2) {
    const avg = mean(lengths);
    if (avg < 24) hints.push({ id: 'short', text: `Deine Zyklen sind im Schnitt ${Math.round(avg)} Tage lang – kürzer als die üblichen 24–38 Tage.` });
    if (avg > 38) hints.push({ id: 'long', text: `Deine Zyklen sind im Schnitt ${Math.round(avg)} Tage lang – länger als die üblichen 24–38 Tage.` });
    const spread = Math.max(...lengths) - Math.min(...lengths);
    if (spread > 9) hints.push({ id: 'irregular', text: `Deine Zykluslänge schwankt um ${spread} Tage. Ab etwa 9 Tagen gilt ein Zyklus als unregelmäßig.` });
  }
  const longBleeds = profile.periods.slice(-3).filter((p) => p.length > 8);
  if (longBleeds.length) hints.push({ id: 'longbleed', text: 'Eine deiner letzten Perioden dauerte länger als 8 Tage.' });

  const painDays = Object.values(entries).filter((e) => typeof e.pain === 'number' && e.pain >= 8);
  if (painDays.length >= 4) hints.push({ id: 'pain', text: `Du hast an ${painDays.length} Tagen sehr starke Schmerzen (8 oder mehr) eingetragen.` });

  return hints;
}

/**
 * Persönliche Durchschnitte pro Phase aus den eigenen Einträgen.
 * Liefert für jede Phase { n, mood, energy, pain, symptoms: [[name, anteil]] }.
 */
export function personalPattern(entries, profile, today) {
  const buckets = Object.fromEntries(PHASES.map((p) => [p, { n: 0, mood: [], energy: [], pain: [], symptoms: {}, feelings: {} }]));
  for (const [date, e] of Object.entries(entries)) {
    if (date > today) continue;
    const s = statusFor(date, profile, today);
    if (!s || s.predicted) continue;
    const b = buckets[s.phase];
    b.n++;
    if (e.mood) b.mood.push(e.mood);
    if (e.energy) b.energy.push(e.energy);
    if (typeof e.pain === 'number') b.pain.push(e.pain);
    for (const sym of e.symptoms ?? []) b.symptoms[sym] = (b.symptoms[sym] ?? 0) + 1;
    for (const f of e.feelings ?? []) b.feelings[f] = (b.feelings[f] ?? 0) + 1;
  }
  const avg = (arr) => (arr.length ? Math.round(mean(arr) * 10) / 10 : null);
  const top = (obj, n) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => [k, v / n]);
  return Object.fromEntries(
    PHASES.map((p) => {
      const b = buckets[p];
      return [p, { n: b.n, mood: avg(b.mood), energy: avg(b.energy), pain: avg(b.pain), symptoms: top(b.symptoms, b.n), feelings: top(b.feelings, b.n) }];
    }),
  );
}

/**
 * Durchschnittliche Stimmung und Energie je Zyklustag (für das Verlaufsdiagramm).
 * Liefert [{ day, mood, energy, n }] für Tag 1 … Zykluslänge; Tage ohne Daten haben null.
 */
export function cycleDayAverages(entries, profile, today) {
  const len = profile.cycleLength;
  const acc = Array.from({ length: len }, () => ({ mood: [], energy: [] }));
  for (const [date, e] of Object.entries(entries)) {
    if (date > today) continue;
    const s = statusFor(date, profile, today);
    if (!s || s.predicted || s.overdue || s.cycleDay > len) continue;
    if (e.mood) acc[s.cycleDay - 1].mood.push(e.mood);
    if (e.energy) acc[s.cycleDay - 1].energy.push(e.energy);
  }
  const avg = (a) => (a.length ? Math.round(mean(a) * 10) / 10 : null);
  return acc.map((a, i) => ({ day: i + 1, mood: avg(a.mood), energy: avg(a.energy), n: Math.max(a.mood.length, a.energy.length) }));
}

/** Zieht über benachbarte Tage einen gleitenden Mittelwert (glättet Lücken im Diagramm). */
export function smooth(values, radius = 1) {
  return values.map((_, i) => {
    const win = values.slice(Math.max(0, i - radius), i + radius + 1).filter((v) => v != null);
    return win.length ? Math.round(mean(win) * 100) / 100 : null;
  });
}

/**
 * Hinweis auf mögliche PMDS: in mindestens 2 Zyklen ist die Stimmung in den
 * prämenstruellen Tagen deutlich (≥ 1,5 Punkte) schlechter als in der Follikelphase.
 * Ersetzt keine Diagnose – nur ein Anstoß, mit einer Ärztin zu sprechen (DSM-5: ≥ 2 Zyklen prospektiv).
 */
export function pmddSignal(entries, profile, today) {
  const perCycle = {};
  for (const [date, e] of Object.entries(entries)) {
    if (!e.mood || date > today) continue;
    const s = statusFor(date, profile, today);
    if (!s || s.predicted) continue;
    const c = (perCycle[s.cycleStart] ??= { follikel: [], praemenstruell: [] });
    if (s.phase === 'follikel') c.follikel.push(e.mood);
    if (s.phase === 'praemenstruell') c.praemenstruell.push(e.mood);
  }
  const affected = Object.values(perCycle).filter(
    (c) => c.follikel.length >= 2 && c.praemenstruell.length >= 2 && mean(c.follikel) - mean(c.praemenstruell) >= 1.5,
  );
  return affected.length >= 2;
}
