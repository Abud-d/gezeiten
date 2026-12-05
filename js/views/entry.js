// Tageseintrag als Sheet: Periode, Stimmung, Energie, Schmerz, Schlaf, Gefühle, Körper, Notiz.
import { state, today, persist, rerender, togglePeriodDay } from '../state.js';
import { MOODS, ENERGY, SLEEP, FEELINGS, SYMPTOMS, FLOW, PAIN_WORDS } from '../science.js';
import { battery, drops, sleepIcon } from '../icons.js';
import { esc, fmtLong, openSheet, closeSheet, toast, icon } from '../ui.js';

const radio = (name, value, checked, inner) =>
  `<label class="pick"><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}><span>${inner}</span></label>`;

export function openEntry(date = today(), preset = {}) {
  const existing = state.data.entries[date];
  const e = { ...(existing ?? {}), ...preset };
  const isPeriod = state.data.periodDays.includes(date);
  const isToday = date === today();
  const pain = e.pain ?? 0;
  const flow = e.flow ?? (isPeriod ? 3 : 0);

  openSheet(`
    <form class="sheet-inner" id="entry-form" novalidate>
      <header class="sheet-head">
        <div><h2 id="sheet-title">${isToday ? 'Eintrag für heute' : 'Eintrag nachtragen'}</h2><p>${fmtLong(date)}</p></div>
        <button class="icon-btn" type="button" data-close aria-label="Schließen">${icon('close')}</button>
      </header>

      <section class="card">
        <label class="toggle-row">
          <span class="section-title" style="margin:0">${icon('drop')}Periode</span>
          <input class="switch" type="checkbox" name="period" ${isPeriod ? 'checked' : ''} aria-label="Periodentag">
        </label>
        <div class="pick-row flow-opts" id="flow-opts" role="radiogroup" aria-label="Stärke der Blutung" ${isPeriod ? '' : 'hidden'}>
          ${FLOW.map((f, i) => radio('flow', i, flow === i, `${drops(i)}<span class="tx">${f.replace('Schmierblutung', 'Schmier&shy;blutung')}</span>`)).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-title">${icon('mood')}Stimmung</div>
        <div class="pick-row" role="radiogroup" aria-label="Stimmung">
          ${MOODS.map((m) => radio('mood', m.value, e.mood === m.value, `${icon(m.icon)}<span class="tx">${m.label}</span>`)).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-title">${icon('energy')}Energie</div>
        <div class="pick-row" role="radiogroup" aria-label="Energie">
          ${ENERGY.map((m) => radio('energy', m.value, e.energy === m.value, `${battery(m.value)}<span class="tx">${m.label}</span>`)).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-title">${icon('pain')}Schmerzen</div>
        <div class="pain-box">
          <div class="pain-top"><span class="pain-val" id="pain-val">${pain} <small class="muted">von 10</small></span><span class="pain-word" id="pain-word">${PAIN_WORDS[pain]}</span></div>
          <input class="pain" type="range" name="pain" min="0" max="10" step="1" value="${pain}" aria-label="Schmerzstärke von 0 bis 10" aria-describedby="pain-word">
          <div class="scale-ends"><span>keine</span><span>unerträglich</span></div>
        </div>
      </section>

      <section class="card">
        <div class="section-title">${icon('sleep')}Schlaf</div>
        <div class="pick-row three" role="radiogroup" aria-label="Schlaf">
          ${SLEEP.map((m) => radio('sleep', m.value, e.sleep === m.value, `${sleepIcon(m.value)}<span class="tx">${m.label}</span>`)).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-title">${icon('heart')}Gefühle</div>
        <div class="chips">${FEELINGS.map((f) => `<label class="chip"><input type="checkbox" name="feelings" value="${esc(f)}" ${(e.feelings ?? []).includes(f) ? 'checked' : ''}><span>${esc(f)}</span></label>`).join('')}</div>
      </section>

      <section class="card">
        <div class="section-title">${icon('body')}Körper</div>
        <div class="chips">${SYMPTOMS.map((s) => `<label class="chip"><input type="checkbox" name="symptoms" value="${esc(s)}" ${(e.symptoms ?? []).includes(s) ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('')}</div>
        <p class="hint" style="margin-top:10px">„Lust“ wird nie mit deinem Partner geteilt.</p>
      </section>

      <section class="card">
        <label class="field"><span>Notiz <small class="muted">(nur für dich)</small></span>
          <textarea name="note" rows="3" maxlength="600">${esc(e.note ?? '')}</textarea>
        </label>
      </section>

      <footer class="sheet-foot">
        ${existing ? `<button class="btn danger" type="button" id="del-entry">${icon('trash')}Löschen</button>` : ''}
        <button class="btn primary" type="submit">${icon('check')}Speichern</button>
      </footer>
    </form>`);

  const form = document.getElementById('entry-form');
  let painTouched = e.pain != null;

  form.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.name === 'pain') {
      painTouched = true;
      form.querySelector('#pain-val').innerHTML = `${el.value} <small class="muted">von 10</small>`;
      form.querySelector('#pain-word').textContent = PAIN_WORDS[el.value];
    }
    if (el.name === 'period') {
      form.querySelector('#flow-opts').hidden = !el.checked;
      if (el.checked && form.querySelector('[name=flow][value="0"]').checked) form.querySelector('[name=flow][value="3"]').checked = true;
    }
  });
  form.querySelector('[data-close]').addEventListener('click', closeSheet);

  form.querySelector('#del-entry')?.addEventListener('click', async () => {
    if (!confirm('Diesen Eintrag löschen?')) return;
    delete state.data.entries[date];
    await persist();
    closeSheet();
    toast('Eintrag gelöscht');
    rerender();
  });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = new FormData(form);
    const numOrUndef = (k) => (f.get(k) ? Number(f.get(k)) : undefined);
    const entry = {
      mood: numOrUndef('mood'),
      energy: numOrUndef('energy'),
      sleep: numOrUndef('sleep'),
      pain: painTouched ? Number(f.get('pain')) : undefined,
      flow: f.get('period') ? Number(f.get('flow') ?? 3) || undefined : undefined,
      feelings: f.getAll('feelings'),
      symptoms: f.getAll('symptoms'),
      note: f.get('note').trim(),
    };
    for (const k of Object.keys(entry)) {
      const v = entry[k];
      if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) delete entry[k];
    }
    await togglePeriodDay(date, !!f.get('period'));
    if (Object.keys(entry).length) state.data.entries[date] = entry; else delete state.data.entries[date];
    await persist();
    closeSheet();
    toast('Eintrag gespeichert');
    rerender();
  });
}
