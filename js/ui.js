// Kleine Helfer für die Oberfläche.
import { toDate } from './cycle.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const fmt = (iso, opts = { day: 'numeric', month: 'long' }) => toDate(iso).toLocaleDateString('de-DE', { ...opts, timeZone: 'UTC' });
export const fmtLong = (iso) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' });
export const num = (v) => String(v).replace('.', ',');
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export const initial = (name) => (name || '?').trim().charAt(0).toUpperCase();

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 5) return 'Gute Nacht';
  if (h < 11) return 'Guten Morgen';
  if (h < 17) return 'Hallo';
  if (h < 22) return 'Guten Abend';
  return 'Gute Nacht';
}

const $toast = () => document.getElementById('toast');
export function toast(text) {
  const t = $toast();
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ---- Bottom-Sheet ----
const sheet = () => document.getElementById('sheet');
export function openSheet(html) {
  const s = sheet();
  s.innerHTML = `<div class="grab" aria-hidden="true"></div>${html}`;
  if (!s.open) s.showModal();
  s.scrollTop = 0;
  return s;
}
export function closeSheet() {
  const s = sheet();
  if (s.open) s.close();
}
// Tippen auf den Hintergrund schließt das Sheet
document.addEventListener('click', (e) => {
  const s = sheet();
  if (e.target === s) closeSheet();
});

export function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

// ---- Icons (inline, damit nichts nachgeladen werden muss) ----
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}>${d}</svg>`;
const st = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
export const ICON = {
  close: svg(`<path d="M6 6l12 12M18 6 6 18" ${st}/>`),
  left: svg(`<path d="M15 5l-7 7 7 7" ${st}/>`),
  right: svg(`<path d="M9 5l7 7-7 7" ${st}/>`),
  down: svg(`<path d="M5 9l7 7 7-7" ${st}/>`, 'class="chev"'),
  share: svg(`<path d="M12 4v11M7 9l5-5 5 5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" ${st}/>`),
  copy: svg(`<rect x="8" y="8" width="12" height="12" rx="3" ${st}/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" ${st}/>`),
  sms: svg(`<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" ${st}/>`),
  whatsapp: svg('<path fill="currentColor" d="M12 2.5A9.4 9.4 0 0 0 3.9 16.7L2.6 21.4l4.8-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.2-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8.9-.3.2-.5 0a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.9 2 4.7 4.7 0 0 0 1 2.5 10.7 10.7 0 0 0 4.1 3.6c1.5.7 2.1.7 2.9.6a2.4 2.4 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3z"/>'),
  download: svg(`<path d="M12 4v11M7 10l5 5 5-5M5 20h14" ${st}/>`),
  lock: svg(`<rect x="5" y="10.5" width="14" height="10" rx="3" ${st}/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" ${st}/>`),
  check: svg(`<path d="M5 12.5l4.5 4.5L19 7.5" ${st}/>`),
  plus: svg(`<path d="M12 5v14M5 12h14" ${st}/>`),
};

/** Kleines Logo als Inline-SVG (für Einrichtung und Sperre) */
export const LOGO = `<svg class="logo" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="128" fill="#3B2652"/><circle cx="256" cy="236" r="128" fill="none" stroke="#F6F1FA" stroke-width="34" stroke-linecap="round" stroke-dasharray="66 36"/><circle cx="256" cy="108" r="40" fill="#E0577A" stroke="#3B2652" stroke-width="14"/><path d="M92 416c41-28 82-28 123 0s82 28 123 0 82-28 123 0" fill="none" stroke="#7FD6C1" stroke-width="24" stroke-linecap="round"/></svg>`;
