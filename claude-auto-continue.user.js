// ==UserScript==
// @name         Claude Auto Continue
// @namespace    https://github.com/TheBerwin/Claude-auto-continue
// @version      2.1.0
// @description  Hit the Claude usage limit? Detects the reset time, or lets you set it yourself, and sends “continue” after a delay you choose. Includes five one-click message macros.
// @author       TheBerwin
// @homepageURL  https://github.com/TheBerwin/Claude-auto-continue
// @supportURL   https://github.com/TheBerwin/Claude-auto-continue/issues
// @match        https://claude.ai/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/TheBerwin/Claude-auto-continue/main/claude-auto-continue.user.js
// @downloadURL  https://raw.githubusercontent.com/TheBerwin/Claude-auto-continue/main/claude-auto-continue.user.js
// ==/UserScript==

(() => {
  'use strict';

  const MESSAGE = 'continue';
  const STORE = 'cac_v10_';
  const MACROS = 5;
  const DELAYS = [5, 10, 15, 30, 60, 120, 300]; // seconds
  const DEFAULT_DELAY = 60;
  const MAX_DELAY = 3600;
  const SCAN_EVERY = 3000;
  const SEC = 1000, MIN = 60 * SEC, HOUR = 60 * MIN;

  const T = {
    en:{enable:'Enable automatic continue',language:'Language',manual:'Send “continue” now',note:'Sends only in the chat where the reset was detected.',none:'No usage-limit reset detected',reset:'Reset detected',at:'Scheduled send',on:'Automatic sending enabled',off:'Automatic sending disabled',scheduled:'Automatic send scheduled',sent:'Message sent',empty:'The message box is not empty. Nothing was sent.',missing:'Chat input not found. Open a conversation first.',failed:'Could not send. Check the chat and try manually.',delay:'Send after reset',custom:'Custom…',seconds:'seconds',left:'Sending in',sending:'Sending…',missed:'Nothing was sent, a different chat was open.',toggle:'Collapse or expand',move:'Drag to move, double click to reset',resetTime:'Reset time',set:'Set',cancel:'Cancel',resetManual:'Reset time set by you',detect:'↻ Detect again',notFound:'No usage limit notice found in this chat.',stopped:'This chat was stopped by a usage limit. Use “Detect again” to continue it.',badTime:'Enter a time first.',macros:'Macros',macro:'Macro',edit:'Edit',name:'Name',text:'Message to send',save:'Save',noText:'Write the message for this macro first.'},
    cs:{enable:'Zapnout automatické pokračování',language:'Jazyk',manual:'Odeslat „continue“ nyní',note:'Odesílá pouze v chatu, ve kterém byl zjištěn reset.',none:'Reset limitu nebyl zjištěn',reset:'Zjištěný reset',at:'Plánované odeslání',on:'Automatické odesílání zapnuto',off:'Automatické odesílání vypnuto',scheduled:'Automatické odeslání naplánováno',sent:'Zpráva odeslána',empty:'Pole zprávy není prázdné. Nic nebylo odesláno.',missing:'Vstup chatu nebyl nalezen. Nejprve otevři konverzaci.',failed:'Odeslání se nezdařilo. Zkontroluj chat a zkus to ručně.',delay:'Odeslat po resetu za',custom:'Vlastní…',seconds:'sekund',left:'Odeslání za',sending:'Odesílám…',missed:'Nic nebylo odesláno, byl otevřený jiný chat.',toggle:'Sbalit nebo rozbalit',move:'Tažením přesuneš, dvojklikem vrátíš zpět',resetTime:'Čas resetu',set:'Nastavit',cancel:'Zrušit',resetManual:'Ručně nastavený reset',detect:'↻ Zjistit znovu',notFound:'V tomto chatu není žádné hlášení o limitu.',stopped:'Tento chat zastavil limit. Pokračuj tlačítkem „Zjistit znovu“.',badTime:'Nejprve zadej čas.',macros:'Makra',macro:'Makro',edit:'Upravit',name:'Název',text:'Text zprávy k odeslání',save:'Uložit',noText:'Nejprve napiš text tohoto makra.'},
    es:{enable:'Activar continuación automática',language:'Idioma',manual:'Enviar “continue” ahora',note:'Solo envía en el chat donde se detectó el reinicio.',none:'No se detectó ningún reinicio',reset:'Reinicio detectado',at:'Envío programado',on:'Envío automático activado',off:'Envío automático desactivado',scheduled:'Envío automático programado',sent:'Mensaje enviado',empty:'El campo de mensaje no está vacío.',missing:'No se encontró el campo de chat. Abre una conversación.',failed:'No se pudo enviar. Comprueba el chat e inténtalo manualmente.',delay:'Enviar tras el reinicio',custom:'Otro…',seconds:'segundos',left:'Se envía en',sending:'Enviando…',missed:'No se envió nada, había otro chat abierto.',toggle:'Contraer o expandir',move:'Arrastra para mover, doble clic para restablecer',resetTime:'Hora de reinicio',set:'Fijar',cancel:'Cancelar',resetManual:'Reinicio fijado a mano',detect:'↻ Detectar de nuevo',notFound:'No hay ningún aviso de límite en este chat.',stopped:'Un límite detuvo este chat. Usa “Detectar de nuevo” para continuar.',badTime:'Introduce primero una hora.',macros:'Macros',macro:'Macro',edit:'Editar',name:'Nombre',text:'Mensaje que se enviará',save:'Guardar',noText:'Escribe primero el mensaje de esta macro.'},
    de:{enable:'Automatische Fortsetzung aktivieren',language:'Sprache',manual:'„continue“ jetzt senden',note:'Sendet nur im Chat, in dem der Reset erkannt wurde.',none:'Kein Limit-Reset erkannt',reset:'Reset erkannt',at:'Geplanter Versand',on:'Automatischer Versand aktiviert',off:'Automatischer Versand deaktiviert',scheduled:'Automatischer Versand geplant',sent:'Nachricht gesendet',empty:'Das Nachrichtenfeld ist nicht leer.',missing:'Chat-Eingabefeld nicht gefunden. Öffne zuerst einen Chat.',failed:'Senden fehlgeschlagen. Prüfe den Chat und versuche es manuell.',delay:'Senden nach Reset',custom:'Eigene…',seconds:'Sekunden',left:'Versand in',sending:'Wird gesendet…',missed:'Nichts gesendet, ein anderer Chat war geöffnet.',toggle:'Ein- oder ausklappen',move:'Ziehen zum Verschieben, Doppelklick setzt zurück',resetTime:'Reset um',set:'Setzen',cancel:'Löschen',resetManual:'Reset manuell gesetzt',detect:'↻ Erneut erkennen',notFound:'Kein Limit-Hinweis in diesem Chat gefunden.',stopped:'Dieser Chat wurde durch ein Limit gestoppt. Mit „Erneut erkennen“ fortsetzen.',badTime:'Gib zuerst eine Uhrzeit ein.',macros:'Makros',macro:'Makro',edit:'Bearbeiten',name:'Name',text:'Zu sendende Nachricht',save:'Speichern',noText:'Schreibe zuerst die Nachricht für dieses Makro.'},
    fr:{enable:'Activer la reprise automatique',language:'Langue',manual:'Envoyer « continue » maintenant',note:'Envoi uniquement dans la conversation où la réinitialisation a été détectée.',none:'Aucune réinitialisation détectée',reset:'Réinitialisation détectée',at:'Envoi programmé',on:'Envoi automatique activé',off:'Envoi automatique désactivé',scheduled:'Envoi automatique programmé',sent:'Message envoyé',empty:'Le champ de saisie n’est pas vide.',missing:'Champ de saisie introuvable. Ouvrez une conversation.',failed:'Échec de l’envoi. Vérifiez la conversation et réessayez.',delay:'Envoyer après',custom:'Autre…',seconds:'secondes',left:'Envoi dans',sending:'Envoi en cours…',missed:'Rien n’a été envoyé, une autre conversation était ouverte.',toggle:'Réduire ou agrandir',move:'Glisser pour déplacer, double clic pour réinitialiser',resetTime:'Heure',set:'Définir',cancel:'Annuler',resetManual:'Réinitialisation définie à la main',detect:'↻ Détecter à nouveau',notFound:'Aucun avis de limite dans cette conversation.',stopped:'Une limite a arrêté cette conversation. Utilisez « Détecter à nouveau » pour continuer.',badTime:'Saisissez d’abord une heure.',macros:'Macros',macro:'Macro',edit:'Modifier',name:'Nom',text:'Message à envoyer',save:'Enregistrer',noText:'Écrivez d’abord le message de cette macro.'},
    zh:{enable:'启用自动继续',language:'语言',manual:'立即发送“continue”',note:'仅在检测到重置的同一对话中发送。',none:'尚未检测到限制重置',reset:'已检测到重置',at:'计划发送时间',on:'自动发送已开启',off:'自动发送已关闭',scheduled:'已安排自动发送',sent:'消息已发送',empty:'输入框不为空，未发送。',missing:'未找到聊天输入框。请先打开对话。',failed:'发送失败。请检查对话并手动重试。',delay:'重置后延迟',custom:'自定义…',seconds:'秒',left:'距离发送',sending:'正在发送…',missed:'未发送，当时打开的是其他对话。',toggle:'收起或展开',move:'拖动可移动，双击可复位',resetTime:'重置时间',set:'设置',cancel:'取消',resetManual:'手动设置的重置',detect:'↻ 重新检测',notFound:'此对话中没有限制提示。',stopped:'此对话因限制而停止。点击“重新检测”继续。',badTime:'请先输入时间。',macros:'快捷消息',macro:'快捷消息',edit:'编辑',name:'名称',text:'要发送的消息',save:'保存',noText:'请先填写此快捷消息的内容。'}
  };

  // ---------- Settings ----------
  const get = (k, d = '') => { try { return localStorage.getItem(STORE + k) ?? d; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem(STORE + k, String(v)); } catch {} };
  const cleanDelay = v => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_DELAY) : DEFAULT_DELAY;
  };

  let lang = get('language', 'en');
  if (!T[lang]) lang = 'en';
  const t = k => T[lang][k] || T.en[k] || k;

  let enabled = get('enabled', 'false') === 'true';
  let delay = cleanDelay(get('delay', DEFAULT_DELAY));
  let customDelay = !DELAYS.includes(delay);
  let collapsed = get('collapsed', 'false') === 'true';

  function readMacros() {
    let list = [];
    try { list = JSON.parse(get('macros', '[]')); } catch {}
    return Array.from({ length: MACROS }, (_, i) => ({ name: String(list?.[i]?.name || ''), text: String(list?.[i]?.text || '') }));
  }
  let macros = readMacros();

  // ---------- State ----------
  // target is the reset of the chat that is open now: {chat, notice, resetAt, done, manual}
  let target = null;
  let openChat = '', openedAt = 0; // which chat is open and since when
  const seen = []; // resets this tab has already picked up
  let lastMessage = ''; // newest message you sent in the open chat
  let status = 'none', sending = false, lastScan = 0, panel = null;
  let timer = 0, timerId = 0;

  const chat = () => location.origin + location.pathname;
  const dueAt = () => target.resetAt + delay * SEC;
  const pending = () => !!target && !target.done;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Resets are remembered per chat, so a page reload or a second tab
  // with the same chat does not send the message twice.
  function readJobs() {
    try { return JSON.parse(get('jobs3', '{}')) || {}; } catch { return {}; }
  }
  function saveJob(job) {
    const jobs = readJobs();
    for (const k of Object.keys(jobs)) if (Date.now() - jobs[k].resetAt > 24 * HOUR) delete jobs[k];
    jobs[job.chat] = job;
    put('jobs3', JSON.stringify(jobs));
  }
  function setTarget(job) {
    target = job;
    saveJob(job);
    seen.push(job);
    setStatus(enabled ? 'scheduled' : 'off');
    schedule();
  }
  function forget() {
    const jobs = readJobs();
    delete jobs[target.chat];
    put('jobs3', JSON.stringify(jobs));
    target = null;
    schedule();
    setStatus('none');
  }
  function finish(newStatus, save) {
    target.done = true;
    if (save) saveJob(target);
    clearTimeout(timer);
    timerId++;
    setStatus(newStatus);
  }

  // ---------- Reset detection ----------
  // Claude shows the reset time in one of two places:
  //   above the message box:  "Usage limit reached · Resets tomorrow at 12:00 AM"
  //   under the last reply:   "Your usage limit resets Dec 28 at 12:00 AM."
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const MONTH = '(?:' + MONTHS.join('|') + ')[a-z]*\\.?';
  // The whole text has to be the notice. A sentence that only mentions it does not count.
  const PREFIX = '^(?:you(?:\'|’)ve\\s+reached\\s+)?(?:your\\s+)?(?:(?:weekly|daily|session|\\d+[-\\s]hour|opus|sonnet|haiku|fable)\\s+)*';
  const NOTICE = new RegExp(
    PREFIX + 'usage\\s+limit\\s*(reached)?[\\s·•.,:-]*(?:resets?|you\\s+can\\s+try\\s+again)\\s+(?:on\\s+)?'
    + '(?:(today|tomorrow)|(?:(' + DAYS.join('|') + ')[a-z]*\\.?,?\\s*)?(?:(' + MONTH + ')\\s+(\\d{1,2})(?!\\d|:)|(\\d{1,2})\\s+(' + MONTH + '))?(?:,?\\s+\\d{4})?)'
    + ',?\\s*(?:at\\s+)?(\\d{1,2})(?::(\\d{2}))?(?!\\d)(?:\\s*([ap])\\.?\\s?m\\b)?', 'i');

  function parseNotice(text) {
    text = text.trim();
    const m = text.match(NOTICE);
    if (!m || !/^[^\S\n]*(?:$|[\n.·•(])/.test(text.slice(m[0].length))) return null;
    const [raw, reached, word, weekday, month1, day1, day2, month2, hour, minute, half] = m;
    let h = Number(hour);
    const min = Number(minute || 0);
    if (min > 59) return null;
    if (half) {
      if (h < 1 || h > 12) return null;
      h = h % 12 + (half.toLowerCase() === 'p' ? 12 : 0);
    } else if (!minute || h > 23) return null; // 24 hour time needs minutes

    const now = Date.now();
    const d = new Date();
    d.setHours(h, min, 0, 0);
    const month = month1 || month2;
    if (word) {
      if (word.toLowerCase() === 'tomorrow') d.setDate(d.getDate() + 1);
    } else if (month) {
      d.setMonth(MONTHS.indexOf(month.slice(0, 3).toLowerCase()), Number(day1 || day2));
      // The year is not relied on, so pick the one closest to today (matters around New Year).
      if (d.getTime() - now > 183 * 24 * HOUR) d.setFullYear(d.getFullYear() - 1);
      else if (now - d.getTime() > 183 * 24 * HOUR) d.setFullYear(d.getFullYear() + 1);
    } else if (weekday) {
      d.setDate(d.getDate() + (DAYS.indexOf(weekday.toLowerCase()) - d.getDay() + 7) % 7);
      if (d.getTime() < now - 2 * MIN) d.setDate(d.getDate() + 7);
    } else if (d.getTime() < now - 2 * MIN) {
      // Only a time and it has already passed. It is tomorrow only if that is soon,
      // otherwise this is an old notice left in the conversation.
      d.setDate(d.getDate() + 1);
      if (d.getTime() - now > 6 * HOUR) return null;
    }
    if (d.getTime() < now - 2 * MIN) return null;
    return { notice: raw.replace(/\s+/g, ' ').toLowerCase(), resetAt: d.getTime(), banner: !!reached };
  }

  // Text people write or Claude quotes must not be mistaken for the real notice.
  const IGNORE = '#cac-panel,[data-testid="user-message"],[contenteditable="true"],nav,pre,code,blockquote,table,textarea,script,style'
    + ',.standard-markdown,.progressive-markdown';

  // After the reset, Claude replaces the notice under the last reply with
  // "Stopped by a usage limit. You can try again now."
  const STOPPED = /^stopped\s+by\s+(?:an?|the|your)\s+usage\s+limit\W{1,3}(?:you\s+can\s+)?try\s+again\s+now\.?\s*(?:try\s+again)?$/i;

  function findNotices() {
    let banner = null, inline = null, stopped = null;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      if (!/usage\s+limit/i.test(walker.currentNode.data)) continue;
      let el = walker.currentNode.parentElement;
      if (!el || el.closest(IGNORE)) continue;
      // The notice can be split into several elements, so look at a few parents too.
      for (let i = 0; el && el !== document.body && i < 5; i++, el = el.parentElement) {
        if (el.textContent.length > 400) break;
        if (!el.getClientRects().length) continue;
        const text = el.innerText.trim();
        if (STOPPED.test(text)) { stopped = el; break; }
        const found = parseNotice(text);
        if (!found) continue;
        if (found.banner) banner = found; else inline = { ...found, el };
        break;
      }
    }
    // A notice followed by a newer message belongs to an earlier limit.
    const messages = document.querySelectorAll('[data-testid="user-message"]');
    const last = messages[messages.length - 1];
    lastMessage = last ? last.textContent : '';
    const current = el => !last || !(el.compareDocumentPosition(last) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (inline && !current(inline.el)) inline = null;
    return { reset: banner || inline, stopped: !!stopped && current(stopped) };
  }

  // force is used by the "Detect again" button: it forgets what was found before.
  function scan(force) {
    lastScan = Date.now();
    if (sending) return;
    if (force) { target = null; schedule(); }
    else if (pending() && target.manual) return;
    const isNew = /^\/(new\/?)?$/.test(location.pathname);
    if (isNew && !force) return;

    const { reset: found, stopped } = findNotices();
    const now = Date.now();
    const recent = job => job && now - job.resetAt < 12 * HOUR;

    if (stopped) {
      if (pending()) {
        // The limit is already over, so a later time must have been wrong.
        if (target.resetAt > now) setTarget({ ...target, resetAt: now });
        return;
      }
      if (!force) {
        if (target && target.done && recent(target)) return;
        // Continue by itself only right after a reset this browser knows about,
        // so that opening an old chat does not send anything.
        const known = Object.values(readJobs()).some(j => recent(j) && j.resetAt <= now + MIN);
        if (!known) { if (status !== 'stopped') setStatus('stopped'); return; }
      }
      setTarget({ chat: chat(), notice: 'stopped', resetAt: now, done: false });
      return;
    }

    if (!found) {
      if (force) setStatus('notFound');
      // The notice is gone and there is a newer message, so the chat goes on without a limit.
      else if (pending() && target.after && lastMessage && lastMessage !== target.after) forget();
      return;
    }
    // An old notice can stay on the page after the reset. Do not read it as a new one.
    const same = job => job && (job.resetAt === found.resetAt
      || (job.notice === found.notice && now - job.resetAt < 18 * HOUR));
    if (!force) {
      if (same(target)) return;
      // The notice above the message box is shown in every chat,
      // so it counts only for the first one where it appeared.
      if (found.banner && seen.some(j => j.chat !== chat() && same(j))) return;
    }
    setTarget({ chat: chat(), notice: found.notice, resetAt: found.resetAt, done: false, after: lastMessage });
  }

  // Loads what is known about the chat that has just been opened.
  function syncChat() {
    if (sending || chat() === openChat) return;
    openChat = chat();
    openedAt = Date.now();
    lastScan = 0;
    target = readJobs()[openChat] || null;
    status = !pending() ? 'none' : enabled ? 'scheduled' : 'off';
    schedule();
  }

  function setManualTime(value) {
    const m = /^(\d{1,2}):(\d{2})/.exec(value);
    if (!m) { setStatus('badTime'); return; }
    const d = new Date();
    d.setHours(Number(m[1]), Number(m[2]), 0, 0);
    if (d.getTime() < Date.now() - MIN) d.setDate(d.getDate() + 1);
    enabled = true;
    put('enabled', enabled);
    setTarget({ chat: chat(), notice: 'manual', resetAt: d.getTime(), done: false, manual: true });
  }

  // ---------- Sending ----------
  function schedule() {
    clearTimeout(timer);
    const id = ++timerId;
    if (!enabled || !pending()) return;
    // Browsers slow down timers started from other timers in background tabs.
    // Starting this one from a message event keeps short delays accurate.
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      if (id === timerId && pending()) timer = setTimeout(checkDue, Math.max(0, dueAt() - Date.now()));
    };
    channel.port2.postMessage(0);
  }

  function checkDue() {
    if (!pending() || sending) return;
    const late = Date.now() - dueAt();
    if (late < 0) return;
    if (!enabled) { if (late > 2 * MIN) finish('none', false); return; }
    if (late > 12 * HOUR) { finish('none', false); return; }
    if (chat() !== target.chat) return; // it waits until its chat is opened again
    if (dueAt() < openedAt) {
      // The chat was opened after the planned time. Leave a moment to react and
      // send only if the chat is still stopped, it may have been continued elsewhere.
      const open = Date.now() - openedAt;
      if (open < 5 * SEC) return;
      if (!target.manual && !findNotices().stopped) {
        if (open > 20 * SEC) finish('missed', true);
        return;
      }
    }
    const saved = readJobs()[target.chat];
    if (saved && saved.done && saved.resetAt === target.resetAt) { finish('sent', false); return; }
    send(true);
  }

  function findEditor() {
    return [...document.querySelectorAll('div[contenteditable="true"][role="textbox"],textarea')]
      .find(e => e.getClientRects().length && !e.disabled && !e.closest('#cac-panel')) || null;
  }
  const textOf = e => (e ? (e.tagName === 'TEXTAREA' ? e.value : e.innerText) || '' : '').trim();

  function findButton(e) {
    const b = e.closest('form')?.querySelector('button[type="submit"]')
      || document.querySelector('button[data-testid="action-bar-submit"],button[type="submit"]');
    return b && !b.disabled && b.getAttribute('aria-disabled') !== 'true' ? b : null;
  }

  function typeMessage(e, message) {
    e.focus();
    if (e.tagName === 'TEXTAREA') {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
      if (setter) setter.call(e, message); else e.value = message;
      e.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if (message.includes('\n')) {
      // The editor keeps line breaks when the text arrives as a paste.
      const data = new DataTransfer();
      data.setData('text/plain', message);
      const paste = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
      if (!e.dispatchEvent(paste)) return; // handled by the editor
    }
    document.execCommand('insertText', false, message);
    e.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: message }));
  }

  async function send(auto, message = MESSAGE) {
    if (sending) return;
    const e = findEditor();
    if (!e) {
      // The page may still be loading, so automatic sending keeps trying for a minute.
      if (auto && Date.now() - Math.max(dueAt(), openedAt) < MIN) setStatus('missing');
      else if (auto) finish('missing', false);
      else setStatus('missing');
      return;
    }
    if (textOf(e)) { if (auto) finish('empty', true); else setStatus('empty'); return; }

    sending = true;
    try {
      // Mark it as done first, so nothing can send it a second time.
      if (pending() && (auto || (chat() === target.chat && Date.now() >= target.resetAt))) finish('sending', true);
      else setStatus('sending');
      const where = chat();
      typeMessage(e, message);
      // Wait up to 30 seconds for the send button to become available.
      let button = null, typed = null;
      for (const end = Date.now() + 30 * SEC; Date.now() < end;) {
        await sleep(300);
        const now = findEditor();
        if (typed === null) typed = textOf(now);
        if (!typed || chat() !== where || textOf(now) !== typed) break; // the user took over
        if (message === MESSAGE && typed !== MESSAGE) break;
        if ((button = findButton(now))) break;
      }
      if (!button) { setStatus('failed'); return; }
      button.click();
      // The message box empties once Claude accepts the message.
      for (const end = Date.now() + 5 * SEC; Date.now() < end;) {
        await sleep(300);
        if (textOf(findEditor()) !== typed) { setStatus('sent'); return; }
      }
      setStatus('failed');
    } finally {
      sending = false;
    }
  }

  // ---------- Panel ----------
  const $ = id => panel.querySelector('#cac-' + id);
  const setText = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
  const formatDelay = s => s < 60 ? s + ' s' : s / 60 + ' min';
  function countdown() {
    const s = Math.max(0, Math.ceil((dueAt() - Date.now()) / SEC));
    const two = n => String(n).padStart(2, '0');
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return (h ? h + ':' + two(m) : m) + ':' + two(s % 60);
  }

  function setStatus(key) { status = key; render(); }

  function render() {
    if (!panel) return;
    const waiting = enabled && pending();
    panel.classList.toggle('collapsed', collapsed);
    setText('mini', collapsed && waiting ? countdown() : '');
    setText('toggle', collapsed ? '▴' : '▾');
    $('toggle').title = t('toggle');
    $('toggle').setAttribute('aria-label', t('toggle'));
    $('toggle').setAttribute('aria-expanded', String(!collapsed));
    setText('enable-label', t('enable'));
    setText('delay-label', t('delay'));
    setText('custom-option', t('custom'));
    setText('seconds-label', t('seconds'));
    setText('language-label', t('language'));
    setText('manual', t('manual'));
    setText('note', t('note'));
    setText('macros-title', t('macros'));
    macros.forEach((m, i) => {
      const label = m.name || t('macro') + ' ' + (i + 1);
      setText('macro-' + i, label);
      $('macro-' + i).title = m.text || t('noText');
      $('macro-' + i).classList.toggle('unset', !m.text);
      const edit = $('edit-' + i);
      edit.title = t('edit');
      edit.setAttribute('aria-label', t('edit') + ': ' + label);
      edit.setAttribute('aria-expanded', String(editing === i));
    });
    $('editor').hidden = editing < 0;
    $('macro-name').placeholder = t('name');
    $('macro-name').setAttribute('aria-label', t('name'));
    $('macro-text').placeholder = t('text');
    $('macro-text').setAttribute('aria-label', t('text'));
    setText('macro-save', t('save'));
    setText('status', t(status));
    setText('time-label', t('resetTime'));
    setText('time-set', t(pending() && target.manual ? 'cancel' : 'set'));
    setText('detect', t('detect'));
    setText('reset', target ? t(target.manual ? 'resetManual' : 'reset') + ': ' + new Date(target.resetAt).toLocaleString() : '');
    setText('action', waiting ? t('at') + ': ' + new Date(dueAt()).toLocaleString() : '');
    setText('left', waiting ? t('left') + ' ' + countdown() : '');
    panel.querySelector('header').title = t('move');
    $('enabled').checked = $('mini-enabled').checked = enabled;
    $('mini-enabled').title = t('enable');
    $('mini-enabled').setAttribute('aria-label', t('enable'));
    $('language').value = lang;
    $('delay').value = customDelay ? 'custom' : String(delay);
    $('custom-row').hidden = !customDelay;
    if (document.activeElement !== $('custom')) $('custom').value = delay;
  }

  // The position is stored as a distance from a corner of the window,
  // so the panel stays there when it is resized or the window changes.
  const HOME = { x: 18, y: 18, left: false, top: false };
  let position = HOME;
  try { position = { ...HOME, ...JSON.parse(get('position', '{}')) }; } catch {}

  function place() {
    const fit = (v, room) => Math.max(8, Math.min(Number(v) || 0, room - 8)) + 'px';
    const x = fit(position.x, window.innerWidth - panel.offsetWidth);
    const y = fit(position.y, window.innerHeight - panel.offsetHeight);
    Object.assign(panel.style, {
      left: position.left ? x : 'auto', right: position.left ? 'auto' : x,
      top: position.top ? y : 'auto', bottom: position.top ? 'auto' : y,
    });
  }

  function enableDragging(handle) {
    let start = null;
    handle.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button,input')) return;
      const box = panel.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, left: box.left, top: box.top, moved: false };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', e => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 4) return;
      start.moved = true;
      panel.classList.add('dragging');
      const left = start.left + dx, top = start.top + dy;
      const right = window.innerWidth - left - panel.offsetWidth;
      const bottom = window.innerHeight - top - panel.offsetHeight;
      const nearTop = top + handle.offsetHeight / 2 < window.innerHeight / 2; // the top bar decides, so shrinking keeps it in place
      position = { left: left < right, top: nearTop, x: Math.max(8, Math.min(left, right)), y: Math.max(8, nearTop ? top : bottom) };
      place();
    });
    const stop = () => {
      if (start?.moved) put('position', JSON.stringify(position));
      start = null;
      panel.classList.remove('dragging');
    };
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
    handle.addEventListener('dblclick', e => {
      if (e.target.closest('button,input')) return;
      position = HOME;
      put('position', JSON.stringify(position));
      place();
    });
  }

  // ---------- Macros ----------
  let editing = -1; // index of the macro being edited

  function editMacro(i) {
    editing = editing === i ? -1 : i;
    if (editing >= 0) {
      $('row-' + i).after($('editor'));
      $('macro-name').value = macros[i].name;
      $('macro-text').value = macros[i].text;
    }
    render();
    if (editing >= 0) $(macros[i].name ? 'macro-text' : 'macro-name').focus();
  }

  function saveMacro() {
    if (editing < 0) return;
    macros = readMacros(); // another tab may have changed the others
    macros[editing] = { name: $('macro-name').value.trim(), text: $('macro-text').value.trim() };
    put('macros', JSON.stringify(macros));
    editing = -1;
    render();
  }

  function runMacro(i) {
    if (macros[i].text) { send(false, macros[i].text); return; }
    if (editing !== i) editMacro(i);
    setStatus('noText');
  }

  function setDelay(v) {
    delay = cleanDelay(v);
    put('delay', delay);
    schedule();
    render();
  }

  function mount() {
    if (document.getElementById('cac-panel')) return;
    const style = document.createElement('style');
    style.textContent = `
#cac-panel{position:fixed;right:18px;bottom:18px;z-index:999999;box-sizing:border-box;width:274px;max-height:calc(100vh - 16px);overflow:auto;background:#191b22;color:#f5f5f5;border:1px solid #444957;border-radius:14px;box-shadow:0 10px 32px #0006;font:13px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;padding:12px}
#cac-panel *{box-sizing:border-box}
#cac-panel [hidden]{display:none!important}
#cac-panel header{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;margin-bottom:10px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
#cac-panel.dragging header{cursor:grabbing}
#cac-panel #cac-grip{color:#8b90a0;font-size:14px}
#cac-panel #cac-title{flex:1}
#cac-panel #cac-mini{color:#f59e0b;font-size:13px;font-variant-numeric:tabular-nums}
#cac-panel #cac-mini:empty{display:none}
#cac-panel label{display:flex;gap:7px;align-items:center;margin:8px 0}
#cac-panel .row{display:flex;gap:7px;align-items:center;margin:8px 0;justify-content:space-between}
#cac-panel .time{display:flex;gap:6px;flex:none}
#cac-panel input[type=time]{width:92px;background:#303541;color:white;color-scheme:dark;border:1px solid #596071;border-radius:8px;padding:6px 7px;font:inherit}
#cac-panel input[type=time]::-webkit-calendar-picker-indicator{display:none}
#cac-panel #cac-time-set{padding:6px 8px}
#cac-panel #cac-detect{width:100%;margin-top:9px}
#cac-panel select,#cac-panel button,#cac-panel input[type=number]{background:#303541;color:white;border:1px solid #596071;border-radius:8px;padding:7px 9px;font:inherit}
#cac-panel select{width:112px;flex:none}
#cac-panel input[type=number]{width:112px;flex:none}
#cac-panel button{cursor:pointer}
#cac-panel #cac-toggle{padding:0 8px;line-height:22px}
#cac-panel .primary{background:#d97706;color:#111;border-color:#d97706;font-weight:700;width:100%;margin:2px 0 9px}
#cac-panel .small{font-size:11px;color:#c3c6ce;overflow-wrap:anywhere}
#cac-panel #cac-left{color:#f59e0b;font-weight:700;font-variant-numeric:tabular-nums}
#cac-panel input{accent-color:#d97706}
#cac-panel input[type=checkbox]{margin:0;width:15px;height:15px;flex:none;cursor:pointer}
#cac-panel #cac-macros{border-top:1px solid #596071;margin-top:12px;padding-top:10px}
#cac-panel #cac-macros-title{font-weight:700;margin-bottom:6px}
#cac-panel .macro{display:flex;gap:6px;margin-top:6px}
#cac-panel .macro button{padding:5px 9px}
#cac-panel .macro button:first-child{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#cac-panel .macro button.unset{color:#a4a9b6;border-style:dashed}
#cac-panel .macro .edit{flex:none;width:32px;padding:5px 0;text-align:center}
#cac-panel button:hover{border-color:#d97706}
#cac-panel #cac-editor{display:grid;gap:6px;margin-top:6px}
#cac-panel #cac-editor input,#cac-panel #cac-editor textarea{width:100%;background:#0f1116;color:white;border:1px solid #596071;border-radius:8px;padding:7px 9px;font:inherit}
#cac-panel #cac-editor textarea{resize:vertical;min-height:70px}
#cac-panel #cac-macro-save{background:#d97706;color:#111;border-color:#d97706;font-weight:700}
#cac-panel.collapsed{width:auto;padding:6px 8px;border-radius:10px}
#cac-panel.collapsed header{margin:0}
#cac-panel.collapsed #cac-body,#cac-panel.collapsed #cac-title,#cac-panel:not(.collapsed) #cac-mini-enabled{display:none}`;
    document.head.appendChild(style);
    panel = document.createElement('aside');
    panel.id = 'cac-panel';
    panel.innerHTML = `
<header><span id="cac-grip" aria-hidden="true">⠿</span><span id="cac-title">Claude Auto Continue</span><input id="cac-mini-enabled" type="checkbox"><span id="cac-mini"></span><button id="cac-toggle" type="button"></button></header>
<div id="cac-body">
<label class="row"><span id="cac-delay-label"></span><select id="cac-delay">${DELAYS.map(s => `<option value="${s}">${formatDelay(s)}</option>`).join('')}<option id="cac-custom-option" value="custom"></option></select></label>
<label class="row" id="cac-custom-row"><span id="cac-seconds-label"></span><input id="cac-custom" type="number" min="1" max="${MAX_DELAY}" step="1" inputmode="numeric"></label>
<div class="row"><span id="cac-time-label"></span><span class="time"><input id="cac-time" type="time" aria-labelledby="cac-time-label"><button id="cac-time-set" type="button"></button></span></div>
<label class="row"><span id="cac-language-label"></span><select id="cac-language"><option value="en">English</option><option value="cs">Čeština</option><option value="es">Español</option><option value="de">Deutsch</option><option value="fr">Français</option><option value="zh">中文</option></select></label>
<div id="cac-status"></div><div id="cac-reset" class="small"></div><div id="cac-action" class="small"></div><div id="cac-left"></div>
<button id="cac-detect" type="button"></button>
<label><input id="cac-enabled" type="checkbox"><span id="cac-enable-label"></span></label>
<button id="cac-manual" class="primary" type="button"></button><div id="cac-note" class="small"></div>
<section id="cac-macros"><div id="cac-macros-title"></div>
${macros.map((_, i) => `<div class="macro" id="cac-row-${i}"><button id="cac-macro-${i}" type="button"></button><button id="cac-edit-${i}" class="edit" type="button">✎</button></div>`).join('')}
<div id="cac-editor" hidden><input id="cac-macro-name" type="text" maxlength="40" autocomplete="off"><textarea id="cac-macro-text" rows="4" maxlength="2000"></textarea><button id="cac-macro-save" type="button"></button></div>
</section>
</div>`;
    document.body.appendChild(panel);

    $('toggle').addEventListener('click', () => { collapsed = !collapsed; put('collapsed', collapsed); render(); place(); });
    for (const id of ['enabled', 'mini-enabled']) $(id).addEventListener('change', e => {
      enabled = e.target.checked;
      put('enabled', enabled);
      setStatus(!enabled ? 'off' : pending() ? 'scheduled' : 'on');
      schedule();
    });
    $('delay').addEventListener('change', e => {
      customDelay = e.target.value === 'custom';
      if (customDelay) { render(); $('custom').focus(); $('custom').select(); }
      else setDelay(e.target.value);
    });
    $('custom').addEventListener('change', e => { setDelay(e.target.value); e.target.value = delay; });
    // Keep Claude's own keyboard shortcuts from reacting to typing in the panel.
    $('custom').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); });
    $('time').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') setManualTime(e.target.value); });
    $('time-set').addEventListener('click', () => {
      if (pending() && target.manual) { finish('none', true); target = null; render(); }
      else setManualTime($('time').value);
    });
    $('detect').addEventListener('click', () => scan(true));
    $('language').addEventListener('change', e => { lang = e.target.value; put('language', lang); render(); });
    $('manual').addEventListener('click', () => send(false));

    macros.forEach((_, i) => {
      $('macro-' + i).addEventListener('click', () => runMacro(i));
      $('edit-' + i).addEventListener('click', () => editMacro(i));
    });
    $('macro-save').addEventListener('click', saveMacro);
    $('macro-name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('macro-text').focus(); } });
    $('editor').addEventListener('keydown', e => {
      if (e.key === 'Escape') editMacro(editing);
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) saveMacro();
    });
    // Typing in the panel must not reach Claude's own shortcuts and paste handling.
    for (const type of ['keydown', 'keypress', 'keyup', 'beforeinput', 'input', 'paste']) panel.addEventListener(type, e => e.stopPropagation());
    window.addEventListener('storage', e => { if (e.key === STORE + 'macros') { macros = readMacros(); render(); } });

    enableDragging(panel.querySelector('header'));
    window.addEventListener('resize', place);
    new ResizeObserver(place).observe(panel);
    place();
  }

  function tick() {
    syncChat();
    checkDue(); // also catches up after the computer wakes from sleep
    if (Date.now() - lastScan >= SCAN_EVERY - 100) scan();
    render();
  }

  function init() {
    // Do nothing if an older copy of the script is already running on the page.
    if (!document.body || document.getElementById('cac-panel')) return;
    mount();
    syncChat();
    render();
    scan();
    // Polling instead of a MutationObserver: the panel changes the DOM too,
    // which could create a feedback loop that stalls Claude.
    setInterval(tick, SEC);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
