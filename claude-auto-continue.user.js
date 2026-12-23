// ==UserScript==
// @name         Claude Auto Continue
// @namespace    https://github.com/Berwiin/claude-auto-continue
// @version      1.0.5
// @description  Detects Claude usage-limit reset and sends “continue” 60 seconds later.
// @author       Berwiin
// @homepageURL  https://github.com/Berwiin/claude-auto-continue
// @supportURL   https://github.com/Berwiin/claude-auto-continue/issues
// @match        https://claude.ai/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/Berwiin/claude-auto-continue/main/claude-auto-continue.user.js
// @downloadURL  https://raw.githubusercontent.com/Berwiin/claude-auto-continue/main/claude-auto-continue.user.js
// ==/UserScript==

(() => {
'use strict';
const MESSAGE='continue', DELAY=60000, STORE='cac_v10_';
const T={
en:{enable:'Enable automatic continue',language:'Language',manual:'Send “continue” now',note:'Sends only in the chat where the reset was detected.',none:'No usage-limit reset detected',reset:'Reset detected',at:'Scheduled send',on:'Automatic sending enabled',off:'Automatic sending disabled',scheduled:'Automatic send scheduled',sent:'Message sent',empty:'The message box is not empty. Nothing was sent.',missing:'Chat input not found. Open a conversation first.',failed:'Could not send. Check the chat and try manually.'},
cs:{enable:'Zapnout automatické pokračování',language:'Jazyk',manual:'Odeslat „continue“ nyní',note:'Odesílá pouze v chatu, ve kterém byl zjištěn reset.',none:'Reset limitu nebyl zjištěn',reset:'Zjištěný reset',at:'Plánované odeslání',on:'Automatické odesílání zapnuto',off:'Automatické odesílání vypnuto',scheduled:'Automatické odeslání naplánováno',sent:'Zpráva odeslána',empty:'Pole zprávy není prázdné. Nic nebylo odesláno.',missing:'Vstup chatu nebyl nalezen. Nejprve otevři konverzaci.',failed:'Odeslání se nezdařilo. Zkontroluj chat a zkus to ručně.'},
es:{enable:'Activar continuación automática',language:'Idioma',manual:'Enviar “continue” ahora',note:'Solo envía en el chat donde se detectó el reinicio.',none:'No se detectó ningún reinicio',reset:'Reinicio detectado',at:'Envío programado',on:'Envío automático activado',off:'Envío automático desactivado',scheduled:'Envío automático programado',sent:'Mensaje enviado',empty:'El campo de mensaje no está vacío.',missing:'No se encontró el campo de chat. Abre una conversación.',failed:'No se pudo enviar. Comprueba el chat e inténtalo manualmente.'},
de:{enable:'Automatische Fortsetzung aktivieren',language:'Sprache',manual:'„continue“ jetzt senden',note:'Sendet nur im Chat, in dem der Reset erkannt wurde.',none:'Kein Limit-Reset erkannt',reset:'Reset erkannt',at:'Geplanter Versand',on:'Automatischer Versand aktiviert',off:'Automatischer Versand deaktiviert',scheduled:'Automatischer Versand geplant',sent:'Nachricht gesendet',empty:'Das Nachrichtenfeld ist nicht leer.',missing:'Chat-Eingabefeld nicht gefunden. Öffne zuerst einen Chat.',failed:'Senden fehlgeschlagen. Prüfe den Chat und versuche es manuell.'},
fr:{enable:'Activer la reprise automatique',language:'Langue',manual:'Envoyer « continue » maintenant',note:'Envoi uniquement dans la conversation où la réinitialisation a été détectée.',none:'Aucune réinitialisation détectée',reset:'Réinitialisation détectée',at:'Envoi programmé',on:'Envoi automatique activé',off:'Envoi automatique désactivé',scheduled:'Envoi automatique programmé',sent:'Message envoyé',empty:'Le champ de saisie n’est pas vide.',missing:'Champ de saisie introuvable. Ouvrez une conversation.',failed:'Échec de l’envoi. Vérifiez la conversation et réessayez.'},
zh:{enable:'启用自动继续',language:'语言',manual:'立即发送“continue”',note:'仅在检测到重置的同一对话中发送。',none:'尚未检测到限制重置',reset:'已检测到重置',at:'计划发送时间',on:'自动发送已开启',off:'自动发送已关闭',scheduled:'已安排自动发送',sent:'消息已发送',empty:'输入框不为空，未发送。',missing:'未找到聊天输入框。请先打开对话。',failed:'发送失败。请检查对话并手动重试。'}
};
const get=(k,d='')=>{try{return localStorage.getItem(STORE+k)??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem(STORE+k,String(v))}catch{}};
let lang=get('language','en');if(!T[lang])lang='en';
const t=k=>T[lang][k]||T.en[k]||k;
let enabled=get('enabled','false')==='true', resetAt=Number(get('resetAt','0'))||0, resetChat=get('resetChat',''), timer=0, detectionInterval=0, status=t('none'), panel=null;
function parseReset(text){
const timePattern=/(\d{1,2}):(\d{2})\s*(AM|PM)/i;
const m=text.match(/Your\s+usage\s+limit\s+resets?\s+(?:at\s+)?(\d{1,2}):(\d{2})\s*(AM|PM)/i)
||text.match(/Usage\s+limit\s+resets?\s+(?:at\s+)?(\d{1,2}):(\d{2})\s*(AM|PM)/i)
||text.match(/Usage\s*limit\s*reached\s*[·•-]?\s*Resets?\s+(?:at\s+)?(\d{1,2}):(\d{2})\s*(AM|PM)/i);
if(!m)return 0;let h=Number(m[1]),n=Number(m[2]);if(h<1||h>12||n>59)return 0;
h=h%12+(m[3].toUpperCase()==='PM'?12:0);const d=new Date();const x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,n,0,0);
if(x.getTime()<Date.now()-120000)x.setDate(x.getDate()+1);return x.getTime();
}
function findEditor(){return [...document.querySelectorAll('div[contenteditable="true"][role="textbox"],textarea')].find(e=>e.getClientRects().length&&!e.disabled)||null;}
function setStatus(s){status=s;if(panel)panel.querySelector('#cac-status').textContent=s;}
function sendMessage(){
const e=findEditor();if(!e){setStatus(t('missing'));return false;}
if((e.innerText||e.value||'').trim()){setStatus(t('empty'));return false;}
e.focus();
if(e.tagName==='TEXTAREA'){const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')?.set;if(setter)setter.call(e,MESSAGE);else e.value=MESSAGE;e.dispatchEvent(new Event('input',{bubbles:true}));}
else{document.execCommand('insertText',false,MESSAGE);e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:MESSAGE}));}
setTimeout(()=>{const form=e.closest('form');const b=form?.querySelector('button[type="submit"]')||document.querySelector('button[data-testid="action-bar-submit"],button[type="submit"]');if(!b||b.disabled||b.getAttribute('aria-disabled')==='true'){setStatus(t('failed'));return;}b.click();setStatus(t('sent'));},300);
return true;
}
function render(){
if(!panel)return;
panel.querySelector('#cac-enable-label').textContent=t('enable');panel.querySelector('#cac-language-label').textContent=t('language');
panel.querySelector('#cac-manual').textContent=t('manual');panel.querySelector('#cac-note').textContent=t('note');
panel.querySelector('#cac-status').textContent=status;
panel.querySelector('#cac-reset').textContent=resetAt?t('reset')+': '+new Date(resetAt).toLocaleString():t('none');
panel.querySelector('#cac-action').textContent=resetAt?t('at')+': '+new Date(resetAt+DELAY).toLocaleString():'';
panel.querySelector('#cac-enabled').checked=enabled;panel.querySelector('#cac-language').value=lang;
}
function schedule(){
clearTimeout(timer);if(!enabled||!resetAt||resetChat!==location.href)return;
const key=resetChat+'|'+resetAt;if(get('done')===key)return;
const wait=resetAt+DELAY-Date.now();
timer=setTimeout(()=>{if(location.href!==resetChat)return;if(sendMessage())put('done',key);},Math.max(500,Math.min(wait,2147000000)));
setStatus(t('scheduled'));
}
function detect(){
const found=parseReset(document.body?.innerText||'');
if(found){
if(detectionInterval){clearInterval(detectionInterval);detectionInterval=0;}
if(found!==resetAt||resetChat!==location.href){resetAt=found;resetChat=location.href;put('resetAt',resetAt);put('resetChat',resetChat);put('done','');}
schedule();}
else if(!resetAt||resetChat!==location.href)setStatus(t('none'));
render();
}
function mount(){
if(document.getElementById('cac-panel'))return;
const style=document.createElement('style');
style.textContent='#cac-panel{position:fixed;right:18px;bottom:18px;z-index:999999;width:248px;background:#191b22;color:#f5f5f5;border:1px solid #444957;border-radius:14px;box-shadow:0 10px 32px #0006;font:13px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;padding:12px}#cac-panel *{box-sizing:border-box}#cac-panel header{font-weight:700;font-size:15px;margin-bottom:10px}#cac-panel label{display:flex;gap:7px;align-items:center;margin:8px 0}#cac-panel select,#cac-panel button{background:#303541;color:white;border:1px solid #596071;border-radius:8px;padding:7px 9px;font:inherit}#cac-panel button{cursor:pointer}#cac-panel .primary{background:#d97706;color:#111;border-color:#d97706;font-weight:700;width:100%;margin:9px 0}#cac-panel .small{font-size:11px;color:#c3c6ce;overflow-wrap:anywhere}#cac-panel input{accent-color:#d97706}';
document.head.appendChild(style);
panel=document.createElement('aside');panel.id='cac-panel';
panel.innerHTML='<header>Claude Auto Continue</header><label><input id="cac-enabled" type="checkbox"><span id="cac-enable-label"></span></label><label><span id="cac-language-label"></span><select id="cac-language"><option value="en">English</option><option value="cs">Čeština</option><option value="es">Español</option><option value="de">Deutsch</option><option value="fr">Français</option><option value="zh">中文</option></select></label><div id="cac-status"></div><div id="cac-reset" class="small"></div><div id="cac-action" class="small"></div><button id="cac-manual" class="primary" type="button"></button><div id="cac-note" class="small"></div>';
document.body.appendChild(panel);
panel.querySelector('#cac-enabled').addEventListener('change',e=>{enabled=e.target.checked;put('enabled',enabled);setStatus(t(enabled?'on':'off'));if(enabled)schedule();else clearTimeout(timer);});
panel.querySelector('#cac-language').addEventListener('change',e=>{lang=e.target.value;put('language',lang);render();});
panel.querySelector('#cac-manual').addEventListener('click',sendMessage);render();
}
function init(){
if(!document.body)return;mount();
// Check the reset notice every 3 seconds until it is found.
// Once found, detect() stops this interval and the one-shot send timer takes over.
detectionInterval=setInterval(detect,3000);detect();
window.addEventListener('beforeunload',()=>{clearTimeout(timer);clearInterval(detectionInterval);},{once:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();