import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, diffDays, groupPeriods, cycleLengths, cycleProfile, phaseForDay, statusFor,
  isPredictedPeriod, outlook, healthHints, personalPattern, pmddSignal, ovulationDay,
} from '../js/cycle.js';

const settings = { cycleLength: 28, periodLength: 5, lutealLength: 13 };
const range = (start, n) => Array.from({ length: n }, (_, i) => addDays(start, i));

test('Datumsrechnung über Monats- und Jahresgrenzen', () => {
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(diffDays('2026-03-28', '2026-03-30'), 2); // Zeitumstellung
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});

test('groupPeriods fasst Tage zusammen und toleriert einen fehlenden Tag', () => {
  const p = groupPeriods(['2026-12-10', '2026-12-11', '2026-12-13', '2027-01-08', '2026-12-12']);
  assert.deepEqual(p, [
    { start: '2026-12-10', end: '2026-12-13', length: 4 },
    { start: '2027-01-08', end: '2027-01-08', length: 1 },
  ]);
  assert.equal(groupPeriods(['2026-12-10', '2026-12-12']).length, 1);
  assert.equal(groupPeriods(['2026-12-10', '2026-12-13']).length, 2);
});

test('cycleLengths ignoriert unrealistische Abstände (Lücken in den Daten)', () => {
  const p = groupPeriods(['2026-01-01', '2026-01-30', '2026-05-01']);
  assert.deepEqual(cycleLengths(p).map((c) => c.length), [29]);
});

test('Ohne Verlauf gelten die Angaben aus der Einrichtung', () => {
  const prof = cycleProfile(['2026-12-01'], settings);
  assert.equal(prof.cycleLength, 28);
  assert.equal(prof.periodLength, 5);
  assert.equal(prof.basedOnCycles, 0);
});

test('Mit Verlauf: Durchschnitt der letzten Zyklen', () => {
  const days = [...range('2026-09-01', 5), ...range('2026-10-01', 4), ...range('2026-10-31', 6)];
  const prof = cycleProfile(days, settings);
  // 09-01 → 10-01 = 30, 10-01 → 10-31 = 30
  assert.equal(prof.cycleLength, 30);
  assert.equal(prof.periodLength, 5);
  assert.equal(prof.basedOnCycles, 2);
});

test('Standard-Lutealphase ist 13 Tage (Bull 2019, Fehring 2006)', () => {
  assert.equal(cycleProfile(['2026-12-01'], { cycleLength: 28, periodLength: 5 }).lutealLength, 13);
});

test('Laufende oder vorgemerkte Periode verfälscht die Periodendauer nicht', () => {
  const days = [...range('2026-10-01', 3), ...range('2026-10-29', 3), ...range('2026-11-26', 5)];
  // Die letzte Periode reicht bis 30.11. (vorgemerkt), heute ist der 27.11.
  assert.equal(cycleProfile(days, settings, '2026-11-27').periodLength, 3);
  assert.equal(cycleProfile(days, settings).periodLength, 4);
});

test('Phasen bei 28-Tage-Zyklus', () => {
  const prof = { cycleLength: 28, periodLength: 5, lutealLength: 13 };
  assert.equal(ovulationDay(prof), 15);
  assert.equal(phaseForDay(1, prof), 'menstruation');
  assert.equal(phaseForDay(5, prof), 'menstruation');
  assert.equal(phaseForDay(6, prof), 'follikel');
  assert.equal(phaseForDay(12, prof), 'follikel');
  assert.equal(phaseForDay(13, prof), 'ovulation');
  assert.equal(phaseForDay(16, prof), 'ovulation');
  assert.equal(phaseForDay(17, prof), 'luteal');
  assert.equal(phaseForDay(22, prof), 'luteal');
  assert.equal(phaseForDay(23, prof), 'praemenstruell');
  assert.equal(phaseForDay(28, prof), 'praemenstruell');
});

test('Beispiel aus der Idee: Periode ab 10.12.', () => {
  const prof = cycleProfile(range('2026-12-10', 5), settings);
  const s = statusFor('2026-12-10', prof, '2026-12-10');
  assert.equal(s.cycleDay, 1);
  assert.equal(s.phase, 'menstruation');
  assert.equal(s.nextPeriodStart, '2027-01-07');
  assert.equal(s.daysUntilNextPeriod, 28);
  const ov = statusFor('2026-12-24', prof, '2026-12-10');
  assert.equal(ov.cycleDay, 15);
  assert.ok(ov.ovulation && ov.fertile);
  assert.equal(statusFor('2026-12-09', prof, '2026-12-10'), null);
});

test('Zukünftige Zyklen werden vorhergesagt', () => {
  const prof = cycleProfile(range('2026-12-10', 5), settings);
  assert.equal(isPredictedPeriod('2027-01-07', prof, '2026-12-12'), true);
  assert.equal(isPredictedPeriod('2027-01-11', prof, '2026-12-12'), true);
  assert.equal(isPredictedPeriod('2027-01-12', prof, '2026-12-12'), false);
  assert.equal(isPredictedPeriod('2027-02-04', prof, '2026-12-12'), true);
  assert.equal(isPredictedPeriod('2026-12-11', prof, '2026-12-12'), false);
});

test('Restliche Tage einer gerade begonnenen Periode gelten als erwartet', () => {
  const prof = cycleProfile(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-29'], settings, '2026-11-29');
  assert.equal(isPredictedPeriod('2026-11-30', prof, '2026-11-29'), true);
  assert.equal(isPredictedPeriod('2026-12-04', prof, '2026-11-29'), false);
});

test('Überfällige Periode wird erkannt und Prognose verschiebt sich', () => {
  const prof = cycleProfile(range('2026-12-10', 5), settings);
  const s = statusFor('2027-01-09', prof, '2027-01-09');
  assert.equal(s.overdue, 3);
  assert.equal(s.phase, 'praemenstruell');
  assert.equal(isPredictedPeriod('2027-01-10', prof, '2027-01-09'), true);
});

test('Abgeschlossene Zyklen nutzen ihre echte Länge', () => {
  const days = [...range('2026-10-01', 4), ...range('2026-11-02', 4)]; // 32 Tage
  const prof = cycleProfile(days, { ...settings, cycleLength: 28 });
  const s = statusFor('2026-10-30', prof, '2026-11-10'); // Tag 30 von 32
  assert.equal(s.phase, 'praemenstruell');
  assert.equal(s.nextPeriodStart, '2026-11-02');
});

test('Ausblick reicht bis zum Zyklusende', () => {
  const prof = cycleProfile(range('2026-12-10', 5), settings);
  const o = outlook('2026-12-20', prof);
  assert.equal(o[0].cycleDay, 11);
  assert.equal(o.at(-1).cycleDay, 28);
  assert.equal(o.at(-1).phase, 'praemenstruell');
});

test('FIGO-Hinweise bei unregelmäßigen oder langen Zyklen', () => {
  const days = ['2026-01-01', '2026-01-21', '2026-03-01', '2026-03-21'].flatMap((d) => range(d, 4));
  const hints = healthHints(cycleProfile(days, settings));
  assert.ok(hints.some((h) => h.id === 'irregular'));
  const ok = healthHints(cycleProfile(['2026-01-01', '2026-01-29', '2026-02-26'].flatMap((d) => range(d, 4)), settings));
  assert.equal(ok.length, 0);
});

test('Persönliches Muster und PMDS-Signal', () => {
  const starts = ['2026-09-01', '2026-09-29', '2026-10-27', '2026-11-24'];
  const prof = cycleProfile(starts.flatMap((d) => range(d, 5)), settings);
  const entries = {};
  for (const s of starts.slice(0, 3)) {
    for (let i = 6; i < 10; i++) entries[addDays(s, i)] = { mood: 5, energy: 5 }; // Follikel
    for (let i = 23; i < 27; i++) entries[addDays(s, i)] = { mood: 2, energy: 2, feelings: ['gereizt'], pain: 3 }; // prämenstruell
  }
  const pattern = personalPattern(entries, prof, '2026-12-05');
  assert.equal(pattern.follikel.mood, 5);
  assert.equal(pattern.praemenstruell.mood, 2);
  assert.deepEqual(pattern.praemenstruell.feelings[0], ['gereizt', 1]);
  assert.equal(pmddSignal(entries, prof, '2026-12-05'), true);
  assert.equal(pmddSignal({}, prof, '2026-12-05'), false);
});
