// Eigenes Icon-Set für Gezeiten.
// Raster 24 × 24, Linienstärke 1,75, runde Enden. Alle Icons erben die Textfarbe (currentColor).

const P = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const F = 'fill="currentColor" stroke="none"';

const svg = (body, cls = '') => `<svg class="ico${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const g = (d) => `<path ${P} d="${d}"/>`;

const eyes = `<circle ${F} cx="9" cy="10" r="1.15"/><circle ${F} cx="15" cy="10" r="1.15"/>`;
const head = `<circle ${P} cx="12" cy="12" r="9"/>`;

const RAW = {
  // ---------- Navigation & Bedienung ----------
  home: g('M4 11 12 4.5l8 6.5v8a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z'),
  calendar: g('M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5zM4 9.5h16M8.5 3v4M15.5 3v4') + `<rect ${F} x="7.5" y="12.5" width="3" height="3" rx=".6"/>`,
  insights: g('M4 4v16h16M8 15.5l3.5-4 3 2.5L20 7'),
  heart: g('M12 19.5s-7.5-4.3-7.5-9.8A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.4c0 5.5-7.5 9.8-7.5 9.8z'),
  plus: g('M12 5v14M5 12h14'),
  settings: g('M4 7h9M17 7h3M4 17h3M11 17h9') + `<circle ${P} cx="15" cy="7" r="2.3"/><circle ${P} cx="9" cy="17" r="2.3"/>`,
  close: g('M6.5 6.5l11 11M17.5 6.5l-11 11'),
  left: g('M14.5 5.5 8 12l6.5 6.5'),
  right: g('M9.5 5.5 16 12l-6.5 6.5'),
  down: g('M6 9.5l6 6 6-6'),
  check: g('M5 12.5l4.5 4.5L19 7.5'),
  share: g('M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13'),
  copy: `<rect ${P} x="8.5" y="8.5" width="11" height="11" rx="2"/>` + g('M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5'),
  download: g('M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14'),
  upload: g('M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14'),
  lock: `<rect ${P} x="5" y="10.5" width="14" height="9.5" rx="2"/>` + g('M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2'),
  shield: g('M12 3.5 19 6v5.5c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z M9 12l2 2 4-4'),
  trash: g('M5 7h14M10 4h4M7 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h5.4a1.5 1.5 0 0 0 1.5-1.4L17 7M10.5 11v5M13.5 11v5'),
  info: `<circle ${P} cx="12" cy="12" r="9"/>` + g('M12 11v5.5M12 7.8v.1'),
  alert: g('M12 4 2.8 19.5h18.4z M12 10v4.5M12 17.2v.1'),
  external: g('M14 4.5h5.5V10M19.5 4.5 11 13M17 13.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V8.5A1.5 1.5 0 0 1 6 7h4.5'),
  user: `<circle ${P} cx="12" cy="8.5" r="3.8"/>` + g('M4.8 20c.8-3.7 3.6-5.8 7.2-5.8s6.4 2.1 7.2 5.8'),
  palette: g('M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.8 1.9-1.7 0-1.4-1.2-1.6-1.2-2.7 0-.9.7-1.6 1.7-1.6h2.1a3.9 3.9 0 0 0 4-4c0-3.9-3.8-7-8.5-7z') + `<circle ${F} cx="7.8" cy="11" r="1.1"/><circle ${F} cx="10.5" cy="7.6" r="1.1"/><circle ${F} cx="15" cy="7.9" r="1.1"/>`,
  clock: `<circle ${P} cx="12" cy="12" r="8.5"/>` + g('M12 7.5V12l3 2'),
  chat: g('M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-7.5L7 20.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5z'),
  phone: `<rect ${P} x="6.5" y="3" width="11" height="18" rx="2.5"/>` + g('M10.5 17.5h3'),
  book: g('M4 5.5c2.7-1.3 5.3-1.3 8 0 2.7-1.3 5.3-1.3 8 0V19c-2.7-1.3-5.3-1.3-8 0-2.7-1.3-5.3-1.3-8 0zM12 5.5V19'),
  chart: g('M5 20V11M10 20V5M15 20v-6M20 20V8'),
  note: g('M4.5 19.5h4l10-10-4-4-10 10zM13 7l4 4'),
  save: g('M5.5 4h10L20 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4z') + `<rect ${P} x="8" y="13" width="8" height="7" rx="1"/>` + g('M8 4v4h6'),
  sms: g('M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17h-7.5L7 20.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5zM8 10h.01M12 10h.01M16 10h.01'),
  whatsapp: '<path fill="currentColor" d="M12 2.5A9.4 9.4 0 0 0 3.9 16.7L2.6 21.4l4.8-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.2-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8.9-.3.2-.5 0a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.9 2 4.7 4.7 0 0 0 1 2.5 10.7 10.7 0 0 0 4.1 3.6c1.5.7 2.1.7 2.9.6a2.4 2.4 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3z"/>',
  android: g('M7 10.5h10v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 17.5zM7 10a5 5 0 0 1 10 0M8.5 4.5l1.2 1.7M15.5 4.5l-1.2 1.7M4.5 11v4.5M19.5 11v4.5') + `<circle ${F} cx="10" cy="8" r=".8"/><circle ${F} cx="14" cy="8" r=".8"/>`,
  apple: g('M15.5 3.5c-1.2.1-2.5.9-3 2.1M12 7.5c-1-.6-2.1-.9-3.2-.7C6.4 7.3 5 9.5 5 12.3c0 3.6 2.3 8.2 4.6 8.2 1 0 1.5-.6 2.4-.6s1.4.6 2.4.6c1.7 0 3.3-2.6 4.1-5a3.6 3.6 0 0 1-.4-6.4 4 4 0 0 0-3.3-2.1c-1.2 0-2 .5-2.8.5z'),

  // ---------- Zyklus ----------
  drop: g('M12 3.5c3 3.6 5.5 6.6 5.5 9.8a5.5 5.5 0 0 1-11 0c0-3.2 2.5-6.2 5.5-9.8z'),
  dropFill: `<path ${F} d="M12 3.5c3 3.6 5.5 6.6 5.5 9.8a5.5 5.5 0 0 1-11 0c0-3.2 2.5-6.2 5.5-9.8z"/>`,
  cycle: g('M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1M17.5 3.5v3.4h-3.4M6.5 20.5v-3.4h3.4'),
  range: g('M4 12h16M7.5 8.5 4 12l3.5 3.5M16.5 8.5 20 12l-3.5 3.5'),
  // Mondphasen als Symbole der Zyklusphasen
  'phase-menstruation': `<circle ${P} cx="12" cy="12" r="8.5"/><circle fill="currentColor" fill-opacity=".85" cx="12" cy="12" r="8.5"/>`,
  'phase-follikel': `<circle ${P} cx="12" cy="12" r="8.5"/><path ${F} d="M12 3.5a8.5 8.5 0 0 1 0 17 4.5 8.5 0 0 0 0-17z"/>`,
  'phase-ovulation': `<circle ${P} cx="12" cy="12" r="8.5"/><circle ${F} cx="12" cy="12" r="5.5"/>`,
  'phase-luteal': `<circle ${P} cx="12" cy="12" r="8.5"/><path ${F} d="M12 3.5a8.5 8.5 0 0 0 0 17z"/>`,
  'phase-praemenstruell': `<circle ${P} cx="12" cy="12" r="8.5"/><path ${F} d="M12 3.5a8.5 8.5 0 0 0 0 17 4.5 8.5 0 0 1 0-17z"/>`,

  // ---------- Befinden ----------
  'mood-1': head + eyes + g('M8.5 16.6c1-1.3 2.2-1.9 3.5-1.9s2.5.6 3.5 1.9M7.3 7.6l2.4 1M16.7 7.6l-2.4 1'),
  'mood-2': head + eyes + g('M9 16c.9-.8 1.9-1.1 3-1.1s2.1.3 3 1.1'),
  'mood-3': head + eyes + g('M9 15.3h6'),
  'mood-4': head + eyes + g('M8.8 14.2c.9 1.1 1.9 1.6 3.2 1.6s2.3-.5 3.2-1.6'),
  'mood-5': head + eyes + `<path ${F} d="M7.8 13.3h8.4a4.2 4.2 0 0 1-8.4 0z"/>`,
  energy: g('M13 3 5.5 13.5H11L10 21l7.5-10.5H12z'),
  mood: head + eyes + g('M8.8 14.2c.9 1.1 1.9 1.6 3.2 1.6s2.3-.5 3.2-1.6'),
  body: g('M3 12h3.5l2.2-5.5 3.8 11 2.4-5.5H21'),
  sleep: g('M19.5 14.5A8 8 0 1 1 9.5 4.5a6.3 6.3 0 0 0 10 10z'),
  pain: g('M12 4v9.5M9 16.5a3 3 0 1 0 6 0 3 3 0 0 0-1.5-2.6V5.5a1.5 1.5 0 0 0-3 0v8.4A3 3 0 0 0 9 16.5zM16.5 6.5h2M16.5 9.5h2'),

  // ---------- Empfehlungen ----------
  heat: g('M8.5 8h7v10.5a2.5 2.5 0 0 1-2.5 2.5h-2a2.5 2.5 0 0 1-2.5-2.5zM10.5 8V5h3v3M10.5 12.5c.7-.6.7-1.4 0-2M13.5 12.5c.7-.6.7-1.4 0-2M10.5 16.5c.7-.6.7-1.4 0-2M13.5 16.5c.7-.6.7-1.4 0-2'),
  walk: `<circle ${P} cx="13" cy="4.8" r="1.8"/>` + g('M10.5 20.5l2-5.5 2.5 2v3.5M8 11.5l2.8-3.3 3 .8 2 3.2 2.2.8M12.8 9 11.7 15'),
  pill: g('M9.6 19.5a4.4 4.4 0 0 1-6.2-6.2l6.9-6.9a4.4 4.4 0 0 1 6.2 6.2zM6.9 9.9l6.2 6.2'),
  bowl: g('M3.5 11.5h17a8.5 8.5 0 0 1-17 0zM9 8c0-1.2 1.2-1.6 1.2-2.8M13.5 8c0-1.2 1.2-1.6 1.2-2.8'),
  plan: g('M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5zM4 9.5h16M8.5 3v4M15.5 3v4M8.5 14.5l2 2 4-4'),
  dumbbell: g('M6.5 7.5v9M17.5 7.5v9M3.5 10v4M20.5 10v4M6.5 12h11'),
  cup: g('M5 9h11v4.5A5.5 5.5 0 0 1 10.5 19 5.5 5.5 0 0 1 5 13.5zM16 10.5h1.3a2.7 2.7 0 0 1 0 5.4H15.5M8 3.5v2.5M11.5 3.5v2.5'),
  spark: g('M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9zM18.5 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z'),
  leaf: g('M5 19c0-8.3 5-14 14.5-14 0 9.4-5.7 14-14.5 14zM5 19l7.5-7.5'),
  wave: g('M3 9c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0M3 15c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0'),
  stethoscope: g('M6 3.5v5.5a4 4 0 0 0 8 0V3.5M10 13v1.5a4.5 4.5 0 0 0 9 0V13') + `<circle ${P} cx="19" cy="11" r="2"/>`,
  tea: g('M5 9.5h11v3.5a5.5 5.5 0 0 1-11 0zM16 10.5h1.3a2.5 2.5 0 0 1 0 5H15.8M4 20.5h13M9 6.5c0-1 .8-1.4.8-2.4M12.5 6.5c0-1 .8-1.4.8-2.4'),
};

/** Icon als SVG-String. Unbekannte Namen liefern einen leeren String. */
export function icon(name, cls = '') {
  const body = RAW[name];
  return body ? svg(body, cls) : '';
}

/** Batterie-Symbol für die Energie-Skala (1–5 Balken). */
export function battery(level) {
  const bars = [0, 1, 2, 3, 4].map((i) => `<rect x="${4.6 + i * 2.9}" y="9.1" width="2.1" height="5.8" rx=".5" ${i < level ? F : 'fill="currentColor" fill-opacity=".14"'}/>`).join('');
  return svg(`<rect ${P} x="3" y="7.5" width="16" height="9" rx="2"/><path ${P} d="M21 10.5v3"/>${bars}`, 'battery');
}

/** Tropfen-Reihe für die Blutungsstärke (0–4). */
export function drops(n) {
  if (!n) return svg(g('M7 12h10'), 'drops');
  if (n === 1) return svg(`<circle ${F} cx="12" cy="12" r="1.8"/>`, 'drops');
  const k = n - 1; // leicht = 1, mittel = 2, stark = 3 Tropfen
  const one = (cx) => `<path ${F} transform="translate(${(cx - 6).toFixed(2)} 6.4) scale(.5)" d="M12 3.5c3 3.6 5.5 6.6 5.5 9.8a5.5 5.5 0 0 1-11 0c0-3.2 2.5-6.2 5.5-9.8z"/>`;
  return svg(Array.from({ length: k }, (_, i) => one(12 + (i - (k - 1) / 2) * 6.5)).join(''), 'drops');
}

/** Schlafqualität: Mond mit 1–3 Punkten. */
export function sleepIcon(level) {
  const dots = [0, 1, 2].map((i) => `<circle cx="${8 + i * 4}" cy="20.5" r="1.1" ${i < level ? F : 'fill="currentColor" fill-opacity=".18"'}/>`).join('');
  return svg(`<path ${P} d="M18.5 12.5A6.8 6.8 0 1 1 10 3.8a5.4 5.4 0 0 0 8.5 8.7z"/>${dots}`);
}
