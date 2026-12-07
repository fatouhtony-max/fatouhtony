// وضع العرض والشرح للمعلم: كل فقرة من الدرس في شريحة كبيرة.
// أدوات الشرح: أسهم ولوحة مفاتيح وسحب بالإصبع، إظهار الكلمات تدريجياً، تمييز كلمة بالضغط،
// مؤشر ليزر، قلم للكتابة فوق الشريحة، تكبير الخط وتغيير نوعه وخلفيته، قراءة بصوت، وملء الشاشة.
import { esc, toAr } from './ui.js';

const FONTS = [["'Noto Naskh Arabic',serif", 'نسخ'], ["'Amiri',serif", 'أميري'], ["'Aref Ruqaa',serif", 'رقعة'], ["'Cairo',sans-serif", 'القاهرة'], ["'El Messiri',sans-serif", 'المسيري']];
const BGS = [['paper', 'ورقة'], ['chalk', 'سبورة'], ['night', 'ليلي'], ['theme', 'لون الثيم']];
let P = null;

const PAGE = 6; // عدد المربعات في وضع الشبكة
const pref = () => { try { return JSON.parse(localStorage.getItem('imt_pres') || '{}'); } catch { return {}; } };
const savePref = () => { try { localStorage.setItem('imt_pres', JSON.stringify({ fs: P.fs, font: P.font, bg: P.bg, layout: P.layout })); } catch { /* لا شيء */ } };

export function openPresentation({ title, section, paras, start = 0, layout }) {
  const pr = pref();
  P = { title, section, paras, i: start, fs: pr.fs || 46, font: pr.font ?? 0, bg: pr.bg || 'paper', layout: layout || pr.layout || 'single', reveal: false, shown: 0, tool: 'none', ink: {}, hl: {} };
  let el = document.getElementById('pres');
  if (!el) { el = document.createElement('div'); el.id = 'pres'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'عرض الدرس'); document.body.appendChild(el); }
  document.documentElement.classList.add('presenting');
  render();
  el.focus();
}
function close() {
  speechSynthesis?.cancel?.();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => null);
  document.getElementById('pres')?.remove();
  document.documentElement.classList.remove('presenting');
  P = null;
}
const words = (t) => t.split(/(\s+)/);
function slideHTML() {
  const t = P.paras[P.i] || '';
  const ws = words(t);
  let n = 0;
  const html = ws.map((w, k) => {
    if (/^\s+$/.test(w)) return w;
    const idx = n++;
    const hide = P.reveal && idx >= P.shown;
    return `<span class="pw${P.hl[P.i + ':' + k] ? ' hl' : ''}${hide ? ' hid' : ''}" data-w="${k}">${esc(w)}</span>`;
  }).join('');
  return html;
}
function wordCount() { return words(P.paras[P.i] || '').filter((w) => !/^\s+$/.test(w)).length; }
const pages = () => Math.ceil(P.paras.length / PAGE);
const curPage = () => Math.floor(P.i / PAGE);
function gridHTML() {
  const start = curPage() * PAGE;
  let cells = '';
  for (let j = 0; j < PAGE; j++) {
    const k = start + j, t = P.paras[k];
    cells += t === undefined
      ? '<div class="pcell empty" aria-hidden="true"></div>'
      : `<button class="pcell" data-p="cell" data-id="${k}"><span class="pcn">${toAr(k + 1)}</span><div class="pctx" style="font-family:${FONTS[P.font][0]}">${esc(t)}</div></button>`;
  }
  return `<div class="pgrid">${cells}</div>`;
}
function render() {
  const el = document.getElementById('pres'); if (!el || !P) return;
  const N = P.paras.length, grid = P.layout === 'grid';
  el.className = 'pres pbg-' + P.bg + (!grid && P.tool === 'laser' ? ' laser' : '') + (!grid && P.tool === 'pen' ? ' penon' : '');
  el.tabIndex = -1;
  const count = grid ? `${toAr(curPage() + 1)} / ${toAr(pages())}` : `${toAr(P.i + 1)} / ${toAr(N)}`;
  el.innerHTML = `<div class="prtop"><button class="prb" data-p="close" aria-label="إغلاق العرض">✕</button><b class="ptl">${esc(P.title)}</b><span class="pcount">${count}</span>
    <div class="ptools" role="toolbar" aria-label="أدوات الشرح">
      <button class="prb ${!grid ? 'on' : ''}" data-p="layout" data-id="single" title="مربع منفرد (سينمائي)">⬛ مربع</button>
      <button class="prb ${grid ? 'on' : ''}" data-p="layout" data-id="grid" title="ست مربعات">▦ ٦ مربعات</button>
      <span class="psep"></span>
      <button class="prb" data-p="fs" data-id="-4" aria-label="تصغير الخط">A−</button><button class="prb" data-p="fs" data-id="4" aria-label="تكبير الخط">A+</button>
      <select class="psel" data-p="font" aria-label="نوع الخط">${FONTS.map(([, n], k) => `<option value="${k}" ${P.font === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <select class="psel" data-p="bg" aria-label="الخلفية">${BGS.map(([k, n]) => `<option value="${k}" ${P.bg === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      ${grid ? '' : `<button class="prb ${P.reveal ? 'on' : ''}" data-p="reveal" title="إظهار الكلمات واحدة واحدة">كلمة كلمة</button>
      <button class="prb ${P.tool === 'mark' ? 'on' : ''}" data-p="tool" data-id="mark" title="اضغط على أي كلمة لتمييزها">✦ تمييز</button>
      <button class="prb ${P.tool === 'laser' ? 'on' : ''}" data-p="tool" data-id="laser" title="مؤشر ليزر">● ليزر</button>
      <button class="prb ${P.tool === 'pen' ? 'on' : ''}" data-p="tool" data-id="pen" title="اكتب فوق الشريحة">✎ قلم</button>
      <button class="prb" data-p="wipe" title="مسح كتابة الشريحة">⌫</button>
      <button class="prb" data-p="speak" title="قراءة الشريحة بصوت">🔊</button>`}
      <button class="prb" data-p="full" title="ملء الشاشة">⛶</button>
    </div></div>
  <div class="prstage"><button class="prarr" dir="ltr" data-p="prev" aria-label="السابق" ${(grid ? curPage() === 0 : P.i === 0) ? 'disabled' : ''}>›</button>
    ${grid ? gridHTML() : `<div class="pslide"><div class="ptext" style="font-size:${P.fs}px;font-family:${FONTS[P.font][0]}">${slideHTML()}</div><canvas class="pink" aria-hidden="true"></canvas><i class="plaser" aria-hidden="true"></i></div>`}
    <button class="prarr" dir="ltr" data-p="next" aria-label="التالي" ${(grid ? curPage() >= pages() - 1 : P.i >= N - 1) ? 'disabled' : ''}>‹</button></div>
  <div class="pbar"><i style="width:${(grid ? (curPage() + 1) / pages() : (P.i + 1) / N) * 100}%"></i></div>
  <div class="pthumbs">${P.paras.map((t, k) => `<button class="prth ${k === P.i ? 'on' : ''}" data-p="go" data-id="${k}" aria-label="الشريحة ${toAr(k + 1)}"><b>${toAr(k + 1)}</b><span>${esc(t.slice(0, 40))}</span></button>`).join('')}</div>`;
  if (!grid) mountInk();
  el.querySelector('.prth.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function go(k) {
  if (!P) return;
  const N = P.paras.length;
  k = Math.max(0, Math.min(N - 1, k));
  if (k === P.i) return;
  speechSynthesis?.cancel?.();
  P.i = k; P.shown = 0; render();
}
// متقدّم: في وضع «كلمة كلمة» يُظهر الكلمة التالية أولاً، ثم ينتقل للشريحة التالية
function next() {
  if (P.layout === 'grid') { if (curPage() < pages() - 1) { P.i = (curPage() + 1) * PAGE; render(); } return; }
  if (P.reveal && P.shown < wordCount()) { P.shown++; render(); } else go(P.i + 1);
}
function prev() {
  if (P.layout === 'grid') { if (curPage() > 0) { P.i = (curPage() - 1) * PAGE; render(); } return; }
  if (P.reveal && P.shown > 0) { P.shown--; render(); } else go(P.i - 1);
}

// قلم فوق الشريحة: كتابة كل شريحة محفوظة أثناء العرض
function mountInk() {
  const cv = document.querySelector('#pres .pink'); if (!cv) return;
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d);
  const x = cv.getContext('2d');
  const strokes = P.ink[P.i] || (P.ink[P.i] = []);
  const drawS = (s) => { x.strokeStyle = '#e11d48'; x.lineWidth = 4 * d; x.lineCap = x.lineJoin = 'round'; x.beginPath(); s.forEach(([a, b], k) => (k ? x.lineTo(a * cv.width, b * cv.height) : x.moveTo(a * cv.width, b * cv.height))); x.stroke(); };
  strokes.forEach(drawS);
  let cur = null;
  const pos = (e) => [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  cv.onpointerdown = (e) => { if (P.tool !== 'pen') return; cv.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); };
  cv.onpointermove = (e) => { if (!cur) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (evs.length ? evs : [e]).forEach((v) => cur.push(pos(v))); drawS(cur.slice(-6)); };
  cv.onpointerup = cv.onpointercancel = () => { cur = null; };
}
function speak() {
  const t = P.paras[P.i]; if (!t || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = 0.85;
  const v = speechSynthesis.getVoices().find((x) => x.lang?.startsWith('ar')); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
document.addEventListener('click', async (e) => {
  if (!P) return;
  const w = e.target.closest('#pres .pw');
  if (w && P.tool === 'mark') { const k = P.i + ':' + w.dataset.w; P.hl[k] = !P.hl[k]; w.classList.toggle('hl'); return; }
  const b = e.target.closest('#pres [data-p]'); if (!b || b.tagName === 'SELECT') return;
  const a = b.dataset.p, id = b.dataset.id;
  if (a === 'close') close();
  else if (a === 'next') next();
  else if (a === 'prev') prev();
  else if (a === 'layout') { P.layout = id; savePref(); render(); }
  else if (a === 'cell') { P.i = Number(id); P.layout = 'single'; P.shown = 0; savePref(); render(); }
  else if (a === 'go') go(Number(id));
  else if (a === 'fs') { P.fs = Math.max(24, Math.min(110, P.fs + Number(id))); savePref(); render(); }
  else if (a === 'reveal') { P.reveal = !P.reveal; P.shown = 0; render(); }
  else if (a === 'tool') { P.tool = P.tool === id ? 'none' : id; render(); }
  else if (a === 'wipe') { P.ink[P.i] = []; render(); }
  else if (a === 'speak') speak();
  else if (a === 'full') { const el = document.getElementById('pres'); if (document.fullscreenElement) document.exitFullscreen().catch(() => null); else el.requestFullscreen?.().catch(() => null); }
});
document.addEventListener('change', (e) => {
  if (!P) return;
  const t = e.target;
  if (t.dataset.p === 'font') { P.font = Number(t.value); savePref(); render(); }
  if (t.dataset.p === 'bg') { P.bg = t.value; savePref(); render(); }
});
document.addEventListener('keydown', (e) => {
  if (!P || e.target.closest('input,textarea,select')) return;
  // الاتجاه عربي: السهم الأيسر = التالي
  if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
  else if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); prev(); }
  else if (e.key === 'Escape' && !document.fullscreenElement) close();
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(P.paras.length - 1);
});
// مؤشر الليزر
document.addEventListener('pointermove', (e) => {
  if (!P || P.tool !== 'laser') return;
  const s = document.querySelector('#pres .pslide'), l = document.querySelector('#pres .plaser'); if (!s || !l) return;
  const r = s.getBoundingClientRect();
  l.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`;
}, { passive: true });
// السحب بالإصبع للتنقل
let sx = null;
document.addEventListener('touchstart', (e) => { if (P && P.tool !== 'pen' && e.target.closest('#pres .pslide')) sx = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (!P || sx === null) return;
  const dx = e.changedTouches[0].clientX - sx; sx = null;
  if (Math.abs(dx) > 50) (dx > 0 ? next : prev)();
}, { passive: true });
addEventListener('resize', () => { if (P) mountInk(); });
