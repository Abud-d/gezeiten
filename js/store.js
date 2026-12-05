// Lokale Speicherung. Nichts verlässt das Gerät.
// Mit PIN: AES-GCM-256, Schlüssel per PBKDF2-SHA-256 (250 000 Iterationen) aus der PIN abgeleitet.
// Der abgeleitete Schlüssel bleibt nur im Arbeitsspeicher, solange die App offen ist.

const PLAIN_KEY = 'gezeiten.data';
const VAULT_KEY = 'gezeiten.vault';
const ITERATIONS = 250000;

export function emptyData() {
  return {
    version: 1,
    settings: {
      name: '',
      partnerName: '',
      cycleLength: 28,
      periodLength: 5,
      lutealLength: 14,
      partnerDetail: 'standard',
      reminderTime: '20:00',
      theme: 'auto',
    },
    periodDays: [],
    entries: {}, // { 'YYYY-MM-DD': { mood, energy, pain, flow, feelings[], symptoms[], note } }
    onboarded: false,
  };
}

function b64(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** Leitet aus PIN + Salz einen Schlüssel ab. */
export async function deriveKey(pin, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  return { key, salt };
}

export async function encrypt(obj, { key, salt }) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return { app: 'gezeiten', encrypted: true, salt: b64(salt), iv: b64(iv), data: b64(ct) };
}

/** Entschlüsselt einen Tresor mit PIN. Wirft bei falscher PIN. */
export async function decryptWithPin(vault, pin) {
  const secret = await deriveKey(pin, unb64(vault.salt));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(vault.iv) }, secret.key, unb64(vault.data));
  return { data: migrate(JSON.parse(new TextDecoder().decode(pt))), secret };
}

export function isLocked() {
  return localStorage.getItem(VAULT_KEY) !== null;
}

export function loadPlain() {
  const raw = localStorage.getItem(PLAIN_KEY);
  return raw ? migrate(JSON.parse(raw)) : emptyData();
}

export function unlock(pin) {
  return decryptWithPin(JSON.parse(localStorage.getItem(VAULT_KEY)), pin);
}

/** Speichert – verschlüsselt, wenn ein Schlüssel vorhanden ist. */
export async function save(data, secret) {
  if (secret) {
    localStorage.setItem(VAULT_KEY, JSON.stringify(await encrypt(data, secret)));
    localStorage.removeItem(PLAIN_KEY);
  } else {
    localStorage.setItem(PLAIN_KEY, JSON.stringify(data));
    localStorage.removeItem(VAULT_KEY);
  }
}

export function wipe() {
  localStorage.removeItem(PLAIN_KEY);
  localStorage.removeItem(VAULT_KEY);
}

export function migrate(data) {
  const base = emptyData();
  return { ...base, ...data, settings: { ...base.settings, ...(data.settings ?? {}) } };
}
