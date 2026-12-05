// Sperrbildschirm mit Ziffernblock.
import * as store from '../store.js';
import { state } from '../state.js';
import { LOGO } from '../ui.js';

export function renderLock(main, onUnlocked) {
  let pin = '';
  let busy = false;
  main.innerHTML = `
    <section class="lock">
      ${LOGO}
      <h1>Willkommen zurück</h1>
      <p class="muted">Gib deine PIN ein, um deine Daten zu entschlüsseln.</p>
      <div class="pin-dots" id="dots" aria-hidden="true"></div>
      <p class="error" id="err" role="alert"></p>
      <div class="keypad" role="group" aria-label="Ziffernblock">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-k="${n}">${n}</button>`).join('')}
        <button type="button" class="ghost" data-k="del" aria-label="Letzte Ziffer löschen">⌫</button>
        <button type="button" data-k="0">0</button>
        <button type="button" class="ghost" data-k="ok" aria-label="Entsperren">OK</button>
      </div>
    </section>`;
  const dots = main.querySelector('#dots');
  const err = main.querySelector('#err');
  const draw = () => { dots.innerHTML = Array.from({ length: Math.max(4, pin.length) }, (_, i) => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join(''); };
  draw();

  async function tryUnlock() {
    if (busy || pin.length < 4) { if (pin.length < 4) err.textContent = 'Die PIN hat mindestens 4 Ziffern.'; return; }
    busy = true;
    err.textContent = 'Entschlüssle …';
    try {
      const { data, secret } = await store.unlock(pin);
      state.data = data;
      state.secret = secret;
      document.removeEventListener('keydown', onKey);
      onUnlocked();
    } catch {
      err.textContent = 'Die PIN passt nicht. Versuch es noch einmal.';
      pin = '';
      draw();
    }
    busy = false;
  }
  function press(k) {
    err.textContent = '';
    if (k === 'del') pin = pin.slice(0, -1);
    else if (k === 'ok') return tryUnlock();
    else if (pin.length < 12) pin += k;
    draw();
  }
  function onKey(e) {
    if (/^\d$/.test(e.key)) press(e.key);
    if (e.key === 'Backspace') press('del');
    if (e.key === 'Enter') press('ok');
  }
  main.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); };
  document.addEventListener('keydown', onKey);
}
