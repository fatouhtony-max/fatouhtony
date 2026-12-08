// وضع العرض والشرح للمعلم.
// وحدة العرض: فقرة كاملة، أو كلمة كلمة، أو حرفاً حرفاً — كلٌّ في مربع كبير، تتنقل بالأسهم.
// التخطيط: مربع منفرد (سينمائي) أو ٦ مربعات. تمييز حروف المدّ بلون يختاره المعلم، مع لون للنص.
// أدوات الشرح: ليزر، قلم فوق الشريحة، إظهار كلمة كلمة، تمييز كلمة بالضغط، قراءة بصوت، ملء الشاشة.
import { esc, toAr } from './ui.js';

const FONTS = [["'Noto Naskh Arabic',serif", 'نسخ'], ["'Amiri',serif", 'أميري'], ["'Aref Ruqaa',serif", 'رقعة'], ["'Cairo',sans-serif", 'القاهرة'], ["'El Messiri',sans-serif", 'المسيري']];
const BGS = [['paper', 'ورقة'], ['chalk', 'سبورة'], ['night', 'ليلي'], ['theme', 'لون الثيم']];
const UNITS = [['word', 'كلمة'], ['letter', 'حرف']];
const PERS = [1, 4, 6]; // عدد المربعات المعروضة (الاختيار بالأرقام)
// حروف المدّ: الألف والواو والياء وألوانها، والمدّة والألف المقصورة والألف الخنجرية
const MADD = /[اويآىٰٰۖٱ]/;
const SUKOON = /ْ/; // السكون
const MARKS = /[ً-ْٰـۖ-ۭ]/; // حركات وعلامات تلتصق بالحرف قبلها
const isLettersLesson = (title, section, unit) => unit === 'letter' || /حرف|حروف|هجائ|تهجئة|أبجد/.test((section || '') + ' ' + (title || ''));
let P = null;

const pref = () => { try { return JSON.parse(localStorage.getItem('imt_pres') || '{}'); } catch { return {}; } };
const savePref = () => { try { localStorage.setItem('imt_pres', JSON.stringify({ fs: P.fs, font: P.font, bg: P.bg, per: P.per, unit: P.unit, madd: P.madd, cText: P.cText, cMadd: P.cMadd })); } catch { /* لا شيء */ } };

export function openPresentation({ title, section, paras, start = 0, layout, unit }) {
  const pr = pref();
  const letters = isLettersLesson(title, section, unit);
  // درس الحروف: مربع واحد دائماً، حرفاً حرفاً. باقي الدروس: كلمات بعرض سينمائي يختار عدده بالأرقام.
  const per = letters ? 1 : (layout === 'grid' ? 6 : (pr.per || 1));
  P = {
    title, section, paras, i: start, lettersLesson: letters,
    fs: pr.fs || (letters ? 200 : 72), font: pr.font ?? 0, bg: pr.bg || 'paper',
    per, unit: letters ? 'letter' : (unit || pr.unit || 'word'),
    madd: pr.madd ?? true, cText: pr.cText || '', cMadd: pr.cMadd || '#e11d48',
    reveal: false, shown: 0, tool: 'none', ink: {}, hl: {}, _units: null,
    extra: [], _baseLen: 0, editing: null,
  };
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

// ---------------------------------------------------------------- تقسيم المحتوى حسب وحدة العرض
function splitLetters(t) {
  const out = [];
  for (const ch of t) {
    if (/\s/.test(ch)) continue;
    if (MARKS.test(ch) && out.length) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}
function baseUnits() {
  if (P.unit === 'word') return P.paras.flatMap((p) => p.split(/\s+/).filter(Boolean));
  if (P.unit === 'letter') return P.paras.flatMap((p) => splitLetters(p));
  return P.paras;
}
function units() { const b = baseUnits(); P._baseLen = b.length; return b.concat(P.extra || []); }
const U = () => (P._units || (P._units = units()));
function setUnit(u) { P.unit = u; P._units = null; P.i = 0; P.shown = 0; savePref(); render(); }

// تلوين المدّ والسكون داخل كلمة/حرف (يميّزها المعلم بلون)
function colorChars(txt) {
  let out = '';
  for (const ch of txt) {
    if (P.madd && MADD.test(ch)) out += `<b class="pmadd">${esc(ch)}</b>`;
    else if (P.madd && SUKOON.test(ch)) out += `<b class="psuk">${esc(ch)}</b>`;
    else out += esc(ch);
  }
  return out;
}
const words = (t) => t.split(/(\s+)/);
function slideHTML() {
  const t = U()[P.i] || '';
  if (P.editing === P.i) return `<input class="padd" data-p="addinput" value="${esc(t)}" placeholder="اكتب الكلمة بالمدّ المناسب…" aria-label="كلمة جديدة">`;
  let n = 0;
  return words(t).map((w, k) => {
    if (/^\s+$/.test(w)) return w;
    const idx = n++;
    const hide = P.reveal && idx >= P.shown;
    return `<span class="pw${P.hl[P.i + ':' + k] ? ' hl' : ''}${hide ? ' hid' : ''}" data-w="${k}">${colorChars(w)}</span>`;
  }).join('');
}
function wordCount() { return words(U()[P.i] || '').filter((w) => !/^\s+$/.test(w)).length; }

const pages = () => Math.ceil(U().length / P.per);
const curPage = () => Math.floor(P.i / P.per);
function gridHTML() {
  const list = U(), start = curPage() * P.per;
  const cols = P.per === 4 ? 2 : 3, rows = P.per === 4 ? 2 : 2;
  let cells = '';
  for (let j = 0; j < P.per; j++) {
    const k = start + j, t = list[k];
    cells += t === undefined
      ? '<div class="pcell empty" aria-hidden="true"></div>'
      : `<button class="pcell" data-p="cell" data-id="${k}"><span class="pcn">${toAr(k + 1)}</span><div class="pctx" style="font-family:${FONTS[P.font][0]}">${colorChars(t)}</div></button>`;
  }
  return `<div class="pgrid" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${cells}</div>`;
}
function textStyle() { return `font-size:${P.fs}px;font-family:${FONTS[P.font][0]}` + (P.cText ? `;--ptxt:${P.cText};color:${P.cText}` : '') + `;--madd:${P.cMadd}`; }

function render() {
  const el = document.getElementById('pres'); if (!el || !P) return;
  const list = U(), N = list.length, grid = P.per > 1;
  el.className = 'pres pbg-' + P.bg + (!grid && P.tool === 'laser' ? ' laser' : '') + (!grid && P.tool === 'pen' ? ' penon' : '');
  el.tabIndex = -1;
  el.style.setProperty('--madd', P.cMadd);
  const count = grid ? `${toAr(curPage() + 1)} / ${toAr(pages())}` : `${toAr(P.i + 1)} / ${toAr(N)}`;
  el.innerHTML = `<div class="prtop"><button class="prb" data-p="close" aria-label="إغلاق العرض">✕</button><b class="ptl">${esc(P.title)}</b><span class="pcount">${count}</span>
    <div class="ptools" role="toolbar" aria-label="أدوات الشرح">
      ${P.lettersLesson
    ? '<span class="pgroup"><span class="plabel">درس الحروف — حرف في مربع</span></span>'
    : `<span class="pgroup">${UNITS.map(([k, n]) => `<button class="prb ${P.unit === k ? 'on' : ''}" data-p="unit" data-id="${k}" title="عرض ${n} في كل مربع">${n}</button>`).join('')}</span>
      <span class="pgroup" title="عدد المربعات">${PERS.map((pp) => `<button class="prb ${P.per === pp ? 'on' : ''}" data-p="per" data-id="${pp}" aria-label="${toAr(pp)} مربع">${toAr(pp)}</button>`).join('')}</span>
      <button class="prb" data-p="add" title="إضافة كلمة في مربع فارغ">＋ كلمة</button>`}
      <span class="psep"></span>
      <button class="prb ${P.madd ? 'on' : ''}" data-p="madd" title="تمييز المدّ والسكون بلون">◌ـٰ مدّ</button>
      <label class="pclr" title="لون النص"><span>نص</span><input type="color" data-p="ctext" value="${P.cText || (P.bg === 'paper' ? '#10183a' : '#ffffff')}"></label>
      <label class="pclr" title="لون المدّ"><span>مدّ</span><input type="color" data-p="cmadd" value="${P.cMadd}"></label>
      <span class="psep"></span>
      <button class="prb" data-p="fs" data-id="-4" aria-label="تصغير الخط">A−</button><button class="prb" data-p="fs" data-id="4" aria-label="تكبير الخط">A+</button>
      <select class="psel" data-p="font" aria-label="نوع الخط">${FONTS.map(([, n], k) => `<option value="${k}" ${P.font === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <select class="psel" data-p="bg" aria-label="الخلفية">${BGS.map(([k, n]) => `<option value="${k}" ${P.bg === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      ${grid ? '' : `<button class="prb ${P.reveal ? 'on' : ''}" data-p="reveal" title="إظهار كلمة كلمة">كلمة كلمة</button>
      <button class="prb ${P.tool === 'mark' ? 'on' : ''}" data-p="tool" data-id="mark" title="اضغط على كلمة لتمييزها">✦ تمييز</button>
      <button class="prb ${P.tool === 'laser' ? 'on' : ''}" data-p="tool" data-id="laser" title="مؤشر ليزر">● ليزر</button>
      <button class="prb ${P.tool === 'pen' ? 'on' : ''}" data-p="tool" data-id="pen" title="اكتب فوق الشريحة">✎ قلم</button>
      <button class="prb" data-p="wipe" title="مسح كتابة الشريحة">⌫</button>
      <button class="prb" data-p="speak" title="قراءة بصوت">🔊</button>`}
      <button class="prb" data-p="full" title="ملء الشاشة">⛶</button>
    </div></div>
  <div class="prstage"><button class="prarr" dir="ltr" data-p="prev" aria-label="السابق" ${(grid ? curPage() === 0 : P.i === 0) ? 'disabled' : ''}>›</button>
    ${grid ? gridHTML() : `<div class="pslide"><div class="ptext ${P.unit !== 'para' ? 'unit' : ''}" style="${textStyle()}">${slideHTML()}</div><canvas class="pink" aria-hidden="true"></canvas><i class="plaser" aria-hidden="true"></i></div>`}
    <button class="prarr" dir="ltr" data-p="next" aria-label="التالي" ${(grid ? curPage() >= pages() - 1 : P.i >= N - 1) ? 'disabled' : ''}>‹</button></div>
  <div class="pbar"><i style="width:${(grid ? (curPage() + 1) / pages() : (P.i + 1) / N) * 100}%"></i></div>
  <div class="pthumbs">${list.map((t, k) => `<button class="prth ${k === P.i ? 'on' : ''}" data-p="go" data-id="${k}" aria-label="${toAr(k + 1)}"><b>${toAr(k + 1)}</b><span>${esc(t.slice(0, 30))}</span></button>`).join('')}</div>`;
  if (!grid) mountInk();
  el.querySelector('.prth.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (P.editing === P.i) { const inp = el.querySelector('.padd'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
}
function go(k) {
  if (!P) return;
  const N = U().length;
  k = Math.max(0, Math.min(N - 1, k));
  if (k === P.i) return;
  speechSynthesis?.cancel?.();
  P.i = k; P.shown = 0; P.editing = null; render();
}
function next() {
  if (P.per > 1) { if (curPage() < pages() - 1) { P.i = (curPage() + 1) * P.per; render(); } return; }
  if (P.reveal && P.shown < wordCount()) { P.shown++; render(); } else go(P.i + 1);
}
function prev() {
  if (P.per > 1) { if (curPage() > 0) { P.i = (curPage() - 1) * P.per; render(); } return; }
  if (P.reveal && P.shown > 0) { P.shown--; render(); } else go(P.i - 1);
}

function mountInk() {
  const cv = document.querySelector('#pres .pink'); if (!cv) return;
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d);
  const x = cv.getContext('2d');
  const strokes = P.ink[P.i] || (P.ink[P.i] = []);
  const drawS = (s) => { x.strokeStyle = P.cMadd; x.lineWidth = 4 * d; x.lineCap = x.lineJoin = 'round'; x.beginPath(); s.forEach(([a, b], k) => (k ? x.lineTo(a * cv.width, b * cv.height) : x.moveTo(a * cv.width, b * cv.height))); x.stroke(); };
  strokes.forEach(drawS);
  let cur = null;
  const pos = (e) => [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  cv.onpointerdown = (e) => { if (P.tool !== 'pen') return; cv.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); };
  cv.onpointermove = (e) => { if (!cur) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (evs.length ? evs : [e]).forEach((v) => cur.push(pos(v))); drawS(cur.slice(-6)); };
  cv.onpointerup = cv.onpointercancel = () => { cur = null; };
}
function speak() {
  const t = U()[P.i]; if (!t || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = P.unit === 'letter' ? 0.7 : 0.85;
  const v = speechSynthesis.getVoices().find((x) => x.lang?.startsWith('ar')); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
document.addEventListener('click', async (e) => {
  if (!P) return;
  const w = e.target.closest('#pres .pw');
  if (w && P.tool === 'mark') { const k = P.i + ':' + w.dataset.w; P.hl[k] = !P.hl[k]; w.classList.toggle('hl'); return; }
  const b = e.target.closest('#pres [data-p]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT' || b.tagName === 'LABEL') return;
  const a = b.dataset.p, id = b.dataset.id;
  if (a === 'close') close();
  else if (a === 'next') next();
  else if (a === 'prev') prev();
  else if (a === 'unit') setUnit(id);
  else if (a === 'per') { P.per = Number(id); P.i = curPage() * P.per; P.shown = 0; P.editing = null; savePref(); render(); }
  else if (a === 'add') { P.extra.push(''); P._units = null; P.per = 1; P.i = U().length - 1; P.editing = P.i; render(); }
  else if (a === 'cell') { P.i = Number(id); P.per = 1; P.shown = 0; savePref(); render(); }
  else if (a === 'madd') { P.madd = !P.madd; savePref(); render(); }
  else if (a === 'go') go(Number(id));
  else if (a === 'fs') { P.fs = Math.max(24, Math.min(320, P.fs + Number(id) * (P.unit === 'letter' ? 3 : 2))); savePref(); render(); }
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
document.addEventListener('input', (e) => {
  if (!P) return;
  const t = e.target;
  if (t.dataset.p === 'ctext') { P.cText = t.value; savePref(); applyColors(); }
  if (t.dataset.p === 'cmadd') { P.cMadd = t.value; savePref(); applyColors(); }
  if (t.dataset.p === 'addinput') { const ei = P.i - P._baseLen; if (ei >= 0 && ei < P.extra.length) P.extra[ei] = t.value; }
});
// تطبيق الألوان فوراً دون إعادة بناء كامل (أنعم للمعلم أثناء الاختيار)
function applyColors() {
  const el = document.getElementById('pres'); if (!el) return;
  el.style.setProperty('--madd', P.cMadd);
  const tx = el.querySelector('.ptext'); if (tx && P.cText) { tx.style.setProperty('--ptxt', P.cText); tx.style.color = P.cText; }
  el.querySelectorAll('.pctx').forEach((c) => { if (P.cText) c.style.color = P.cText; });
}
document.addEventListener('keydown', (e) => {
  if (!P) return;
  // أثناء كتابة كلمة جديدة: Enter يثبّتها، Esc يلغيها
  if (e.target.classList && e.target.classList.contains('padd')) {
    if (e.key === 'Enter') { e.preventDefault(); const ei = P.i - P._baseLen; if (ei >= 0 && !String(P.extra[ei] || '').trim()) { P.extra.splice(ei, 1); P._units = null; P.i = Math.max(0, U().length - 1); } P.editing = null; savePref(); render(); }
    else if (e.key === 'Escape') { e.preventDefault(); const ei = P.i - P._baseLen; if (ei >= 0) { P.extra.splice(ei, 1); P._units = null; } P.editing = null; P.i = Math.max(0, U().length - 1); render(); }
    return;
  }
  if (e.target.closest('input,textarea,select')) return;
  if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); next(); }
  else if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); prev(); }
  else if (e.key === 'Escape' && !document.fullscreenElement) close();
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(U().length - 1);
});
document.addEventListener('pointermove', (e) => {
  if (!P || P.tool !== 'laser') return;
  const s = document.querySelector('#pres .pslide'), l = document.querySelector('#pres .plaser'); if (!s || !l) return;
  const r = s.getBoundingClientRect();
  l.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`;
}, { passive: true });
let sx = null;
document.addEventListener('touchstart', (e) => { if (P && P.tool !== 'pen' && e.target.closest('#pres .pslide')) sx = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (!P || sx === null) return;
  const dx = e.changedTouches[0].clientX - sx; sx = null;
  if (Math.abs(dx) > 50) (dx > 0 ? next : prev)();
}, { passive: true });
addEventListener('resize', () => { if (P && P.layout !== 'grid') mountInk(); });
