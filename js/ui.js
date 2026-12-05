// Kleine Helfer für die Oberfläche.
import { toDate } from './cycle.js';
export { icon } from './icons.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const fmt = (iso, opts = { day: 'numeric', month: 'long' }) => toDate(iso).toLocaleDateString('de-DE', { ...opts, timeZone: 'UTC' });
export const fmtLong = (iso) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' });
export const num = (v) => String(v).replace('.', ',');
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export const initial = (name) => (name || '').trim().charAt(0).toUpperCase();

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 5) return 'Gute Nacht';
  if (h < 11) return 'Guten Morgen';
  if (h < 18) return 'Guten Tag';
  if (h < 22) return 'Guten Abend';
  return 'Gute Nacht';
}

export function toast(text) {
  const t = document.getElementById('toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2600);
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
// Tippen auf den abgedunkelten Hintergrund schließt das Sheet
document.addEventListener('click', (e) => {
  if (e.target === sheet()) closeSheet();
});

export function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Öffnet eine andere App (WhatsApp, Nachrichten). Bleibt die Seite sichtbar,
 * war die App vermutlich nicht installiert – dann gibt es einen Hinweis.
 */
export function openExternalApp(url, failText) {
  let left = false;
  const onHide = () => { left = true; };
  document.addEventListener('visibilitychange', onHide, { once: true });
  window.addEventListener('blur', onHide, { once: true });
  location.href = url;
  setTimeout(() => {
    document.removeEventListener('visibilitychange', onHide);
    window.removeEventListener('blur', onHide);
    if (!left && document.visibilityState === 'visible') toast(failText);
  }, 1600);
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

/** Logo als Inline-SVG (Einrichtung und Sperre) */
export const LOGO = `<svg class="logo" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#2C6267"/><circle cx="256" cy="232" r="122" fill="none" stroke="#F3F4F5" stroke-width="30" stroke-dasharray="60 32"/><circle cx="256" cy="110" r="36" fill="#D9707D" stroke="#2C6267" stroke-width="12"/><path d="M104 412c38-26 76-26 114 0s76 26 114 0 76-26 114 0" fill="none" stroke="#9CCFC4" stroke-width="22" stroke-linecap="round"/></svg>`;
