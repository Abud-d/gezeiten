// Nachrichten an den Partner.
// - Ein Eintrag von heute hat Vorrang vor der Prognose.
// - Drei Tonarten (liebevoll, sachlich, locker) und drei Detailstufen.
// - Für den automatischen Versand entsteht daraus ein Plan für die kommenden Tage.

import { addDays, statusFor } from './cycle.js';

export const TONES = [
  { id: 'liebevoll', label: 'Liebevoll', icon: 'heart' },
  { id: 'sachlich', label: 'Sachlich', icon: 'note' },
  { id: 'locker', label: 'Locker', icon: 'spark' },
];

export const DETAILS = [
  { id: 'minimal', label: 'Wenig', hint: 'nur, wie es dir geht' },
  { id: 'standard', label: 'Normal', hint: '+ Zyklusphase' },
  { id: 'ausfuehrlich', label: 'Viel', hint: '+ Schmerzstärke & Symptome' },
];

const NEGATIVE = new Set(['gereizt', 'angespannt', 'traurig', 'ängstlich', 'unruhig']);
const PRIVATE_SYMPTOMS = new Set(['Lust']); // wird nie geteilt

const WEATHER = {
  pain: 'stürmisch', down: 'wechselhaft', good: 'sonnig',
  'period-early': 'regnerisch', period: 'bewölkt', follikel: 'heiter', ovulation: 'sonnig', luteal: 'leicht bewölkt', prem: 'wechselhaft',
};

/** Statuszeilen je Lage: std = mit Phase, min = ohne Phase */
const STATUS = {
  'period-early': {
    std: '{n} ist an Tag {d} ihrer Periode – die Schmerzen sind jetzt oft am stärksten.',
    min: 'Heute ist für {n} ein anstrengender Tag, wahrscheinlich mit Schmerzen.',
  },
  period: {
    std: '{n} hat ihre Periode (Tag {d}). Das Schlimmste ist meist überstanden, müde kann sie trotzdem sein.',
    min: '{n} ist heute vielleicht etwas müder als sonst.',
  },
  follikel: {
    std: '{n} ist in der Follikelphase – ihre Energie steigt jetzt spürbar.',
    min: '{n} hat heute wahrscheinlich gute Energie.',
  },
  ovulation: {
    std: '{n} ist in der Phase rund um den Eisprung. Viele haben jetzt besonders viel Energie und Power.',
    min: '{n} hat heute wahrscheinlich richtig viel Energie.',
  },
  luteal: {
    std: '{n} ist in der Lutealphase – eher Zeit für Ruhe und Gemütlichkeit.',
    min: '{n} ist heute eher auf Ruhe und Gemütlichkeit eingestellt.',
  },
  prem: {
    std: '{n} ist in den Tagen vor ihrer Periode. Viele sind jetzt dünnhäutiger oder angespannter.',
    min: '{n} ist heute vielleicht dünnhäutiger als sonst.',
  },
};

const PHASE_CONTEXT = {
  menstruation: 'an Tag {d} ihrer Periode',
  follikel: 'in der Follikelphase',
  ovulation: 'in der Phase rund um den Eisprung',
  luteal: 'in der Lutealphase',
  praemenstruell: 'in den Tagen vor ihrer Periode',
};

const TIPS = {
  pain: {
    liebevoll: ['Sei heute besonders lieb zu {n}: Wärmflasche, Tee und eine Umarmung helfen mehr, als du denkst.', 'Frag {n}, ob du ihr etwas besorgen kannst – Wärme, Schmerzmittel oder ihr Lieblingsessen.'],
    sachlich: ['Hilfreich: Wärmflasche, Schmerzmittel in Reichweite, ihr Aufgaben abnehmen.', 'Bitte heute Rücksicht nehmen und Pläne flexibel halten.'],
    locker: ['Deine Mission: Wärmflasche befüllen, Snacks liefern, Sofa reservieren.', 'Heute bist du offiziell Chef der Wärmflasche. Viel Erfolg!'],
  },
  down: {
    liebevoll: ['Sei geduldig mit {n} und nimm gereizte Momente nicht persönlich. Zuhören hilft mehr als Lösungen.', 'Gib {n} heute etwas mehr Raum – und frag, was ihr guttut.'],
    sachlich: ['Am besten: zuhören, nichts persönlich nehmen, keine schwierigen Themen heute.', 'Etwas mehr Ruhe und Raum einplanen.'],
    locker: ['Heute gilt: Zuhören > Ratschläge. Und Schokolade schadet nie.', 'Leichter Gegenwind heute – ein bisschen extra Geduld wirkt Wunder.'],
  },
  good: {
    liebevoll: ['Ein schöner Tag für etwas Gemeinsames.', 'Freu dich mit {n} – vielleicht passt heute ein spontanes Date.'],
    sachlich: ['Guter Tag für gemeinsame Pläne.', 'Passt gut für Unternehmungen.'],
    locker: ['Beste Aussichten für ein Date.', 'Gute Laune voraus – nutzt sie!'],
  },
  'period-early': {
    liebevoll: ['Sei heute besonders geduldig und kümmere dich um {n}: Wärme, Tee und Ruhe tun jetzt gut.', 'Nimm {n} heute ein paar Aufgaben ab und plant einen ruhigen Abend.'],
    sachlich: ['Hilfreich: Wärmflasche, Ruhe, Aufgaben abnehmen.', 'Heute lieber keine großen Pläne.'],
    locker: ['Couch statt Action – und du übernimmst den Tee-Service.', 'Heute ist Kuscheldecken-Wetter. Du weißt, was zu tun ist.'],
  },
  period: {
    liebevoll: ['Ein ruhiger Abend und etwas Fürsorge kommen bei {n} gerade gut an.', 'Eine kleine Aufmerksamkeit freut {n} heute bestimmt.'],
    sachlich: ['Ruhiger Abend passt gut.', 'Etwas Rücksicht bei Plänen hilft.'],
    locker: ['Langsam klart es auf – ein gemütlicher Abend passt perfekt.', 'Film, Decke, Snacks: Das Programm für heute steht.'],
  },
  follikel: {
    liebevoll: ['Ein guter Zeitpunkt für Pläne, Sport oder etwas Neues zu zweit.', 'Vielleicht habt ihr Lust auf eine gemeinsame Unternehmung?'],
    sachlich: ['Gute Zeit für gemeinsame Pläne.', 'Passt gut für Aktivitäten.'],
    locker: ['Aufwärtstrend! Zeit, mal wieder was zu unternehmen.', 'Energie lädt – plant was Schönes.'],
  },
  ovulation: {
    liebevoll: ['Ein guter Tag für ein Date oder etwas Aktives zu zweit.', 'Nutzt die gute Energie – vielleicht ein Ausflug zusammen?'],
    sachlich: ['Gute Zeit für Aktivitäten zu zweit.', 'Passt gut für Unternehmungen.'],
    locker: ['Hochdruckgebiet: perfekt für ein Date.', 'Volle Akkus – raus mit euch!'],
  },
  luteal: {
    liebevoll: ['Ein gemütlicher Abend mit gutem Essen passt jetzt gut.', 'Plant lieber etwas Ruhiges – Film, Kochen, Spaziergang.'],
    sachlich: ['Eher ruhige Pläne einplanen.', 'Gemütlicher Abend passt gut.'],
    locker: ['Gemütlichkeits-Saison: Kochen, Film, Decke.', 'Leicht bewölkt, sehr gemütlich – perfekt fürs Sofa.'],
  },
  prem: {
    liebevoll: ['Sei geduldig mit {n} und nimm gereizte Momente nicht persönlich.', 'Kleine Gesten zählen jetzt doppelt: ein Snack, eine Umarmung, zuhören.'],
    sachlich: ['Bitte geduldig sein und Konflikte vertagen.', 'Kleine Aufmerksamkeiten helfen.'],
    locker: ['Wechselhaftes Wetter – Schokolade und Geduld griffbereit halten.', 'Achtung, leichte Gewitterneigung. Umarmungen helfen.'],
  },
};

const OPENERS = {
  liebevoll: (p) => (p ? `Hallo ${p},` : 'Hallo,'),
  sachlich: () => 'Kurzes Update für heute:',
  locker: (p, n, key) => `${genitive(n)} Tageswetter: ${WEATHER[key] ?? 'heiter'}`,
};

export function genitive(name) {
  if (!name) return 'Ihr';
  return /[sßxz]$/i.test(name) ? `${name}’` : `${name}s`;
}

function phaseKey(status) {
  if (!status) return 'luteal';
  if (status.phase === 'menstruation') return status.cycleDay <= 2 ? 'period-early' : 'period';
  if (status.phase === 'praemenstruell') return 'prem';
  return status.phase;
}

function joinDe(list) {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} und ${list.at(-1)}`;
}

function fill(text, vars) {
  return text.replace(/\{(\w)\}/g, (_, k) => vars[k] ?? '');
}

/**
 * Formuliert die Nachricht.
 * @param {object} o
 * @param {string} o.name          ihr Name
 * @param {string} [o.partnerName] sein Name (für die Anrede)
 * @param {object} o.status        statusFor() für den Tag
 * @param {object} [o.entry]       Eintrag für den Tag
 * @param {'minimal'|'standard'|'ausfuehrlich'} [o.detail]
 * @param {'liebevoll'|'sachlich'|'locker'} [o.tone]
 * @param {string} [o.extra]       eigener Zusatz
 * @param {number} [o.seed]        wählt zwischen Formulierungen (für Abwechslung)
 */
export function partnerMessage({ name, partnerName = '', status, entry, detail = 'standard', tone = 'liebevoll', extra = '', seed }) {
  const n = name || 'Sie';
  const showPhase = detail !== 'minimal';
  const detailed = detail === 'ausfuehrlich';
  const d = status?.cycleDay ?? '';
  const vars = { n, d };

  const pain = entry?.pain;
  const strongPain = typeof pain === 'number' && pain >= 6;
  const negative = (entry?.feelings ?? []).filter((f) => NEGATIVE.has(f));
  const lowMood = !!entry?.mood && entry.mood <= 2;
  const good = !!entry?.mood && entry.mood >= 4 && !strongPain && !negative.length;

  let key = phaseKey(status);
  const lines = [];

  if (entry && (strongPain || negative.length || lowMood)) {
    if (strongPain) lines.push(detailed ? `Heute hat ${n} starke Schmerzen (${pain} von 10).` : `Heute hat ${n} starke Schmerzen.`);
    if (negative.length) lines.push(`${n} fühlt sich heute ${joinDe(negative)}.`);
    else if (lowMood) lines.push(`${n} geht es heute nicht so gut.`);
    key = strongPain ? 'pain' : 'down';
  } else if (good) {
    lines.push(entry.energy >= 4 ? `${n} geht es heute richtig gut und sie hat viel Energie.` : `${n} geht es heute gut.`);
    key = 'good';
  } else if (status) {
    lines.push(fill(STATUS[phaseKey(status)][showPhase ? 'std' : 'min'], vars));
  }

  // Bei einem Eintrag die Phase zur Einordnung ergänzen
  if (entry && showPhase && status && ['pain', 'down', 'good'].includes(key)) {
    lines.push(`Sie ist gerade ${fill(PHASE_CONTEXT[status.phase], vars)}.`);
  }

  const shareable = (entry?.symptoms ?? []).filter((s) => !PRIVATE_SYMPTOMS.has(s));
  if (detailed && shareable.length) lines.push(`Dazu kommen: ${joinDe(shareable)}.`);
  if (detailed && entry?.energy && entry.energy <= 2 && !strongPain) lines.push('Ihre Energie ist heute niedrig.');

  const pool = TIPS[key][tone] ?? TIPS[key].liebevoll;
  const pick = seed ?? (Number(d) || 0) + (status ? new Date(status.date).getUTCDate() : 0);
  lines.push(fill(pool[Math.abs(pick) % pool.length], vars));

  if (showPhase && status && !status.overdue && status.phase === 'praemenstruell' && status.daysUntilNextPeriod <= 3) {
    const days = status.daysUntilNextPeriod;
    lines.push(days <= 0 ? 'Ihre Periode kann jeden Tag beginnen.' : `Ihre Periode beginnt voraussichtlich in ${days} ${days === 1 ? 'Tag' : 'Tagen'}.`);
  }
  // „Überfällig“ ist sensibel und wird nur in der ausführlichen Stufe erwähnt
  if (detailed && status?.overdue) lines.push(`Ihre Periode lässt seit ${status.overdue} ${status.overdue === 1 ? 'Tag' : 'Tagen'} auf sich warten.`);

  const opener = OPENERS[tone]?.(partnerName, n, key);
  const body = lines.join('\n');
  const tail = extra.trim() ? `\n\n${extra.trim()}` : '';
  return `${opener ? `${opener}\n` : ''}${body}${tail}`;
}

/**
 * Nachrichtenplan für den automatischen Versand (z. B. per Kurzbefehle-App).
 * Ergebnis: { "2026-12-06": "Nachricht …", … } – eine Zeile pro Tag.
 * Für heute fließt ein vorhandener Eintrag ein, für die Zukunft die Prognose.
 */
export function buildPlan({ data, profile, today, days = 35 }) {
  const s = data.settings;
  const plan = {};
  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const status = statusFor(date, profile, today);
    if (!status) continue;
    const entry = i === 0 ? data.entries[date] : undefined;
    plan[date] = partnerMessage({
      name: s.name, partnerName: s.partnerName, status, entry,
      detail: s.partnerDetail, tone: s.partnerTone, extra: '',
    }).replace(/\n+/g, ' ');
  }
  return plan;
}
