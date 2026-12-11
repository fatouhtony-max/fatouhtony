// الحضور والاتصال الجماعي: يتتبّع من هم أونلاين على الصفحة عبر Supabase Realtime،
// ويعرض زرّاً عائماً «📞 اتصال جماعي» مع عدد المتصلين. الضغط يفتح غرفة واحدة مشتركة
// (Jitsi) ويبثّ دعوة لكل من هم أونلاين فينضمّون بضغطة واحدة.
import { sb } from './sb.js';
import { openLive } from './live.js';
import { esc, toAr } from './ui.js';

let chan = null, scope = null, meName = 'زائر', meStaff = false, tName = 'منصة الامتياز', online = 0;

export function startPresence(opts = {}) {
  const sc = opts.scope || 'central';
  meName = opts.name || 'زائر'; meStaff = !!opts.staff; tName = opts.tenantName || 'منصة الامتياز';
  mountBtn();
  if (!sb || typeof sb.channel !== 'function') { renderBtn(); return; }
  if (chan && scope === sc) { renderBtn(); return; } // نفس النطاق: لا تُعِد الاشتراك
  if (chan) { try { sb.removeChannel(chan); } catch { /* لا شيء */ } chan = null; }
  scope = sc;
  chan = sb.channel('presence:' + scope, { config: { presence: { key: Math.random().toString(36).slice(2) }, broadcast: { self: false } } });
  chan.on('presence', { event: 'sync' }, () => { try { online = Object.keys(chan.presenceState()).length; } catch { online = 0; } renderBtn(); });
  chan.on('broadcast', { event: 'groupcall' }, ({ payload }) => { if (!document.getElementById('live')) showInvite(payload); });
  chan.subscribe((st) => { if (st === 'SUBSCRIBED') { try { chan.track({ name: meName, staff: meStaff, t: Date.now() }); } catch { /* لا شيء */ } } });
}

// الانضمام/البدء: غرفة واحدة مشتركة للنطاق + بثّ دعوة للباقين
function joinCall() {
  try { chan?.send({ type: 'broadcast', event: 'groupcall', payload: { by: meName, t: Date.now() } }); } catch { /* لا شيء */ }
  document.querySelector('.callinvite')?.remove();
  openLive({ tenantId: scope || 'central', tenantName: tName, displayName: meName, host: meStaff });
}

function showInvite(p) {
  document.querySelector('.callinvite')?.remove();
  const el = document.createElement('div'); el.className = 'callinvite';
  el.innerHTML = `<span class="ci-ico">📞</span><div class="ci-tx"><b>اتصال جماعي الآن</b><span>${esc((p && p.by) || 'المعلم')} بدأ مكالمة</span></div><button class="ci-join">انضم</button><button class="ci-x" aria-label="تجاهل">✕</button>`;
  document.body.appendChild(el);
  el.querySelector('.ci-join').onclick = joinCall;
  el.querySelector('.ci-x').onclick = () => el.remove();
  setTimeout(() => el.remove(), 30000);
}

function mountBtn() {
  if (document.getElementById('gcall')) { renderBtn(); return; }
  const b = document.createElement('button'); b.id = 'gcall'; b.className = 'gcall'; b.type = 'button';
  b.title = 'اتصال جماعي لكل المتصلين'; b.setAttribute('aria-label', 'اتصال جماعي');
  b.onclick = joinCall;
  document.body.appendChild(b); renderBtn();
}
function renderBtn() {
  const b = document.getElementById('gcall'); if (!b) return;
  b.innerHTML = `<span class="gc-ico">📞</span>${online > 0 ? `<span class="gc-n">${toAr(online)}</span>` : ''}`;
  b.style.display = '';
}
// إخفاء الزر على صفحات الدخول (يُعاد إظهاره عند بدء الحضور في صفحات المحتوى)
export function hideCallBtn() { const b = document.getElementById('gcall'); if (b) b.style.display = 'none'; }
