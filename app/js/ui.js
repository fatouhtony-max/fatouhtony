export const I={
abc:'<path d="M4 18 8 6l4 12M5.5 14h5M14 6h4a3 3 0 0 1 0 6h-4zm0 6h4.5a3 3 0 0 1 0 6H14z"/>',
book:'<path d="M3 5c3-1.5 6-1.5 9 0v14c-3-1.5-6-1.5-9 0zM21 5c-3-1.5-6-1.5-9 0v14c3-1.5 6-1.5 9 0z"/>',
pen:'<path d="m15 4 5 5L9 20H4v-5zM13 6l5 5"/>',
check:'<path d="M4 12l5 5L20 6"/>',
tree:'<path d="M12 3v6M6 9h12M6 9v5M18 9v5M12 9v11M4 14h4v5H4zM16 14h4v5h-4z"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/>',
star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
home:'<path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6"/>',
grid:'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
users:'<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 3a4 4 0 0 1 0 8M22 21c0-3-1.5-5-4-5.7"/>',
quiz:'<path d="M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V15M12 19h.01"/><circle cx="12" cy="12" r="10"/>',
video:'<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m22 8-5 4 5 4V8z"/>',
task:'<path d="M9 4h6v3H9zM6 6H5v15h14V6h-1M9 13l2 2 4-4"/>',
chart:'<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8"/>',
bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
mail:'<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>',
cal:'<path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
out:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
play:'<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>',send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',link:'<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
type:'<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
quran:'<path d="M3 5c3-1.5 6-1.5 9 0v14c-3-1.5-6-1.5-9 0zM21 5c-3-1.5-6-1.5-9 0v14c3-1.5 6-1.5 9 0z"/><path d="m16.5 8.2.6 1.2 1.3.2-1 .9.3 1.3-1.2-.6-1.2.6.3-1.3-1-.9 1.3-.2z"/>',
fire:'<path d="M12 21c-4 0-6-3-6-6 0-4 4-6 4-10 3 2 4 4 4 6 1-1 2-2 2-4 2 2 3 5 3 8 0 3-3 6-7 6z"/>'};

// ---------------------------------------------------------------- أدوات الواجهة
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ico = (k, sw = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k] || ''}</svg>`;
export const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#logo"/></svg>';

// الأرقام الهندية في كل النصوص العربية، ما عدا الحقول والنصوص الإنجليزية (dir=ltr أو .en)
const HD = '٠١٢٣٤٥٦٧٨٩';
export const toAr = (t) => String(t).replace(/(\d)\.(\d)/g, '$1٫$2').replace(/(\d)\s?%/g, '$1٪').replace(/[0-9]/g, (d) => HD[d]);
export const toEn = (t) => String(t || '').replace(/[٠-٩]/g, (d) => HD.indexOf(d));
const SKIP = 'input,textarea,script,style,[dir=ltr],.en,code';
function arNode(n) {
  if (n.nodeType === 3) {
    if (/[0-9]/.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest(SKIP)) && /[؀-ۿ]|^[\s\d.,:%/+-]+$/.test(n.nodeValue)) n.nodeValue = toAr(n.nodeValue);
    return;
  }
  if (n.nodeType === 1 && !n.closest(SKIP)) n.childNodes.forEach(arNode);
}
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(arNode))).observe(document.documentElement, { childList: true, subtree: true });

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('ar-SA-u-ca-gregory-nu-arab', { year: 'numeric', month: 'short', day: 'numeric' }) : '');

export function toast(text, bad) {
  $$('.toast').forEach((x) => x.remove());
  const el = document.createElement('div');
  el.className = 'toast' + (bad ? ' err' : '');
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

export function modal(title, body) {
  $('#modal').innerHTML = `<div class="ov" data-close="1"><div class="mdl" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mh"><span style="width:34px;height:34px;display:inline-block">${LOGO}</span><h3>${esc(title)}</h3><button class="x" data-close="1" aria-label="إغلاق">×</button></div><div class="mb">${body}</div></div></div>`;
  const f = $('#modal input,#modal select,#modal textarea,#modal button:not(.x)');
  if (f) f.focus();
}
export const closeModal = () => { $('#modal').innerHTML = ''; };
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-close]');
  if (c && (e.target === c || c.classList.contains('x'))) closeModal();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

export const ph = (h, p, extra = '') => `<div class="ph"><div><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div>${extra}</div>`;
export const empty = (t) => `<div class="empty">${esc(t)}</div>`;

// تنزيل ملف (CSV للتقارير)
export function download(name, text, type = 'text/csv;charset=utf-8') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export const csv = (rows) => rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');

// رمز عشوائي 128 بت بصيغة hex، وبصمته SHA-256
export const randomToken = () => [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
export async function sha256(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// رسالة خطأ مفهومة للمستخدم
export function errMsg(e) {
  const m = String((e && (e.message || e.error_description || e.msg)) || e || '');
  if (/email rate limit|over_email_send_rate_limit/i.test(m) || e?.code === 'over_email_send_rate_limit') return 'وصلت المنصة للحد الأقصى لرسائل البريد في هذه الساعة. جرّب بعد ساعة، أو تواصل مع الإدارة.';
  if (/rate limit|too many/i.test(m)) return 'محاولات كثيرة، انتظر دقيقة ثم أعد المحاولة.';
  if (/expired|invalid.*otp|token has expired/i.test(m)) return 'الرمز غير صحيح أو انتهت صلاحيته.';
  if (/row-level security|permission|42501/i.test(m)) return 'ليست لديك صلاحية لهذه العملية.';
  if (/network|fetch/i.test(m)) return 'تعذّر الاتصال، تحقق من الإنترنت.';
  return 'حدث خطأ غير متوقع، حاول مرة أخرى.';
}
