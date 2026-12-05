// Gemeinsamer Zustand der App und Aktionen, die mehrere Ansichten brauchen.
import { addDays, todayISO, cycleProfile, statusFor } from './cycle.js';
import * as store from './store.js';

export const state = {
  data: null,
  secret: null, // Schlüssel nur im Arbeitsspeicher, solange PIN aktiv ist
  view: 'heute',
  calMonth: null,
  calSelected: null,
  insightsTab: 'muster',
  partnerExtra: '',
};

let router = () => {};
export const setRouter = (fn) => { router = fn; };
export const go = (view, opts) => router(view, opts);
export const rerender = () => router(state.view, { keepScroll: true });

export const today = () => todayISO();
export const profile = () => cycleProfile(state.data.periodDays, state.data.settings, today());
export const statusToday = () => statusFor(today(), profile(), today());

export async function persist() {
  await store.save(state.data, state.secret);
}

export function applyTheme() {
  const t = state.data?.settings.theme ?? 'light';
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#111517' : '#F3F4F5');
}

/** Periode beginnt: heute + erwartete Folgetage vormerken (Folgetage lassen sich mit „Ist vorbei“ kürzen). */
export async function startPeriod(date = today()) {
  const len = profile().periodLength;
  const days = new Set(state.data.periodDays);
  for (let i = 0; i < len; i++) days.add(addDays(date, i));
  state.data.periodDays = [...days].sort();
  await persist();
}

/** Periode ist vorbei: alle Tage ab dem angegebenen Datum aus der laufenden Periode entfernen. */
export async function endPeriod(fromDate = today()) {
  state.data.periodDays = state.data.periodDays.filter((d) => d < fromDate);
  await persist();
}

export async function togglePeriodDay(date, on) {
  const days = new Set(state.data.periodDays);
  if (on) days.add(date); else days.delete(date);
  state.data.periodDays = [...days].sort();
  await persist();
}

/** Läuft gerade eine Periode (heute ist ein Periodentag)? */
export function periodRunning() {
  return state.data.periodDays.includes(today());
}

/** Beispieldaten: vier vergangene Zyklen mit realistischen Einträgen. */
export function demoData() {
  const d = store.emptyData();
  Object.assign(d.settings, { name: 'Lena', partnerName: 'Jonas' });
  d.onboarded = true;
  const t = today();
  const lens = [29, 27, 30, 28];
  let start = addDays(t, -(lens.reduce((a, b) => a + b, 0) + 9));
  let seed = 11;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  for (let c = 0; c <= lens.length; c++) {
    const plen = 4 + (c % 2);
    for (let i = 0; i < plen; i++) {
      const day = addDays(start, i);
      if (day <= t) d.periodDays.push(day);
    }
    const cycleLen = lens[c] ?? 40;
    for (let i = 0; i < cycleLen; i++) {
      const day = addDays(start, i);
      if (day >= t) break;
      if (rnd() < 0.3) continue;
      const late = i >= cycleLen - 6;
      const period = i < plen;
      const peak = i >= 11 && i <= 16;
      const e = {
        mood: clamp(Math.round((late ? 2.3 : peak ? 4.4 : period ? 3 : 3.8) + (rnd() - 0.5)), 1, 5),
        energy: clamp(Math.round((late ? 2.3 : peak ? 4.6 : period ? 2.2 : 3.6) + (rnd() - 0.5)), 1, 5),
        sleep: late ? (rnd() < 0.5 ? 1 : 2) : rnd() < 0.6 ? 3 : 2,
        pain: period ? clamp(Math.round((i < 2 ? 7 : 3) + (rnd() * 2 - 1)), 0, 10) : late ? Math.round(rnd() * 3) : 0,
      };
      if (period) e.flow = i < 2 ? 4 : i < 3 ? 3 : 2;
      const f = [];
      if (late && rnd() < 0.7) f.push(rnd() < 0.5 ? 'gereizt' : 'angespannt');
      if (late && rnd() < 0.4) f.push('sensibel');
      if (peak && rnd() < 0.6) f.push('voller Energie');
      if (!late && !period && rnd() < 0.3) f.push('glücklich');
      if (period && rnd() < 0.4) f.push('kuschelbedürftig');
      if (f.length) e.feelings = f;
      const sy = [];
      if (period && i < 2) sy.push('Krämpfe');
      if (late && rnd() < 0.5) sy.push('Brustspannen');
      if (late && rnd() < 0.4) sy.push('Heißhunger');
      if (period && rnd() < 0.5) sy.push('müde');
      if (sy.length) e.symptoms = sy;
      d.entries[day] = e;
    }
    start = addDays(start, cycleLen);
  }
  return d;
}
