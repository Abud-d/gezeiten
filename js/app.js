// Einstieg: lädt Daten, zeigt Sperre/Einrichtung und schaltet zwischen den Bereichen um.
import * as store from './store.js';
import { state, setRouter, applyTheme, today } from './state.js';
import { renderToday } from './views/today.js';
import { renderCalendar } from './views/calendar.js';
import { renderInsights } from './views/insights.js';
import { renderPartner } from './views/partner.js';
import { renderOnboarding } from './views/onboarding.js';
import { renderLock } from './views/lock.js';
import { openEntry } from './views/entry.js';
import { openSettings } from './views/settings.js';
import { icon } from './icons.js';

const main = document.getElementById('main');
const tabs = document.getElementById('tabs');
const top = document.getElementById('top');

const VIEWS = { heute: renderToday, kalender: renderCalendar, einblicke: renderInsights, partner: renderPartner };
const TITLES = { heute: 'Heute', kalender: 'Kalender', einblicke: 'Einblicke', partner: 'Partner' };

function route(view, { keepScroll = false } = {}) {
  if (!VIEWS[view]) view = 'heute';
  const changed = view !== state.view;
  state.view = view;
  if (location.hash.slice(1) !== view) history.replaceState(null, '', `#${view}`);
  document.title = `${TITLES[view]} · Gezeiten`;
  main.onclick = null;
  main.onchange = null;
  tabs.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-current', b.dataset.view === view ? 'page' : 'false'));
  const y = window.scrollY;
  VIEWS[view](main);
  if (keepScroll && !changed) window.scrollTo(0, y); else window.scrollTo(0, 0);
}
setRouter(route);

function showApp() {
  applyTheme();
  if (!state.data.onboarded) {
    top.hidden = true;
    tabs.hidden = true;
    return renderOnboarding(main, showApp);
  }
  top.hidden = false;
  tabs.hidden = false;
  route(location.hash.slice(1) || 'heute');
}

tabs.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.action === 'new-entry') return openEntry(today());
  route(b.dataset.view);
  main.focus({ preventScroll: true });
});
document.getElementById('open-settings').addEventListener('click', openSettings);
window.addEventListener('hashchange', () => {
  if (state.data?.onboarded && !tabs.hidden) route(location.hash.slice(1));
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => state.data && applyTheme());

// Bleibt die App über Mitternacht offen, wird beim Zurückkehren neu gerechnet
let shownDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !state.data?.onboarded || tabs.hidden) return;
  if (today() !== shownDay) {
    shownDay = today();
    state.calSelected = null;
    state.calMonth = null;
    route(state.view);
  }
});

// Icons in der festen Navigation einsetzen
document.querySelectorAll('[data-icon]').forEach((el) => { el.outerHTML = icon(el.dataset.icon); });

function boot() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (store.isLocked()) {
    document.documentElement.dataset.theme = 'light';
    return renderLock(main, showApp);
  }
  state.data = store.loadPlain();
  showApp();
}

boot();
