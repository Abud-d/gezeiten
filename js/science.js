// Wissen zu den Zyklusphasen – im Dezember 2026 neu recherchiert und mit Quellen belegt.
// Grundsatz: Wir beschreiben Tendenzen („viele erleben …“), keine Vorschriften.
// Jeder Körper ist anders; deshalb zeigt die App zusätzlich das persönliche Muster.

export const SOURCES = {
  bull2019: {
    text: 'Bull JR et al. (2019): Real-world menstrual cycle characteristics of more than 600,000 menstrual cycles. npj Digital Medicine 2:83.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/31482137/',
  },
  munro2018: {
    text: 'Munro MG, Critchley HOD, Fraser IS (2018): The two FIGO systems for normal and abnormal uterine bleeding symptoms. Int J Gynecol Obstet 143:393–408.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/30198563/',
  },
  fehring2006: {
    text: 'Fehring RJ, Schneider M, Raviele K (2006): Variability in the phases of the menstrual cycle. J Obstet Gynecol Neonatal Nurs 35:376–384.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/16700687/',
  },
  wilcox1995: {
    text: 'Wilcox AJ, Weinberg CR, Baird DD (1995): Timing of sexual intercourse in relation to ovulation. N Engl J Med 333:1517–1521.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/7477165/',
  },
  johnson2018: {
    text: 'Johnson S, Marriott L, Zinaman M (2018): Can apps and calendar methods predict ovulation with accuracy? Curr Med Res Opin 34:1587–1594.',
    url: 'https://www.tandfonline.com/doi/10.1080/03007995.2018.1475348',
  },
  iacovides2015: {
    text: 'Iacovides S, Avidon I, Baker FC (2015): What we know about primary dysmenorrhea today: a critical review. Hum Reprod Update 21:762–778.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26346058/',
  },
  acog760: {
    text: 'ACOG Committee Opinion No. 760 (2018): Dysmenorrhea and Endometriosis in the Adolescent. Obstet Gynecol 132:e249–e258.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/30461694/',
  },
  heat2018: {
    text: 'Jo J, Lee SH (2018): Heat therapy for primary dysmenorrhea: a systematic review and meta-analysis. Sci Rep 8:16252.',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6214933/',
  },
  armour2019: {
    text: 'Armour M et al. (2019): Exercise for dysmenorrhoea. Cochrane Database Syst Rev, CD004142.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/31538328/',
  },
  pierson2021: {
    text: 'Pierson E et al. (2021): Daily, weekly, seasonal and menstrual cycles in women’s mood, behaviour and vital signs. Nature Human Behaviour 5:716–725.',
    url: 'https://www.nature.com/articles/s41562-020-01046-9',
  },
  romans2012: {
    text: 'Romans S et al. (2012): Mood and the menstrual cycle: a review of prospective data studies. Gender Medicine 9:361–384.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/23036262/',
  },
  reilly2024: {
    text: 'Reilly TJ et al. (2024): The prevalence of premenstrual dysphoric disorder: systematic review and meta-analysis. J Affect Disord 349:534–540.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38199397/',
  },
  halbreich2003: {
    text: 'Halbreich U et al. (2003): The prevalence, impairment, impact, and burden of premenstrual dysphoric disorder (PMS/PMDD). Psychoneuroendocrinology 28:1–23.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/12892987/',
  },
  roney2013: {
    text: 'Roney JR, Simmons ZL (2013): Hormonal predictors of sexual motivation in natural menstrual cycles. Hormones and Behavior 63:636–645.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/23601091/',
  },
  tucker2024: {
    text: 'Tucker JAL et al. (2024): The effect of the menstrual cycle on energy intake: a systematic review and meta-analysis. Nutrition Reviews 83:e866.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/39008822/',
  },
  shechter2010: {
    text: 'Shechter A, Boivin DB (2010): Sleep, hormones, and circadian rhythms throughout the menstrual cycle in healthy women and women with PMDD. Int J Endocrinol 2010:259345.',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2817387/',
  },
  ussher2017: {
    text: 'Ussher JM, Perz J (2017): Evaluation of the relative efficacy of a couple cognitive-behaviour therapy for premenstrual disorders. PLoS ONE 12:e0175068.',
    url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0175068',
  },
  dsm5: {
    text: 'American Psychiatric Association (2013): Diagnostic and Statistical Manual of Mental Disorders, 5. Auflage (DSM-5) – Prämenstruelle dysphorische Störung.',
    url: '',
  },
};

/**
 * Für jede Phase:
 * - headline: freundlicher Ein-Satz-Überblick für die Startseite
 * - tiles: Energie / Stimmung / Körper – level (1–5) steuert die kleine Anzeige
 */
export const PHASE_INFO = {
  menstruation: {
    name: 'Menstruation',
    short: 'Periode',
    emoji: '🌑',
    headline: 'Zeit, es dir leicht zu machen',
    intro: 'Dein Körper erneuert sich. Wärme, Ruhe und kleine Pausen tun jetzt besonders gut.',
    hormones: 'Östrogen und Progesteron sind auf ihrem Tiefpunkt. Die Gebärmutter löst ihre Schleimhaut ab; Botenstoffe namens Prostaglandine lassen sie sich zusammenziehen – das spürst du als Krämpfe.',
    tiles: {
      energy: { level: 2, label: 'eher niedrig', text: 'Viele sind an den ersten Tagen müder. Gegen Ende kommt die Energie meist zurück.' },
      mood: { level: 3, label: 'gemischt', text: 'Oft eine Mischung aus Erleichterung und dem Wunsch nach Rückzug.' },
      body: { level: 4, label: 'Krämpfe möglich', text: 'Regelschmerzen beginnen meist mit der Blutung und lassen nach zwei bis drei Tagen nach.' },
    },
    common: ['Krämpfe im Unterleib', 'Rückenschmerzen', 'Müdigkeit', 'Kopfschmerzen'],
    care: [
      { icon: '🔥', text: 'Wärme auf Bauch oder Rücken lindert Regelschmerzen – in Studien ähnlich gut wie leichte Schmerzmittel.' },
      { icon: '🚶‍♀️', text: 'Sanfte Bewegung wie Spazierengehen oder Yoga kann Krämpfe lindern.' },
      { icon: '💊', text: 'Schmerzmittel wie Ibuprofen wirken am besten, wenn du sie früh nimmst – nicht erst, wenn es kaum auszuhalten ist.' },
      { icon: '🥣', text: 'Eisenreiche Kost (Hülsenfrüchte, Haferflocken, grünes Gemüse) gleicht den Blutverlust aus.' },
    ],
    sources: ['iacovides2015', 'acog760', 'heat2018', 'armour2019'],
  },
  follikel: {
    name: 'Follikelphase',
    short: 'Follikel',
    emoji: '🌒',
    headline: 'Deine Energie kommt zurück',
    intro: 'Östrogen steigt, und viele fühlen sich von Tag zu Tag frischer und unternehmungslustiger.',
    hormones: 'Östrogen steigt stetig an, und in einem Eierstock reift ein Eibläschen heran. Diese Phase schwankt von Zyklus zu Zyklus am stärksten – sie entscheidet, ob ein Zyklus kurz oder lang wird.',
    tiles: {
      energy: { level: 4, label: 'steigt', text: 'Viele haben jetzt mehr Antrieb und Lust auf Bewegung.' },
      mood: { level: 4, label: 'meist stabil', text: 'Häufig ausgeglichen, offen und motiviert.' },
      body: { level: 1, label: 'meist ruhig', text: 'In dieser Phase gibt es selten Beschwerden.' },
    },
    common: ['mehr Antrieb', 'Lust auf Neues', 'wenig Beschwerden'],
    care: [
      { icon: '🗓️', text: 'Ein guter Zeitpunkt, um Neues anzufangen oder anstrengende Aufgaben einzuplanen.' },
      { icon: '🏃‍♀️', text: 'Wenn dir danach ist: intensiveres Training fühlt sich jetzt für viele gut an.' },
      { icon: '☕', text: 'Verabredungen und Unternehmungen passen oft besonders gut in diese Tage.' },
    ],
    sources: ['fehring2006', 'bull2019'],
  },
  ovulation: {
    name: 'Rund um den Eisprung',
    short: 'Eisprung',
    emoji: '🌕',
    headline: 'Dein Hoch im Zyklus',
    intro: 'Östrogen erreicht seinen Gipfel. Viele fühlen sich jetzt besonders wach, gesellig und selbstbewusst.',
    hormones: 'Östrogen erreicht seinen Höhepunkt, ein Anstieg des Hormons LH löst den Eisprung aus. Fruchtbar sind die fünf Tage davor und der Eisprungtag selbst.',
    tiles: {
      energy: { level: 5, label: 'oft hoch', text: 'Viele berichten jetzt von ihrem Energie-Hoch.' },
      mood: { level: 4, label: 'oft gut', text: 'Häufig gesellig und selbstbewusst; bei vielen auch mehr Lust auf Nähe.' },
      body: { level: 2, label: 'evtl. Ziehen', text: 'Manche spüren kurz einen einseitigen „Mittelschmerz“.' },
    },
    common: ['mehr Lust auf Nähe', 'dehnbarer, klarer Ausfluss', 'kurzer Mittelschmerz'],
    care: [
      { icon: '⚠️', text: 'Jetzt ist die Wahrscheinlichkeit einer Schwangerschaft am höchsten. Gezeiten ist keine Verhütungsmethode.' },
      { icon: '🎉', text: 'Nutze die Energie: Sport, Projekte, Zeit mit Menschen, die dir guttun.' },
    ],
    sources: ['wilcox1995', 'roney2013', 'johnson2018'],
  },
  luteal: {
    name: 'Lutealphase',
    short: 'Luteal',
    emoji: '🌖',
    headline: 'Gemütlichkeit darf sein',
    intro: 'Progesteron steigt und macht viele ruhiger. Dein Körper braucht jetzt etwas mehr Energie und Schlaf.',
    hormones: 'Nach dem Eisprung bildet der Gelbkörper Progesteron, die Körpertemperatur steigt leicht. Diese Phase ist recht konstant: im Mittel etwa 12 bis 13 Tage.',
    tiles: {
      energy: { level: 3, label: 'ruhiger', text: 'Weniger Tatendrang, mehr Lust auf Gemütlichkeit.' },
      mood: { level: 3, label: 'meist stabil', text: 'Bei manchen beginnt langsam mehr Empfindlichkeit.' },
      body: { level: 2, label: 'mehr Hunger', text: 'Der Körper verbraucht jetzt etwas mehr Energie – Appetit ist normal.' },
    },
    common: ['mehr Appetit', 'etwas mehr Müdigkeit', 'höhere Körpertemperatur'],
    care: [
      { icon: '🍲', text: 'Regelmäßige, sättigende Mahlzeiten halten den Blutzucker stabil – du isst jetzt im Schnitt etwas mehr, und das ist in Ordnung.' },
      { icon: '😴', text: 'Gönn dir mehr Schlaf. Viele schlafen in der zweiten Zyklushälfte unruhiger.' },
      { icon: '🧘‍♀️', text: 'Ausdauer statt Höchstleistung: moderates Training fühlt sich oft besser an.' },
    ],
    sources: ['bull2019', 'tucker2024', 'shechter2010'],
  },
  praemenstruell: {
    name: 'Tage vor der Periode',
    short: 'Vor der Periode',
    emoji: '🌘',
    headline: 'Sei besonders lieb zu dir',
    intro: 'Die Hormone fallen ab. Manche merken davon kaum etwas, andere sind dünnhäutiger, müder oder angespannter.',
    hormones: 'Östrogen und Progesteron fallen ab. Bei empfindlichen Menschen löst gerade dieser Abfall prämenstruelle Beschwerden (PMS) aus. Sie enden meist kurz nach Beginn der Periode.',
    tiles: {
      energy: { level: 2, label: 'oft niedriger', text: 'Viele brauchen jetzt mehr Pausen.' },
      mood: { level: 2, label: 'empfindlicher', text: 'Im Durchschnitt sinkt die Stimmung vor der Periode leicht – bei manchen stark, bei anderen gar nicht.' },
      body: { level: 3, label: 'PMS möglich', text: 'Brustspannen, Blähungen, Heißhunger oder Kopfschmerzen sind häufig.' },
    },
    common: ['Brustspannen', 'Blähungen', 'Heißhunger', 'unruhiger Schlaf', 'Reizbarkeit'],
    care: [
      { icon: '🌳', text: 'Bewegung an der frischen Luft hilft vielen bei innerer Anspannung.' },
      { icon: '🫖', text: 'Manchen hilft weniger Koffein, Salz und Alkohol gegen Spannungsgefühle.' },
      { icon: '📝', text: 'Plane realistisch und nimm dir nicht zu viel vor.' },
      { icon: '🩺', text: 'Bricht deine Stimmung jeden Zyklus stark ein? Das ist behandelbar – sprich mit deiner Frauenärztin.' },
    ],
    sources: ['pierson2021', 'romans2012', 'halbreich2003', 'reilly2024'],
  },
};

/** Fakten für den Bereich „Wissen“ – jeweils mit Beleg. */
export const FACTS = [
  { value: '29,3', unit: 'Tage', text: 'So lang war ein Zyklus im Mittel – in über 600 000 ausgewerteten Zyklen.', source: 'bull2019' },
  { value: '13', unit: '%', text: 'der Zyklen sind genau 28 Tage lang. Abweichungen sind also völlig normal.', source: 'bull2019' },
  { value: '24–38', unit: 'Tage', text: 'gelten als normale Zykluslänge, die Blutung dauert bis zu 8 Tage.', source: 'munro2018' },
  { value: '6', unit: 'Tage', text: 'umfasst das fruchtbare Fenster: die fünf Tage vor dem Eisprung und der Eisprungtag.', source: 'wilcox1995' },
];

export const RESEARCH = [
  {
    title: 'Folgt die Stimmung dem Zyklus?',
    text: 'Eine große Auswertung mit Daten von über drei Millionen Frauen fand im Durchschnitt ein Stimmungstief kurz vor der Periode. Eine Übersichtsarbeit über 47 Studien zeigt aber: Bei vielen gibt es gar keinen messbaren Zusammenhang. Deshalb lernt Gezeiten vor allem aus deinen eigenen Einträgen.',
    sources: ['pierson2021', 'romans2012'],
  },
  {
    title: 'Wie genau sind Vorhersagen?',
    text: 'Der Eisprung verschiebt sich von Zyklus zu Zyklus. Apps, die nur mit der Zykluslänge rechnen – auch Gezeiten –, treffen den Eisprungtag deshalb oft nicht genau. Prognosen sind Orientierung, keine Verhütung.',
    sources: ['johnson2018', 'fehring2006'],
  },
  {
    title: 'PMS und PMDS',
    text: 'Viele kennen leichte Beschwerden vor der Periode. Etwa 13–18 % haben Beschwerden, die den Alltag spürbar beeinträchtigen. Rund 3 % erfüllen die Kriterien einer prämenstruellen dysphorischen Störung (PMDS). Für die Diagnose braucht es tägliche Aufzeichnungen über mindestens zwei Zyklen – genau die entstehen hier.',
    sources: ['halbreich2003', 'reilly2024', 'dsm5'],
  },
  {
    title: 'Warum es hilft, den Partner einzubeziehen',
    text: 'In einer Studie mit Paaren bewerteten Frauen mit prämenstruellen Beschwerden ihre Beziehung und die Unterstützung durch den Partner besser, wenn beide gemeinsam lernten, mit den Beschwerden umzugehen. Rückzug des Partners wird dagegen oft als Zurückweisung erlebt.',
    sources: ['ussher2017'],
  },
];

export const FAQ = [
  { q: 'Kann ich mit Gezeiten verhüten?', a: 'Nein. Die Prognosen beruhen auf Durchschnittswerten und können um mehrere Tage danebenliegen. Für Verhütung brauchst du eine geprüfte Methode.' },
  { q: 'Warum ändert sich meine Prognose?', a: 'Gezeiten rechnet mit dem Durchschnitt deiner letzten sechs Zyklen. Jede neue Periode macht die Vorhersage genauer.' },
  { q: 'Wann sollte ich zur Frauenärztin?', a: 'Wenn Zyklen regelmäßig kürzer als 24 oder länger als 38 Tage sind, die Blutung länger als 8 Tage dauert, Schmerzen dich trotz Schmerzmittel im Alltag stark einschränken oder deine Stimmung vor der Periode regelmäßig stark einbricht.' },
  { q: 'Wer kann meine Daten sehen?', a: 'Nur du. Alles bleibt auf diesem Gerät. Mit einer PIN werden die Daten zusätzlich verschlüsselt.' },
];

export const MOODS = [
  { value: 1, emoji: '😣', label: 'mies' },
  { value: 2, emoji: '😕', label: 'nicht so gut' },
  { value: 3, emoji: '😐', label: 'okay' },
  { value: 4, emoji: '🙂', label: 'gut' },
  { value: 5, emoji: '😄', label: 'super' },
];
export const ENERGY = [
  { value: 1, label: 'leer' },
  { value: 2, label: 'wenig' },
  { value: 3, label: 'normal' },
  { value: 4, label: 'viel' },
  { value: 5, label: 'voller Power' },
];
export const SLEEP = [
  { value: 1, emoji: '😫', label: 'schlecht' },
  { value: 2, emoji: '😌', label: 'okay' },
  { value: 3, emoji: '😴', label: 'erholsam' },
];
export const FEELINGS = [
  ['ruhig', '😌'], ['glücklich', '😊'], ['voller Energie', '⚡'], ['verliebt', '🥰'], ['sensibel', '🥺'],
  ['gereizt', '😤'], ['angespannt', '😬'], ['traurig', '😢'], ['ängstlich', '😟'], ['kuschelbedürftig', '🤗'], ['unruhig', '🌀'],
];
export const SYMPTOMS = [
  ['Krämpfe', '〰️'], ['Rückenschmerzen', '🔻'], ['Kopfschmerzen', '🤕'], ['Brustspannen', '💢'], ['Blähungen', '🎈'],
  ['Heißhunger', '🍫'], ['Übelkeit', '🤢'], ['unreine Haut', '🫧'], ['müde', '🥱'], ['Konzentration schwer', '🌫️'], ['Lust', '🔥'],
];
export const FLOW = ['keine', 'Schmierblutung', 'leicht', 'mittel', 'stark'];
export const PAIN_WORDS = ['keine', 'kaum', 'leicht', 'leicht', 'mittel', 'mittel', 'deutlich', 'stark', 'stark', 'sehr stark', 'extrem'];

export const emojiFor = (list, name) => (list.find(([n]) => n === name) ?? [])[1] ?? '';
