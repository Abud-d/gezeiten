import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, cycleProfile, statusFor, cycleDayAverages, smooth } from '../js/cycle.js';
import { partnerMessage, buildPlan, genitive } from '../js/messages.js';

const settings = { cycleLength: 28, periodLength: 5, lutealLength: 13 };
const range = (start, n) => Array.from({ length: n }, (_, i) => addDays(start, i));
const prof = cycleProfile(range('2026-12-10', 5), settings);
const at = (date) => statusFor(date, prof, '2026-12-10');

test('Tag 1 der Periode: Hinweis auf Schmerzen und Fürsorge', () => {
  const m = partnerMessage({ name: 'Lena', partnerName: 'Jonas', status: at('2026-12-10'), tone: 'liebevoll' });
  assert.match(m, /^Hallo Jonas,/);
  assert.doesNotMatch(m, /\p{Extended_Pictographic}/u, 'keine Emojis in Nachrichten');
  assert.match(m, /Lena ist an Tag 1 ihrer Periode/);
  assert.match(m, /Schmerzen sind jetzt oft am stärksten/);
});

test('Eisprung-Phase: viel Energie', () => {
  const m = partnerMessage({ name: 'Lena', status: statusFor('2026-12-24', prof, '2026-12-10') });
  assert.match(m, /rund um den Eisprung/);
  assert.match(m, /Energie und Power/);
});

test('Eintrag schlägt Prognose, Detailstufe steuert Inhalte', () => {
  const entry = { mood: 2, pain: 8, feelings: ['gereizt'], symptoms: ['Kopfschmerzen', 'Lust'] };
  const s = statusFor('2026-12-16', prof, '2026-12-16');
  const full = partnerMessage({ name: 'Lena', status: s, entry, detail: 'ausfuehrlich' });
  assert.match(full, /starke Schmerzen \(8 von 10\)/);
  assert.match(full, /gereizt/);
  assert.match(full, /Kopfschmerzen/);
  assert.doesNotMatch(full, /Lust/, 'private Symptome werden nie geteilt');
  assert.match(full, /Follikelphase/);

  const min = partnerMessage({ name: 'Lena', status: s, entry, detail: 'minimal' });
  assert.doesNotMatch(min, /Follikelphase|8 von 10|Kopfschmerzen/);
});

test('Tonarten haben eigene Anrede', () => {
  const s = at('2026-12-10');
  assert.match(partnerMessage({ name: 'Lena', status: s, tone: 'sachlich' }), /^Kurzes Update/);
  assert.match(partnerMessage({ name: 'Lena', status: s, tone: 'locker' }), /^Lenas Tageswetter/);
  assert.equal(genitive('Doris'), 'Doris’');
});

test('Überfällig wird nur ausführlich erwähnt', () => {
  const s = statusFor('2027-01-09', prof, '2027-01-09');
  assert.doesNotMatch(partnerMessage({ name: 'Lena', status: s }), /auf sich warten/);
  assert.match(partnerMessage({ name: 'Lena', status: s, detail: 'ausfuehrlich' }), /seit 3 Tagen auf sich warten/);
});

test('Nachrichtenplan: ein einzeiliger Text pro Tag', () => {
  const data = { settings: { name: 'Lena', partnerName: 'Jonas', partnerDetail: 'standard', partnerTone: 'liebevoll' }, entries: {} };
  const plan = buildPlan({ data, profile: prof, today: '2026-12-12', days: 30 });
  assert.equal(Object.keys(plan).length, 30);
  assert.ok(Object.values(plan).every((t) => !t.includes('\n') && t.length > 20));
  assert.match(plan['2027-01-07'], /Tag 1 ihrer Periode/, 'Prognose für die nächste Periode');
});

test('Durchschnitt je Zyklustag und Glättung', () => {
  const entries = { '2026-12-10': { mood: 2, energy: 1 }, '2026-12-11': { mood: 4 } };
  const avg = cycleDayAverages(entries, prof, '2026-12-12');
  assert.equal(avg.length, 28);
  assert.deepEqual(avg[0], { day: 1, mood: 2, energy: 1, n: 1 });
  assert.equal(avg[2].mood, null);
  assert.deepEqual(smooth([2, 4, null, null]), [3, 3, 4, null]);
});
