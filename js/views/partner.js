// Partner: Nachricht ansehen, Tonfall wählen, direkt verschicken – oder täglich automatisch über das Handy.
import { addDays } from '../cycle.js';
import { RESEARCH } from '../science.js';
import { partnerMessage, buildPlan, TONES, DETAILS } from '../messages.js';
import { state, today, profile, statusToday, persist, rerender } from '../state.js';
import { esc, fmt, toast, download, initial, icon, openExternalApp } from '../ui.js';
import { openEntry } from './entry.js';

/** Nummer in internationales Format bringen: „0170 …“ → „+49170…“, „0049…“ → „+49…“. */
export function normalizePhone(raw = '') {
  let p = raw.replace(/[^\d+]/g, '');
  if (p.startsWith('00')) p = `+${p.slice(2)}`;
  else if (p.startsWith('0')) p = `+49${p.slice(1)}`;
  return p;
}

const isApple = () => /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

function currentMessage() {
  const s = statusToday();
  if (!s) return '';
  const st = state.data.settings;
  return partnerMessage({
    name: st.name, partnerName: st.partnerName, status: s, entry: state.data.entries[today()],
    detail: st.partnerDetail, tone: st.partnerTone, extra: state.partnerExtra,
  });
}

function planState() {
  const p = state.data.plan;
  if (!p) return { kind: 'none' };
  const s = statusToday();
  if (p.until < today()) return { kind: 'expired', p };
  if (s && p.cycleStart !== s.cycleStart) return { kind: 'outdated', p };
  return { kind: 'ok', p };
}

export function renderPartner(main) {
  const st = state.data.settings;
  const s = statusToday();
  const entry = state.data.entries[today()];
  const msg = currentMessage();
  const pName = st.partnerName || 'deinen Partner';
  const ps = planState();

  main.innerHTML = `
    <section class="view">
      <div class="partner-head">
        <span class="avatar" aria-hidden="true">${st.partnerName ? esc(initial(st.partnerName)) : icon('user')}</span>
        <div><h1>Für ${esc(pName)}</h1><p class="muted" style="margin:0">Eine kurze Nachricht, wie es dir heute geht.</p></div>
      </div>

      ${st.partnerName ? '' : `
        <article class="card tinted" data-phase="ovulation">
          <h3 style="margin-bottom:10px">Wem möchtest du schreiben?</h3>
          <form class="row2" id="partner-quick">
            <label class="field"><span>Name</span><input name="partnerName" maxlength="40" required placeholder="z. B. Jonas"></label>
            <label class="field"><span>Handynummer <small class="muted">(optional)</small></span><input name="partnerPhone" type="tel" inputmode="tel" placeholder="+49 170 …"></label>
            <button class="btn primary" style="grid-column:1/-1">Speichern</button>
          </form>
        </article>`}

      <div class="cols">
        <div>
          <article class="card">
            <div class="card-head"><h2>Heutige Nachricht</h2>${entry ? '<span class="tag">mit Tageseintrag</span>' : ''}</div>
            <div class="chat" data-phase="${s?.phase ?? 'luteal'}">
              <span class="day">Heute</span>
              <div class="bubble" id="bubble">${msg ? esc(msg) : 'Trag zuerst deine Periode ein, dann erscheint hier deine Nachricht.'}</div>
              <span class="bubble-meta">Vorschau · wird erst gesendet, wenn du es willst</span>
            </div>
            ${!entry && s ? `<button class="btn block" style="margin-top:12px" data-act="entry">${icon('plus')}Befinden für heute eintragen</button>` : ''}
          </article>

          <article class="card">
            <div class="section-title">Tonfall</div>
            <div class="seg">${TONES.map((t) => `<label><input type="radio" name="tone" value="${t.id}" ${st.partnerTone === t.id ? 'checked' : ''}><span>${icon(t.icon)}${t.label}</span></label>`).join('')}</div>
            <div class="section-title" style="margin-top:18px">Wie viel möchtest du teilen?</div>
            <div class="seg">${DETAILS.map((d) => `<label><input type="radio" name="detail" value="${d.id}" ${st.partnerDetail === d.id ? 'checked' : ''}><span>${d.label}<small>${d.hint}</small></span></label>`).join('')}</div>
            <label class="field" style="margin-top:18px"><span>Persönlicher Zusatz <small class="muted">(optional)</small></span>
              <input id="extra" maxlength="200" value="${esc(state.partnerExtra)}" placeholder="z. B. Freu mich auf heute Abend!">
            </label>
            <p class="hint" style="margin-top:10px">Deine Notizen und das Symptom „Lust“ werden nie geteilt.</p>
          </article>

          <article class="card">
            <div class="section-title">Jetzt senden</div>
            <div class="send-grid">
              <button class="btn whatsapp" data-act="whatsapp">${icon('whatsapp')}WhatsApp</button>
              <button class="btn primary" data-act="sms">${icon('sms')}${isApple() ? 'iMessage / SMS' : 'SMS'}</button>
              ${typeof navigator.share === 'function' ? `<button class="btn" data-act="share">${icon('share')}Teilen</button>` : ''}
              <button class="btn" data-act="copy">${icon('copy')}Kopieren</button>
            </div>
            <p class="hint" style="margin-top:12px">Die App öffnet sich mit dem fertigen Text${st.partnerPhone ? ` und ${esc(st.partnerName)} als Empfänger` : ''} – du tippst nur noch auf Senden.${st.partnerPhone ? '' : ' Hinterlege seine Nummer in den Einstellungen, dann ist er direkt ausgewählt.'}</p>
          </article>
        </div>

        <div>
          ${autoCard(ps, pName)}
          <article class="card soft">
            <h3 style="margin-bottom:8px">${esc(RESEARCH[3].title)}</h3>
            <p class="ink2">${esc(RESEARCH[3].text)}</p>
          </article>
        </div>
      </div>
    </section>`;

  bind(main);
}

function autoCard(ps, pName) {
  const status = {
    none: `<div class="plan-status">${icon('info')}Noch kein Plan gespeichert.</div>`,
    ok: `<div class="plan-status ok">${icon('check')}Plan aktiv bis ${ps.p ? fmt(ps.p.until) : ''}.</div>`,
    expired: `<div class="plan-status warn">${icon('alert')}Der Plan ist abgelaufen. Speichere einen neuen.</div>`,
    outdated: `<div class="plan-status warn">${icon('cycle')}Ein neuer Zyklus hat begonnen. Speichere den Plan neu, damit die Nachrichten stimmen.</div>`,
  }[ps.kind];
  return `<article class="card">
    <div class="card-head"><h2>${icon('clock')}Automatisch jeden Tag</h2></div>
    <p class="ink2">Ohne Server: Gezeiten erstellt einen <strong>Nachrichtenplan</strong> für die nächsten 5 Wochen. Die Automatisierung deines Handys liest daraus jeden Morgen die passende Nachricht und schickt sie an ${esc(pName)}.</p>
    ${status}
    <button class="btn primary block" style="margin-top:14px" data-act="plan">${icon('download')}Nachrichtenplan speichern</button>

    <div class="seg" style="margin-top:18px" role="tablist">
      <label><input type="radio" name="os" value="ios" ${isApple() ? 'checked' : ''}><span>${icon('apple')}iPhone</span></label>
      <label><input type="radio" name="os" value="android" ${isApple() ? '' : 'checked'}><span>${icon('android')}Android</span></label>
    </div>
    <div id="guide-ios" ${isApple() ? '' : 'hidden'} style="margin-top:16px">
      <ol class="steps">
        <li><div><strong>Plan sichern</strong><p class="ink2">Tippe auf „Nachrichtenplan speichern“ und lege die Datei in der Dateien-App unter <code>Auf meinem iPhone</code> ab.</p></div></li>
        <li><div><strong>Automation anlegen</strong><p class="ink2">App <code>Kurzbefehle</code> → <code>Automation</code> → <code>+</code> → <code>Tageszeit</code>. Z. B. 9:00 Uhr, täglich, <code>Sofort ausführen</code>.</p></div></li>
        <li><div><strong>Aktionen hinzufügen</strong><p class="ink2"><code>Datei</code> (gezeiten-nachrichten.json wählen) → <code>Wörterbuch abrufen</code> → <code>Aktuelles Datum</code> → <code>Datum formatieren</code> mit eigenem Format <code>yyyy-MM-dd</code> → <code>Wörterbuchwert abrufen</code> für das formatierte Datum → <code>Nachricht senden</code> an ${esc(pName)}.</p></div></li>
        <li><div><strong>Einmal testen</strong><p class="ink2">Tippe im Kurzbefehl auf ▶︎. Kommt die Nachricht an, läuft ab jetzt alles von selbst.</p></div></li>
      </ol>
      <p class="hint" style="margin-top:14px">Automatisch klappt es mit iMessage und SMS. WhatsApp verlangt in Kurzbefehlen meist noch einen Tipp. Je nach iOS-Version fragt das System beim ersten Mal nach einer Erlaubnis; die Namen der Aktionen können leicht abweichen.</p>
    </div>
    <div id="guide-android" ${isApple() ? 'hidden' : ''} style="margin-top:16px">
      <ol class="steps">
        <li><div><strong>Plan sichern</strong><p class="ink2">Tippe auf „Nachrichtenplan speichern“ – die Datei landet im Ordner <code>Download</code>.</p></div></li>
        <li><div><strong>Automate installieren</strong><p class="ink2">Die kostenlose App <code>Automate</code> (LlamaLab) aus dem Play Store läuft komplett auf deinem Handy.</p></div></li>
        <li><div><strong>Ablauf bauen</strong><p class="ink2">Neuer Flow: <code>Time await</code> (täglich 9:00) → <code>File read text</code> (Datei wählen, Ergebnis in <code>plan</code>) → <code>SMS send</code> an ${esc(pName)} mit dem Text <code>jsonDecode(plan)[dateFormat(Now, "yyyy-MM-dd")]</code> → zurück zu <code>Time await</code>.</p></div></li>
        <li><div><strong>Starten</strong><p class="ink2">Erlaube SMS- und Dateizugriff und starte den Flow.</p></div></li>
      </ol>
      <p class="hint" style="margin-top:14px">WhatsApp lässt sich auf Android nicht offiziell automatisch bedienen – SMS funktioniert zuverlässig.</p>
    </div>
    <details class="more"><summary>Gut zu wissen${icon('down')}</summary>
      <p class="ink2">Der Plan beruht auf deiner Zyklus-Prognose. Wie es dir wirklich geht, weiß er nicht – für persönliche Nachrichten nutze „Jetzt senden“. Speichere den Plan neu, wenn deine Periode beginnt (Datei einfach ersetzen), dann bleibt alles aktuell.</p>
    </details>
  </article>`;
}

function bind(main) {
  const st = state.data.settings;
  const refresh = () => {
    const b = main.querySelector('#bubble');
    if (b) b.textContent = currentMessage();
  };

  main.querySelector('#partner-quick')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    st.partnerName = f.get('partnerName').trim();
    st.partnerPhone = f.get('partnerPhone').trim();
    await persist();
    toast('Gespeichert');
    rerender();
  });

  main.querySelector('#extra')?.addEventListener('input', (e) => { state.partnerExtra = e.target.value; refresh(); });

  main.onchange = async (e) => {
    const { name, value } = e.target;
    if (name === 'tone') { st.partnerTone = value; await persist(); refresh(); }
    if (name === 'detail') { st.partnerDetail = value; await persist(); refresh(); }
    if (name === 'os') {
      main.querySelector('#guide-ios').hidden = value !== 'ios';
      main.querySelector('#guide-android').hidden = value !== 'android';
    }
  };

  main.onclick = async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const text = currentMessage();
    const act = b.dataset.act;
    if (act === 'entry') return openEntry(today());
    if (act === 'plan') return savePlan();
    if (!text) return toast('Trag zuerst deine Periode ein.');
    const phone = normalizePhone(st.partnerPhone);
    if (act === 'whatsapp') {
      openExternalApp(`whatsapp://send?${phone ? `phone=${phone.replace('+', '')}&` : ''}text=${encodeURIComponent(text)}`, 'WhatsApp ist auf diesem Gerät nicht installiert. Nutze „Kopieren“.');
    }
    if (act === 'sms') {
      openExternalApp(`sms:${phone}${isApple() ? '&' : '?'}body=${encodeURIComponent(text)}`, 'Auf diesem Gerät gibt es keine SMS-App. Nutze „Kopieren“.');
    }
    if (act === 'share') {
      try { await navigator.share({ text }); } catch { /* abgebrochen */ }
    }
    if (act === 'copy') {
      try { await navigator.clipboard.writeText(text); toast('Kopiert – jetzt nur noch einfügen'); }
      catch { toast('Kopieren hat nicht geklappt. Halte den Text gedrückt, um ihn zu markieren.'); }
    }
  };
}

async function savePlan() {
  const s = statusToday();
  if (!s) return toast('Trag zuerst deine Periode ein.');
  const t = today();
  const days = 35;
  const plan = buildPlan({ data: state.data, profile: profile(), today: t, days });
  download('gezeiten-nachrichten.json', JSON.stringify(plan, null, 1), 'application/json');
  state.data.plan = { createdAt: t, until: addDays(t, days - 1), cycleStart: s.cycleStart };
  await persist();
  toast(`Plan bis ${fmt(state.data.plan.until)} gespeichert`);
  rerender();
}
