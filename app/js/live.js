// الحصة المباشرة: فيديو وصوت ومشاركة شاشة بين المعلم والطلاب، عبر Jitsi Meet المجاني (بلا خادم).
// غرفة باسم ثابت مشتق من الجهة، فيجتمع المعلم وطلابه في الغرفة نفسها.
// المعلم مضيف (يشارك الشاشة ويتحكم)، والطالب يدخل بالصوت/الفيديو حسب رغبته.
import { $, esc, toast } from './ui.js';

const DOMAIN = 'meet.jit.si';
let api = null;

function loadApi() {
  return new Promise((ok, no) => {
    if (window.JitsiMeetExternalAPI) return ok();
    const s = document.createElement('script');
    s.src = `https://${DOMAIN}/external_api.js`;
    s.onload = ok; s.onerror = () => no(new Error('تعذّر تحميل خدمة البث'));
    document.head.appendChild(s);
  });
}
// اسم غرفة آمن وفريد للجهة (طويل يصعب تخمينه)
export function roomFor(tenantId, tenantName) {
  const base = 'Imtiyaz_' + String(tenantId || 'guest').replace(/[^a-zA-Z0-9]/g, '').slice(0, 24);
  return { room: base, label: tenantName || 'الحصة المباشرة' };
}
export async function openLive({ tenantId, tenantName, displayName, host }) {
  const { room, label } = roomFor(tenantId, tenantName);
  let wrap = document.getElementById('live'); if (wrap) wrap.remove();
  wrap = document.createElement('div'); wrap.id = 'live'; wrap.className = 'livewrap';
  const joinUrl = `https://${DOMAIN}/${room}`;
  wrap.innerHTML = `<div class="livebar"><b>${esc(label)} — حصة مباشرة</b><span class="livehint">${host ? 'أنت المضيف: شارك شاشتك أو السبورة من زر «مشاركة الشاشة» بالأسفل.' : 'انتظر معلمك، وفعّل الكاميرا والمايك عند الطلب.'}</span><button class="btn sm" id="liveqr">⬚ رمز الانضمام</button><button class="btn sm red" id="liveclose">✕ إنهاء</button></div><div class="livebox" id="livebox"><div class="load">جارٍ فتح الحصة…</div></div>`;
  document.body.appendChild(wrap);
  document.documentElement.classList.add('living');
  $('#liveclose').onclick = closeLive;
  $('#liveqr').onclick = () => showJoinQR(joinUrl);
  try {
    await loadApi();
    $('#livebox').innerHTML = '';
    api = new window.JitsiMeetExternalAPI(DOMAIN, {
      roomName: room,
      parentNode: $('#livebox'),
      width: '100%', height: '100%',
      userInfo: { displayName: displayName || (host ? 'المعلم' : 'طالب') },
      configOverwrite: { startWithAudioMuted: !host, startWithVideoMuted: !host, prejoinPageEnabled: false, disableDeepLinking: true },
      interfaceConfigOverwrite: { MOBILE_APP_PROMO: false, DEFAULT_BACKGROUND: '#0B1F5C' },
    });
    api.addEventListener('readyToClose', closeLive);
  } catch (e) {
    $('#livebox').innerHTML = `<div class="center" style="padding:40px;color:#fff"><p>${esc(e.message || 'تعذّر فتح الحصة')}</p><p class="sm">تأكد من اتصال الإنترنت وأعد المحاولة.</p></div>`;
  }
}
// تحميل مولّد رمز QR عند الحاجة فقط
function loadQR() {
  return new Promise((ok, no) => {
    if (window.qrcode) return ok();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
    s.onload = ok; s.onerror = () => no(new Error('تعذّر تحميل مولّد الرمز'));
    document.head.appendChild(s);
  });
}
// نافذة رمز الانضمام: يمسحها الطالب بكاميرا الهاتف ليدخل نفس الغرفة
export async function showJoinQR(url) {
  document.getElementById('qrov')?.remove();
  const ov = document.createElement('div'); ov.id = 'qrov'; ov.className = 'qrov';
  ov.innerHTML = `<div class="qrcard"><button class="qrx" aria-label="إغلاق">✕</button><h3>انضمّ للحصة بمسح الرمز</h3><div class="qrimg" id="qrimg"><div class="load">…</div></div><div class="qrlink"><input id="qrurl" readonly value="${esc(url)}"><button class="btn sm gold" id="qrcopy">نسخ الرابط</button></div><p class="qrh">افتح كاميرا الهاتف ووجّهها للرمز، أو انسخ الرابط وأرسله للطلاب.</p></div>`;
  document.body.appendChild(ov);
  ov.querySelector('.qrx').onclick = () => ov.remove();
  ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
  ov.querySelector('#qrcopy').onclick = () => { try { navigator.clipboard?.writeText(url); toast('تم نسخ الرابط'); } catch { /* لا شيء */ } };
  try {
    await loadQR();
    const qr = window.qrcode(0, 'M'); qr.addData(url); qr.make();
    $('#qrimg').innerHTML = `<img alt="رمز الانضمام" src="${qr.createDataURL(7, 10)}">`;
  } catch (e) { $('#qrimg').innerHTML = `<p style="color:#fff;padding:20px">${esc(e.message || 'تعذّر إنشاء الرمز')}</p>`; }
}
export function closeLive() {
  try { api?.dispose?.(); } catch { /* لا شيء */ }
  api = null;
  document.getElementById('live')?.remove();
  document.documentElement.classList.remove('living');
}
