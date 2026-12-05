// Tageseintrag als Bottom-Sheet: Periode, Stimmung, Energie, Schlaf, Schmerz, Gefühle, Körper, Notiz.
import { state, today, persist, rerender, togglePeriodDay } from '../state.js';
import { MOODS, ENERGY, SLEEP, FEELINGS, SYMPTOMS, FLOW, PAIN_WORDS } from '../science.js';
import { esc, fmtLong, openSheet, closeSheet, toast, ICON } from '../ui.js';

const DROPS = ['', '·', '💧', '💧💧', '💧💧💧'];

function battery(level) {
  return `<span class="battery" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= level ? 'on' : ''}"></i>`).join('')}</span>`;
}

export function openEntry(date = today(), preset = {}) {
  const existing = state.data.entries[date];
  const e = { ...(existing ?? {}), ...preset };
  const isPeriod = state.data.periodDays.includes(date);
  const isToday = date === today();
  const pain = e.pain ?? 0;

  openSheet(`
    <form class="sheet-inner" id="entry-form" novalidate>
      <header class="sheet-head">
        <div>
          <h2 id="sheet-title">${isToday ? 'Wie geht es dir heute?' : 'Eintrag nachtragen'}</h2>
          <p>${fmtLong(date)}</p>
        </div>
        <button class="icon-btn" type="button" data-close aria-label="Schließen">${ICON.close}</button>
      </header>

      <section class="card">
        <label class="toggle-row">
          <span><strong>🩸 Periode</strong><br><span class="muted small">Hattest du an diesem Tag deine Blutung?</span></span>
          <input class="switch" type="checkbox" name="period" ${isPeriod ? 'checked' : ''}>
        </label>
        <div class="flow-opts" id="flow-opts" role="radiogroup" aria-label="Stärke der Blutung" ${isPeriod ? '' : 'hidden'}>
          ${FLOW.map((f, i) => `<label><input type="radio" name="flow" value="${i}" ${(e.flow ?? (isPeriod ? 3 : 0)) === i ? 'checked' : ''}><span><span class="drops">${DROPS[i]}</span>${f}</span></label>`).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-title">Stimmung</div>
        <div class="pick-row" role="radiogroup" aria-label="Stimmung">
          ${MOODS.map((m) => `<label class="pick"><input type="radio" name="mood" value="${m.value}" ${e.mood === m.value ? 'checked' : ''}><span><span class="em">${m.emoji}</span><span class="tx">${m.label}</span></span></label>`).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-title">Energie</div>
        <div class="pick-row" role="radiogroup" aria-label="Energie">
          ${ENERGY.map((m) => `<label class="pick"><input type="radio" name="energy" value="${m.value}" ${e.energy === m.value ? 'checked' : ''}><span>${battery(m.value)}<span class="tx">${m.label}</span></span></label>`).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-title">Schmerzen</div>
        <div class="pain-box">
          <div class="pain-top"><span class="pain-val" id="pain-val">${pain}<small class="muted"> / 10</small></span><span class="pain-word" id="pain-word">${PAIN_WORDS[pain]}</span></div>
          <input class="pain" type="range" name="pain" min="0" max="10" step="1" value="${pain}" aria-label="Schmerzstärke von 0 bis 10" aria-describedby="pain-word">
          <div class="scale-ends"><span>keine</span><span>unerträglich</span></div>
        </div>
      </section>

      <section class="card">
        <div class="section-title">Wie war dein Schlaf?</div>
        <div class="pick-row three" role="radiogroup" aria-label="Schlaf">
          ${SLEEP.map((m) => `<label class="pick"><input type="radio" name="sleep" value="${m.value}" ${e.sleep === m.value ? 'checked' : ''}><span><span class="em">${m.emoji}</span><span class="tx">${m.label}</span></span></label>`).join('')}
        </div>
      </section>

      <section class="card">
        <div class="section-title">Gefühle</div>
        <div class="chips">${FEELINGS.map(([f, em]) => `<label class="chip"><input type="checkbox" name="feelings" value="${esc(f)}" ${(e.feelings ?? []).includes(f) ? 'checked' : ''}><span>${em} ${esc(f)}</span></label>`).join('')}</div>
      </section>

      <section class="card">
        <div class="section-title">Körper</div>
        <div class="chips">${SYMPTOMS.map(([s, em]) => `<label class="chip"><input type="checkbox" name="symptoms" value="${esc(s)}" ${(e.symptoms ?? []).includes(s) ? 'checked' : ''}><span>${em} ${esc(s)}</span></label>`).join('')}</div>
        <p class="hint" style="margin-top:10px">„Lust“ wird nie mit deinem Partner geteilt.</p>
      </section>

      <section class="card">
        <label class="field"><span>Notiz <small class="muted">– nur für dich</small></span>
          <textarea name="note" rows="3" maxlength="600" placeholder="Was war heute los?">${esc(e.note ?? '')}</textarea>
        </label>
      </section>

      <footer class="sheet-foot">
        ${existing ? '<button class="btn danger" type="button" id="del-entry">Löschen</button>' : ''}
        <button class="btn primary" type="submit">${ICON.check} Eintrag speichern</button>
      </footer>
    </form>`);

  const form = document.getElementById('entry-form');
  let painTouched = e.pain != null;

  form.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.name === 'pain') {
      painTouched = true;
      form.querySelector('#pain-val').innerHTML = `${el.value}<small class="muted"> / 10</small>`;
      form.querySelector('#pain-word').textContent = PAIN_WORDS[el.value];
    }
    if (el.name === 'period') {
      form.querySelector('#flow-opts').hidden = !el.checked;
      if (el.checked && form.querySelector('[name=flow][value="0"]').checked) form.querySelector('[name=flow][value="3"]').checked = true;
    }
  });
  form.querySelector('[data-close]').addEventListener('click', closeSheet);

  form.querySelector('#del-entry')?.addEventListener('click', async () => {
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
    toast(isToday ? 'Gespeichert – danke, dass du auf dich achtest 💛' : 'Eintrag gespeichert');
    rerender();
  });
}
