// Inhalte zu den Zyklusphasen, Quellen und Partner-Nachrichten.
// Alle Aussagen sind Tendenzen aus Studien, keine Vorschriften – Menschen erleben ihren Zyklus sehr unterschiedlich.

export const SOURCES = {
  bull2019: 'Bull JR et al. (2019): Real-world menstrual cycle characteristics of more than 600,000 menstrual cycles. npj Digital Medicine 2:83.',
  munro2018: 'Munro MG et al. (2018): The two FIGO systems for normal and abnormal uterine bleeding symptoms. Int J Gynecol Obstet 143:393–408.',
  fehring2006: 'Fehring RJ et al. (2006): Variability in the phases of the menstrual cycle. J Obstet Gynecol Neonatal Nurs 35:376–384.',
  wilcox1995: 'Wilcox AJ, Weinberg CR, Baird DD (1995): Timing of sexual intercourse in relation to ovulation. N Engl J Med 333:1517–1521.',
  iacovides2015: 'Iacovides S, Avidon I, Baker FC (2015): What we know about primary dysmenorrhea today. Hum Reprod Update 21:762–778.',
  yonkers2008: "Yonkers KA, O'Brien PMS, Eriksson E (2008): Premenstrual syndrome. Lancet 371:1200–1210.",
  romans2012: 'Romans S et al. (2012): Mood and the menstrual cycle: a review of prospective data studies. Gender Medicine 9:361–384.',
  dsm5: 'American Psychiatric Association (2013): DSM-5, Prämenstruelle dysphorische Störung (625.4).',
  baker2007: 'Baker FC, Driver HS (2007): Circadian rhythms, sleep, and the menstrual cycle. Sleep Medicine 8:613–622.',
};

export const PHASE_INFO = {
  menstruation: {
    name: 'Menstruation',
    short: 'Periode',
    hormones: 'Östrogen und Progesteron sind auf dem Tiefpunkt. Die Gebärmutter stößt ihre Schleimhaut ab; Prostaglandine lösen dabei Krämpfe aus.',
    tendency: {
      energy: 'eher niedrig, steigt gegen Ende wieder',
      mood: 'oft Erleichterung nach den Tagen davor, an den ersten Tagen aber auch Rückzug',
      pain: 'am stärksten in den ersten 24–48 Stunden',
    },
    expect: { energy: 2, mood: 3, pain: 'hoch' },
    body: ['Krämpfe im Unterleib', 'Rückenschmerzen', 'Müdigkeit', 'Kopfschmerzen'],
    care: [
      'Wärme auf Bauch oder Rücken lindert Krämpfe nachweislich.',
      'Sanfte Bewegung wie Spazieren oder Yoga hilft vielen mehr als Liegen.',
      'Eisenreich essen (Hülsenfrüchte, grünes Gemüse) und genug trinken.',
      'Schmerzmittel wirken am besten, wenn man sie früh nimmt – nicht erst, wenn es kaum auszuhalten ist.',
    ],
    sources: ['iacovides2015', 'munro2018'],
  },
  follikel: {
    name: 'Follikelphase',
    short: 'Follikel',
    hormones: 'Östrogen steigt stetig an, ein Eibläschen reift heran. Diese Phase ist die variabelste – sie bestimmt, ob ein Zyklus kurz oder lang wird.',
    tendency: {
      energy: 'steigt spürbar',
      mood: 'viele fühlen sich ausgeglichen, offen und motiviert',
      pain: 'meist keine',
    },
    expect: { energy: 4, mood: 4, pain: 'gering' },
    body: ['Haut oft klarer', 'mehr Lust auf Bewegung', 'besserer Schlaf'],
    care: [
      'Ein guter Zeitpunkt, Neues anzufangen oder anstrengende Aufgaben zu planen.',
      'Viele vertragen jetzt intensiveres Training gut.',
      'Verabredungen und Unternehmungen passen oft besonders gut in diese Tage.',
    ],
    sources: ['fehring2006', 'bull2019'],
  },
  ovulation: {
    name: 'Rund um den Eisprung',
    short: 'Eisprung',
    hormones: 'Östrogen erreicht seinen Höhepunkt, ein LH-Anstieg löst den Eisprung aus. Das fruchtbare Fenster umfasst die 5 Tage davor und den Eisprungtag selbst.',
    tendency: {
      energy: 'oft am höchsten im ganzen Zyklus',
      mood: 'viele fühlen sich selbstbewusst, gesellig und kraftvoll',
      pain: 'manche spüren einen kurzen Mittelschmerz auf einer Seite',
    },
    expect: { energy: 5, mood: 4, pain: 'gering' },
    body: ['mehr Lust', 'klarer, dehnbarer Zervixschleim', 'evtl. leichter Mittelschmerz'],
    care: [
      'Höchste Fruchtbarkeit: Wer nicht schwanger werden möchte, braucht jetzt sichere Verhütung – diese App ist keine.',
      'Energie nutzen: Sport, Projekte, Zeit mit Freunden.',
    ],
    sources: ['wilcox1995', 'fehring2006'],
  },
  luteal: {
    name: 'Lutealphase',
    short: 'Luteal',
    hormones: 'Nach dem Eisprung bildet der Gelbkörper Progesteron, die Körpertemperatur steigt leicht. Diese Phase ist mit 12–14 Tagen recht konstant.',
    tendency: {
      energy: 'ruhiger, eher Lust auf Gemütlichkeit',
      mood: 'meist stabil, bei manchen beginnt langsam mehr Empfindlichkeit',
      pain: 'meist keine',
    },
    expect: { energy: 3, mood: 3, pain: 'gering' },
    body: ['mehr Hunger', 'etwas mehr Müdigkeit', 'tieferer Schlafbedarf'],
    care: [
      'Regelmäßige Mahlzeiten mit komplexen Kohlenhydraten halten den Blutzucker stabil.',
      'Mehr Schlaf einplanen – Progesteron macht viele müder.',
      'Ausdauer statt Höchstleistung: moderates Training fühlt sich oft besser an.',
    ],
    sources: ['fehring2006', 'baker2007'],
  },
  praemenstruell: {
    name: 'Tage vor der Periode',
    short: 'Vor der Periode',
    hormones: 'Östrogen und Progesteron fallen ab. Bei empfindlichen Menschen löst gerade dieser Abfall PMS-Beschwerden aus.',
    tendency: {
      energy: 'oft niedriger',
      mood: 'bei vielen gereizter, angespannter oder dünnhäutiger – bei anderen kaum Veränderung',
      pain: 'Brustspannen, Kopfschmerzen oder erste Krämpfe möglich',
    },
    expect: { energy: 2, mood: 2, pain: 'mittel' },
    body: ['Blähungen', 'Brustspannen', 'Heißhunger', 'unreine Haut', 'schlechterer Schlaf'],
    care: [
      'Weniger Koffein, Salz und Alkohol können Spannungsgefühle mildern.',
      'Bewegung an der frischen Luft hilft bei Anspannung.',
      'Pläne realistisch halten und sich selbst nicht zu viel vornehmen.',
      'Wenn die Stimmung jeden Zyklus stark einbricht: Das ist behandelbar – sprich mit deiner Frauenärztin.',
    ],
    sources: ['yonkers2008', 'romans2012', 'dsm5'],
  },
};

export const RESEARCH_NOTE = {
  title: 'Was die Forschung wirklich sagt',
  points: [
    'Nur etwa 13 % der Zyklen sind genau 28 Tage lang; im Mittel sind es gut 29 Tage, mit großer Spannweite.',
    'Ob Stimmung dem Zyklus folgt, ist individuell sehr verschieden. Eine große Übersichtsarbeit fand für die Allgemeinbevölkerung kein einheitliches Muster.',
    'Deshalb zeigt Gezeiten neben den Studienwerten vor allem dein eigenes Muster – je mehr du einträgst, desto genauer wird es.',
    'Rund 3–8 % erleben eine prämenstruelle dysphorische Störung (PMDS). Für die Diagnose braucht es tägliche Aufzeichnungen über mindestens zwei Zyklen – genau das entsteht hier.',
  ],
  sources: ['bull2019', 'romans2012', 'yonkers2008', 'dsm5'],
};

export const FEELINGS = ['ruhig', 'glücklich', 'voller Energie', 'verliebt', 'sensibel', 'gereizt', 'angespannt', 'traurig', 'ängstlich', 'kuschelbedürftig', 'unruhig'];
export const SYMPTOMS = ['Krämpfe', 'Rückenschmerzen', 'Kopfschmerzen', 'Brustspannen', 'Blähungen', 'Heißhunger', 'Übelkeit', 'unreine Haut', 'müde', 'schlecht geschlafen', 'Konzentration schwer', 'Lust'];
export const FLOW = ['keine', 'Schmierblutung', 'leicht', 'mittel', 'stark'];
export const MOOD_LABELS = ['', 'sehr schlecht', 'eher schlecht', 'okay', 'gut', 'sehr gut'];
export const ENERGY_LABELS = ['', 'erschöpft', 'wenig', 'normal', 'viel', 'sehr viel'];

const NEGATIVE = new Set(['gereizt', 'angespannt', 'traurig', 'ängstlich', 'unruhig']);

function pick(list, seed) {
  return list[Math.abs(seed) % list.length];
}

/**
 * Formuliert die tägliche Nachricht an den Partner.
 * @param {object} o
 * @param {string} o.name
 * @param {object} o.status    Ergebnis von statusFor() für heute
 * @param {object|undefined} o.entry  heutiger Eintrag
 * @param {'minimal'|'standard'|'ausfuehrlich'} o.detail
 * @param {string} [o.extra]   eigener Zusatz
 */
export function partnerMessage({ name, status, entry, detail = 'standard', extra = '' }) {
  const n = name || 'Sie';
  const seed = status ? status.cycleDay + new Date(status.date).getUTCDate() : 0;
  const lines = [];
  const phase = status?.phase;
  const day = status?.cycleDay;
  const showPhase = detail !== 'minimal';
  const detailed = detail === 'ausfuehrlich';

  const pain = entry?.pain;
  const strongPain = typeof pain === 'number' && pain >= 6;
  const negative = (entry?.feelings ?? []).filter((f) => NEGATIVE.has(f));
  const lowMood = entry?.mood && entry.mood <= 2;
  const lowEnergy = entry?.energy && entry.energy <= 2;

  // 1) Wie geht es ihr heute? Eintrag schlägt Prognose.
  if (entry && (strongPain || negative.length || lowMood)) {
    if (strongPain) {
      lines.push(detailed
        ? `Heute hat ${n} starke Schmerzen (${pain} von 10).`
        : `Heute hat ${n} starke Schmerzen.`);
    }
    if (negative.length) lines.push(`${n} fühlt sich heute ${joinDe(negative)}.`);
    else if (lowMood) lines.push(`${n} geht es heute nicht so gut.`);
  } else if (entry && entry.mood >= 4) {
    lines.push(entry.energy >= 4 ? `${n} geht es heute richtig gut und sie hat viel Energie.` : `${n} geht es heute gut.`);
  } else if (phase === 'menstruation' && day <= 2) {
    lines.push(showPhase
      ? `Heute ist ${n} an Tag ${day} ihrer Periode – die Schmerzen sind jetzt oft am stärksten.`
      : `Heute ist für ${n} oft ein anstrengender Tag mit Schmerzen.`);
  } else if (phase === 'menstruation') {
    lines.push(showPhase ? `${n} hat ihre Periode (Tag ${day}). Das Schlimmste ist meist überstanden, müde kann sie trotzdem sein.` : `${n} ist heute vielleicht etwas müder als sonst.`);
  } else if (phase === 'follikel') {
    lines.push(showPhase ? `${n} ist in der Follikelphase – die Energie steigt jetzt bei vielen spürbar.` : `${n} hat heute wahrscheinlich gute Energie.`);
  } else if (phase === 'ovulation') {
    lines.push(showPhase ? `${n} ist in der Phase rund um den Eisprung. Viele haben jetzt besonders viel Energie und Power.` : `${n} hat heute wahrscheinlich besonders viel Energie.`);
  } else if (phase === 'luteal') {
    lines.push(showPhase ? `${n} ist in der Lutealphase – eher Zeit für Ruhe und Gemütlichkeit.` : `${n} ist heute eher auf Ruhe und Gemütlichkeit eingestellt.`);
  } else if (phase === 'praemenstruell') {
    if (status.overdue && showPhase) lines.push(`${n}s Periode ist ${status.overdue} ${status.overdue === 1 ? 'Tag' : 'Tage'} überfällig.`);
    lines.push(showPhase
      ? `${n} ist in den Tagen vor ihrer Periode. Viele sind jetzt dünnhäutiger oder angespannter.`
      : `${n} ist heute vielleicht dünnhäutiger als sonst.`);
  }

  // Bei einem Eintrag die Phase als Einordnung ergänzen
  if (entry && showPhase && phase && lines.length && !lines[0].includes('Phase') && !lines[0].includes('Periode')) {
    const label = phase === 'menstruation' ? `an Tag ${day} ihrer Periode`
      : phase === 'praemenstruell' ? 'in den Tagen vor ihrer Periode'
      : phase === 'ovulation' ? 'in der Phase rund um den Eisprung'
      : phase === 'follikel' ? 'in der Follikelphase' : 'in der Lutealphase';
    lines.push(`Sie ist gerade ${label}.`);
  }
  const shareable = (entry?.symptoms ?? []).filter((s) => s !== 'Lust');
  if (detailed && shareable.length) lines.push(`Dazu: ${joinDe(shareable)}.`);
  if (detailed && lowEnergy && !strongPain) lines.push('Ihre Energie ist heute niedrig.');

  // 2) Was du tun kannst
  const tips = tipsFor({ phase, day, strongPain, negative: negative.length > 0 || lowMood, good: entry?.mood >= 4 });
  lines.push(pick(tips, seed).replaceAll('{n}', n));

  if (showPhase && status && !status.overdue && status.daysUntilNextPeriod <= 3 && phase === 'praemenstruell') {
    lines.push(`Ihre Periode beginnt voraussichtlich in ${status.daysUntilNextPeriod} ${status.daysUntilNextPeriod === 1 ? 'Tag' : 'Tagen'}.`);
  }
  if (extra.trim()) lines.push('', extra.trim());
  return lines.join('\n');
}

function tipsFor({ phase, day, strongPain, negative, good }) {
  if (strongPain) return [
    'Sei geduldig und kümmere dich um {n}: Wärmflasche, Tee und ihr etwas abnehmen hilft viel.',
    'Frag {n}, ob du ihr etwas besorgen kannst – Wärme, Schmerzmittel, ihr Lieblingsessen.',
  ];
  if (negative) return [
    'Sei geduldig mit {n} und nimm gereizte Momente nicht persönlich. Zuhören hilft mehr als Lösungen.',
    'Gib {n} heute etwas mehr Raum und Ruhe – und frag, was ihr guttut.',
  ];
  if (good) return [
    'Ein schöner Tag für etwas Gemeinsames!',
    'Freu dich mit {n} – vielleicht passt heute ein spontanes Date.',
  ];
  switch (phase) {
    case 'menstruation': return day <= 2
      ? ['Sei geduldig und kümmere dich um {n}: Wärme, Tee und Ruhe tun jetzt gut.', 'Nimm {n} heute Aufgaben ab und plan einen ruhigen Abend.']
      : ['Ein ruhiger Abend und etwas Fürsorge kommen bei {n} gerade gut an.'];
    case 'follikel': return ['Ein guter Zeitpunkt für Pläne, Sport oder etwas Neues zu zweit.', 'Vielleicht Lust auf eine gemeinsame Unternehmung?'];
    case 'ovulation': return ['Ein guter Tag für ein Date oder etwas Aktives zu zweit.', 'Nutzt die Energie – vielleicht ein Ausflug oder Sport zusammen?'];
    case 'luteal': return ['Ein gemütlicher Abend mit gutem Essen passt jetzt gut.', 'Plant lieber etwas Ruhiges – Film, Kochen, Spaziergang.'];
    case 'praemenstruell': return ['Sei geduldig mit {n} und nimm gereizte Momente nicht persönlich.', 'Kleine Gesten zählen jetzt doppelt: Snack, Umarmung, Zuhören.'];
    default: return ['Frag {n} einfach, wie es ihr heute geht.'];
  }
}

function joinDe(list) {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} und ${list.at(-1)}`;
}
