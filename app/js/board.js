// السبورة التفاعلية: قلم، تمييز، خط، سهم، مستطيل، دائرة، نص، ممحاة، تحريك، يد (تحريك العرض)،
// ألوان، سُمك، تراجع/إعادة/مسح، ملء الشاشة، تكبير/تصغير، ملاحظات لاصقة، إدراج صور،
// كشف تدريجي (بقعة ضوء/ستارة)، ٧ خلفيات، وتنزيل صورة.
// الأداء: الأشكال المكتملة على طبقة ثابتة (ink)، والشكل الجاري يُرسم على طبقة علوية (top) فقط،
// مع تجميع نقاط القلم في إطار واحد. العرض (تكبير/تحريك) عبر transform على .bstage دون المساس بالإحداثيات.
import { $, toast, modal, closeModal, esc, ico } from './ui.js';
import { openPresentation } from './present.js';
import { openLive } from './live.js';
import { openTeacherCard, pinTeacherCard, mountTeacherPin } from './teacher.js';
import { openRuleBoard } from './rules.js';
import { parseLesson, isLettersLesson } from './tashkeel.js';
import { openCinema } from './cinema.js';

const BGS = { chalk: ['سبورة خضراء', '#1f4d3a'], navy: ['سبورة كحلية', '#0B1F5C'], white: ['سبورة بيضاء', '#ffffff'], arabic: ['سبورة الخط العربي', '#fffdf5'], english: ['سبورة إنجليزي', '#fffdf5'], grid: ['شبكة مربعات', '#ffffff'], lined: ['كراسة مسطّرة', '#fffdf5'] };
const BCOL = { dark: ['#ffffff', '#F6D365', '#ff6b6b', '#7dd3fc', '#86efac'], light: ['#0B1F5C', '#D62828', '#0f7b5f', '#C9971C', '#111111'] };
const NOTE_COLORS = ['#fff7a8', '#bbf7d0', '#bfdbfe', '#fecaca', '#e9d5ff'];
const NASKH = "'Noto Naskh Arabic', 'Amiri', serif";
const SHAPES = new Set(['line', 'arrow', 'rect', 'circle']);
const FREE = new Set(['pen', 'hl', 'eraser']);
const B = { tool: 'pen', color: '#0B1F5C', size: 4, bg: 'white', strokes: [], redo: [], notes: [], texts: [], reveal: null };
const view = { k: 1, x: 0, y: 0 };
const imgCache = new Map();
const LESSONS = { sections: [], items: [] };
// يزوّد السبورة بالدروس المتاحة (مركزية + دروس الجهة) لاختيارها مباشرة
export function setBoardLessons(sections, items) {
  LESSONS.sections = sections || []; LESSONS.items = items || [];
  const btn = document.querySelector('[data-bd="lesson"] .lcount');
  if (btn) btn.textContent = LESSONS.items.length ? ' (' + toArNum(LESSONS.items.length) + ')' : '';
  // استقطاب تلقائي لدرس قادم من زر «الشرح على السبورة» في صفحة الدرس
  let pull = null; try { pull = sessionStorage.getItem('imt_pull'); sessionStorage.removeItem('imt_pull'); } catch { /* لا شيء */ }
  if (pull && lessonById(pull)) setTimeout(() => insertLesson(pull), 120);
}
const toArNum = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const parasOf = (l) => String(l.body || '').split('\n').map((x) => x.trim()).filter(Boolean);
const darkBg = () => B.bg === 'chalk' || B.bg === 'navy';
const uid = () => Math.random().toString(36).slice(2, 10);
let RO = null;

const TOOLS = [
  ['pen', '✎ قلم'], ['hl', '🖊 تمييز'], ['line', '╱ خط'], ['arrow', '↗ سهم'], ['rect', '▭ مستطيل'], ['circle', '◯ دائرة'],
  ['text', 'نص'], ['eraser', 'ممحاة'], ['select', '✥ تحريك'], ['hand', '✋ يد'],
];
let onExit = () => { if (history.length > 1) history.back(); else location.assign('/'); };
export function setBoardExit(fn) { onExit = fn; }
let LIVE = null;
export function setBoardLive(info) { LIVE = info; if ($('#toolsfree')) renderTools(); }
let SESSION = null;
export function setBoardSession(fn) { SESSION = fn; if ($('#toolsfree')) renderTools(); }
// معلومات بطاقة المعلم: { key, name, canEdit }؛ إن لم تُضبط تُستخدم بطاقة عامة على الجهاز
let TEACHER = null;
export function setBoardTeacher(info) { TEACHER = info; if ($('#toolsfree')) renderTools(); if ($('#bwrap')) mountTeacherPin($('#bwrap'), teacherKey()); }
const teacherKey = () => (TEACHER && TEACHER.key) || 'global';
const teacherCanEdit = () => (TEACHER ? TEACHER.canEdit !== false : true);
// ربط زر «اختبر نفسك» في العرض بالاختبارات (يحدّده main.js)
let BTEST = null;
export function setBoardTest(fn) { BTEST = fn; }

// ---------------------------------------------------------------- أدوات حرّة قابلة للسحب (دوائر عمودية، يغيّر المعلم أماكنها)
// أيقونات SVG خطّية نظيفة (بدل الإيموجي) — تأخذ لون النص تلقائياً
const I = (p) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICONS = {
  pen: I('<path d="M16.5 3.5l4 4L8 20l-5 1 1-5z"/><path d="M14 6l4 4"/>'),
  hl: I('<path d="M4 20h5l9-9-5-5-9 9z"/><path d="M13 6l5 5"/><path d="M3 20h6"/>'),
  eraser: I('<path d="M7 18l-4-4 8-8 8 8-4 4z"/><path d="M7 18h12"/>'),
  line: I('<path d="M5 19L19 5"/>'),
  arrow: I('<path d="M5 19L19 5"/><path d="M11 5h8v8"/>'),
  rect: I('<rect x="4" y="6" width="16" height="12" rx="2"/>'),
  circle: I('<circle cx="12" cy="12" r="8"/>'),
  text: I('<path d="M5 6h14"/><path d="M12 6v13"/>'),
  select: I('<path d="M5 3l6 16 2.3-6.4L20 10z"/>'),
  hand: I('<path d="M8 11V6a1.5 1.5 0 013 0v5m0-4a1.5 1.5 0 013 0v4m0-2a1.5 1.5 0 013 0v5a6 6 0 01-6 6 6 6 0 01-5-2.6L8.5 15"/>'),
  exit: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  lesson: I('<path d="M4 5h7a2 2 0 012 2v12a2 2 0 00-2-2H4z"/><path d="M20 5h-7a2 2 0 00-2 2v12a2 2 0 012-2h7z"/>'),
  live: I('<circle cx="12" cy="12" r="2.5"/><path d="M6.5 6.5a8 8 0 000 11M17.5 6.5a8 8 0 010 11"/>'),
  students: I('<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0112 0"/><circle cx="17.5" cy="9" r="2.3"/><path d="M15 20a5 5 0 016-3.5"/>'),
  teacher: I('<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0116 0"/>'),
  rule: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>'),
  note: I('<path d="M5 4h14v10l-5 5H5z"/><path d="M19 14h-5v5"/>'),
  img: I('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'),
  spot: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
  curtain: I('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
  zin: I('<circle cx="11" cy="11" r="6.5"/><path d="M11 8v6M8 11h6M20 20l-4.5-4.5"/>'),
  zout: I('<circle cx="11" cy="11" r="6.5"/><path d="M8 11h6M20 20l-4.5-4.5"/>'),
  undo: I('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12H8"/>'),
  redo: I('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h6"/>'),
  clear: I('<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>'),
  full: I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  dl: I('<path d="M12 4v10M8 11l4 4 4-4M5 19h14"/>'),
};
const TOOL_ICON = { pen: ICONS.pen, hl: ICONS.hl, eraser: ICONS.eraser, line: ICONS.line, arrow: ICONS.arrow, rect: ICONS.rect, circle: ICONS.circle, text: ICONS.text, select: ICONS.select, hand: ICONS.hand };
const TOOL_LBL = { pen: 'قلم', hl: 'تمييز', eraser: 'ممحاة', line: 'خط', arrow: 'سهم', rect: 'مستطيل', circle: 'دائرة', text: 'نص', select: 'تحريك', hand: 'يد' };
const POSKEY = 'imt_toolpos_v1';
const loadPos = () => { try { return JSON.parse(localStorage.getItem(POSKEY) || '{}'); } catch { return {}; } };
const savePos = (p) => { try { localStorage.setItem(POSKEY, JSON.stringify(p)); } catch { /* لا شيء */ } };
export function resetToolPos() { try { localStorage.removeItem(POSKEY); } catch { /* لا شيء */ } renderTools(); }

function toolSet() {
  const left = [];
  const tl = (k) => ({ key: 't_' + k, bd: 'tool', id: k, g: TOOL_ICON[k], l: TOOL_LBL[k], on: B.tool === k });
  left.push({ key: 'exit', bd: 'exit', g: ICONS.exit, l: 'خروج', cls: 'danger' });
  left.push({ key: 'lesson', bd: 'lesson', g: ICONS.lesson, l: 'الدرس' + (LESSONS.items.length ? ' (' + toArNum(LESSONS.items.length) + ')' : ''), cls: 'gold' });
  if (LIVE) left.push({ key: 'live', bd: 'live', g: ICONS.live, l: 'بث مباشر', cls: 'gold' });
  if (SESSION) left.push({ key: 'students', bd: 'students', g: ICONS.students, l: 'الطلاب', cls: 'gold' });
  left.push({ key: 'teacher', bd: 'teacher', g: ICONS.teacher, l: 'بطاقة المعلم', cls: 'gold' });
  left.push({ key: 'rule', bd: 'rule', g: ICONS.rule, l: 'لوحة القاعدة', cls: 'gold' });
  ['pen', 'hl', 'eraser', 'line', 'arrow', 'rect', 'circle', 'text', 'select', 'hand'].forEach((k) => left.push(tl(k)));
  left.push({ key: 'note', bd: 'note', g: ICONS.note, l: 'ملاحظة' });
  left.push({ key: 'img', bd: 'img', g: ICONS.img, l: 'صورة' });
  left.push({ key: 'spot', bd: 'spot', g: ICONS.spot, l: 'إضاءة', on: B.reveal === 'spot' });
  left.push({ key: 'curtain', bd: 'curtain', g: ICONS.curtain, l: 'ستارة', on: B.reveal === 'curtain' });
  left.push({ key: 'zin', bd: 'zoom', id: '1', g: ICONS.zin, l: 'تكبير' });
  left.push({ key: 'zlbl', bd: 'zoom', id: '0', g: '<span class="zlbl">' + Math.round(view.k * 100) + '٪</span>', l: 'الحجم' });
  left.push({ key: 'zout', bd: 'zoom', id: '-1', g: ICONS.zout, l: 'تصغير' });
  left.push({ key: 'undo', bd: 'undo', g: ICONS.undo, l: 'تراجع' });
  left.push({ key: 'redo', bd: 'redo', g: ICONS.redo, l: 'إعادة' });
  left.push({ key: 'clear', bd: 'clear', g: ICONS.clear, l: 'مسح' });
  left.push({ key: 'full', bd: 'full', g: ICONS.full, l: 'ملء' });
  left.push({ key: 'dl', bd: 'dl', g: ICONS.dl, l: 'تنزيل' });
  const right = [];
  right.push({ key: 'penset', kind: 'penset' }); // أيقونة واحدة تجمع ألوان الخط وسُمكه
  Object.entries(BGS).forEach(([k, v]) => right.push({ key: 'bg_' + k, kind: 'bg', id: k, v, on: B.bg === k }));
  return { left, right };
}
function itemInner(it) {
  if (it.kind === 'color') return `<button class="sw ${it.on ? 'on' : ''}" data-bd="color" data-id="${it.c}" style="background:${it.c}" aria-label="لون"></button>`;
  if (it.kind === 'bg') return `<button class="bty ${it.on ? 'on' : ''}" data-bd="bg" data-id="${it.id}" title="${it.v[0]}"><i class="bsw bsw-${it.id}"></i><span class="cn">${it.v[0].replace('سبورة ', '').replace('كراسة ', '')}</span></button>`;
  if (it.kind === 'size') return `<div class="sizef"><span class="fgrip" title="اسحب">⠿ سُمك</span><input id="bsz" type="range" min="1" max="14" value="${B.size}" class="vsz" aria-label="السُمك"></div>`;
  if (it.kind === 'penset') return `<button class="cbtn penset" data-bd="penset" title="لون الخط وسُمكه" aria-label="لون الخط وسُمكه"><span class="cg"><i class="psc" style="background:${B.color}"></i></span><span class="cn">لون وسُمك</span></button>`;
  return `<button class="cbtn ${it.on ? 'on' : ''} ${it.cls || ''}" data-bd="${it.bd}"${it.id != null ? ` data-id="${it.id}"` : ''} title="${esc(it.l)}" aria-label="${esc(it.l)}" aria-pressed="${!!it.on}"><span class="cg">${it.g}</span><span class="cn">${esc(it.l)}</span></button>`;
}
function renderTools() {
  const host = $('#toolsfree'); if (!host) return;
  const { left, right } = toolSet(), saved = loadPos();
  // الترتيب الافتراضي على شكل L على اليمين: ذراع رأسي على الحافة اليمنى، وقاعدة أفقية بالأسفل
  const items = left.concat(right);
  const V = 9, PER = 13;
  host.innerHTML = items.map((it, idx) => {
    let x, y; const p = saved[it.key];
    if (p) { x = p.x; y = p.y; }
    else if (idx < V) { x = 94; y = 4 + idx * 9.4; }
    else { const j = idx - V, row = Math.floor(j / PER), col = j % PER; x = 88 - col * 6.4; y = 90 - row * 9; }
    return `<div class="ftool${it.kind === 'size' ? ' fsize' : ''}" data-tk="${it.key}" style="left:${x}%;top:${y}%">${itemInner(it)}</div>`;
  }).join('');
  scheduleReveal();
}
export function boardHTML() {
  return `<div id="bwrap" class="boardwrap imm freetools">
  <div class="board bg-${B.bg}" id="bboard"><div class="bstage" id="bstage"><canvas id="bgcv" aria-hidden="true"></canvas><canvas id="bcv" aria-hidden="true"></canvas><canvas id="bov" aria-label="مساحة الرسم"></canvas><div class="bnotes" id="bnotes" aria-hidden="true"></div><div class="btexts" id="btexts"></div></div><div class="breveal" id="breveal" aria-hidden="true"></div><span class="bmark">منصة الامتياز — أ. أبوالفتوح خفاجة</span></div>
  <div class="tools-free" id="toolsfree"></div>
  <button class="freset" data-bd="resetpos" title="إعادة ترتيب الأدوات لوضعها الأصلي">⟲ ترتيب</button>
  <div class="ehint" id="ehint">قرّب المؤشر من حافة السبورة (اليمين أو الأسفل) لتظهر الأدوات — واسحب أيّها لتغيّر مكانه</div></div>`;
}
function applyView() {
  const st = $('#bstage'); if (st) st.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.k})`;
  document.querySelectorAll('.zlbl').forEach((z) => (z.textContent = Math.round(view.k * 100) + '٪'));
}
function upd() {
  if (!$('#bwrap')) return;
  renderTools();
  $('#bboard').className = 'board bg-' + B.bg + (B.tool === 'hand' ? ' pan' : '');
  paintBg(); applyView();
}

// ---------------------------------------------------------------- الرسم
function strokeStyle(ctx, s, W) {
  ctx.globalCompositeOperation = s.t === 'eraser' ? 'destination-out' : 'source-over';
  ctx.globalAlpha = s.t === 'hl' ? 0.32 : 1;
  ctx.strokeStyle = ctx.fillStyle = s.c;
  ctx.lineWidth = s.w * W / 1000 * (s.t === 'eraser' ? 4 : s.t === 'hl' ? 5 : 1);
  ctx.lineCap = ctx.lineJoin = 'round';
}
function drawShape(ctx, s, W, H) {
  const p = s.p, a = p[0], b = p[p.length - 1];
  const x0 = a[0] * W, y0 = a[1] * H, x1 = b[0] * W, y1 = b[1] * H;
  ctx.beginPath();
  if (s.t === 'rect') ctx.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
  else if (s.t === 'circle') ctx.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, 0, 0, 7);
  else { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }
  ctx.stroke();
  if (s.t === 'arrow') {
    const ang = Math.atan2(y1 - y0, x1 - x0), h = Math.max(10, s.w * W / 1000 * 4);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - h * Math.cos(ang - 0.45), y1 - h * Math.sin(ang - 0.45));
    ctx.moveTo(x1, y1); ctx.lineTo(x1 - h * Math.cos(ang + 0.45), y1 - h * Math.sin(ang + 0.45));
    ctx.stroke();
  }
}
function drawFree(ctx, s, W, H) {
  const p = s.p; ctx.beginPath(); ctx.moveTo(p[0][0] * W, p[0][1] * H);
  if (p.length === 1) ctx.lineTo(p[0][0] * W + 0.1, p[0][1] * H);
  for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k]; ctx.quadraticCurveTo(a[0] * W, a[1] * H, (a[0] + b[0]) / 2 * W, (a[1] + b[1]) / 2 * H); }
  if (p.length > 1) ctx.lineTo(p[p.length - 1][0] * W, p[p.length - 1][1] * H);
  ctx.stroke();
}
function drawOne(ctx, s, W, H, onImg) {
  ctx.save();
  if (s.t === 'text') {
    ctx.fillStyle = s.c; ctx.font = `700 ${s.fs * W}px ${NASKH}`;
    ctx.direction = s.rtl !== false ? 'rtl' : 'ltr'; ctx.textAlign = s.rtl !== false ? 'right' : 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(s.text, s.p[0][0] * W, s.p[0][1] * H);
  } else if (s.t === 'image') {
    const img = imgCache.get(s.id);
    if (img && img.complete && img.naturalWidth) ctx.drawImage(img, s.x * W, s.y * H, s.w * W, s.h * H);
    else if (img && onImg) img.addEventListener('load', onImg, { once: true });
  } else {
    strokeStyle(ctx, s, W);
    if (SHAPES.has(s.t)) drawShape(ctx, s, W, H); else drawFree(ctx, s, W, H);
  }
  ctx.restore();
}
function drawStrokes(ctx, W, H, st, onImg) {
  let from = 0; st.forEach((s, i) => { if (s.t === 'clear') from = i + 1; });
  for (const s of st.slice(from)) drawOne(ctx, s, W, H, onImg);
}
function redraw() { const cv = $('#bcv'); if (!cv) return; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawStrokes(c, cv.width, cv.height, B.strokes, redraw); }

function drawBg(x, W, H, bg) {
  const u = W / 1600; x.save(); x.fillStyle = BGS[bg][1]; x.fillRect(0, 0, W, H);
  const hl = (y, c, w, dash) => { x.strokeStyle = c; x.lineWidth = w * u; x.setLineDash(dash ? [16 * u, 12 * u] : []); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); };
  const vl = (X, c, w) => { x.strokeStyle = c; x.lineWidth = w * u; x.setLineDash([]); x.beginPath(); x.moveTo(X, 0); x.lineTo(X, H); x.stroke(); };
  if (bg === 'chalk' || bg === 'navy') { const g = x.createRadialGradient(W / 2, H * 0.45, W * 0.06, W / 2, H / 2, W * 0.7); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  else if (bg === 'lined') { for (let y = H / 15; y < H - 1; y += H / 15) hl(y, '#9ec5e8', 2); vl(W - 90 * u, '#f3a5a5', 2.5); }
  else if (bg === 'grid') { const c = W / 32; for (let i = 1; i * c < W; i++) vl(i * c, i % 4 ? '#dbe7f3' : '#9ec5e8', i % 4 ? 1.2 : 2); for (let i = 1; i * c < H; i++) hl(i * c, i % 4 ? '#dbe7f3' : '#9ec5e8', i % 4 ? 1.2 : 2); }
  else if (bg === 'english' || bg === 'arabic') {
    const ar = bg === 'arabic', rows = 4, rh = H / rows, g = rh * 0.2, m = 175 * u;
    const lab = ar ? ['الخط العلوي', 'الخط الوهمي', 'خط الأساس', 'الخط السفلي'] : ['Top line', 'Midline', 'Baseline', 'Bottom line'], col = ['#3b82f6', '#94a3b8', '#dc2626', '#3b82f6'], wd = [2, 2, 4, 2];
    vl(ar ? W - m : m, '#f3a5a5', 2.5); x.font = `700 ${15 * u}px Cairo, sans-serif`; x.textBaseline = 'middle'; x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left';
    for (let r = 0; r < rows; r++) { const y0 = r * rh + rh * 0.18; for (let k = 0; k < 4; k++) { const y = y0 + k * g; hl(y, col[k], wd[k], k === 1); x.fillStyle = col[k]; x.globalAlpha = r ? 0.55 : 1; x.fillText(lab[k], ar ? W - 12 * u : 12 * u, y - 11 * u); x.globalAlpha = 1; } }
  }
  x.restore();
}
function paintBg() { const bc = $('#bgcv'), cv = $('#bcv'); if (!bc || !cv) return; bc.width = cv.width; bc.height = cv.height; drawBg(bc.getContext('2d'), bc.width, bc.height, B.bg); }

// ---------------------------------------------------------------- النص
function textAt(p) {
  const bb = $('#bstage'); bb.querySelector('.tin')?.remove();
  const inp = document.createElement('input'); inp.className = 'tin'; inp.placeholder = 'اكتب ثم Enter';
  inp.style.right = ((1 - p[0]) * 100) + '%'; inp.style.top = 'calc(' + (p[1] * 100) + '% - 20px)';
  bb.appendChild(inp); inp.focus();
  let done = false;
  const commit = () => {
    if (done) return; done = true;
    const t = inp.value.trim(); inp.remove();
    if (t) { B.strokes.push({ id: uid(), t: 'text', rtl: /[؀-ۿ]/.test(t) || !/[A-Za-z]/.test(t), c: B.color, fs: (B.size * 3 + 26) / 1000, text: t, p: [p] }); B.redo = []; }
    redraw();
  };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } if (e.key === 'Escape') { done = true; inp.remove(); } });
  inp.addEventListener('blur', commit);
}
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// ---------------------------------------------------------------- الملاحظات اللاصقة
function renderNotes() {
  const host = $('#bnotes'); if (!host) return;
  host.innerHTML = B.notes.map((n) => `<div class="bnote" data-note="${n.id}" style="right:${n.x * 100}%;top:${n.y * 100}%;background:${n.c}"><button class="bnx" data-noterm="${n.id}" aria-label="حذف">×</button><div class="bnt" contenteditable="true" spellcheck="false">${escHtml(n.text)}</div></div>`).join('');
}
function escHtml(s) { return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
function addNote() {
  const n = { id: uid(), x: 0.12 + Math.random() * 0.2, y: 0.12 + Math.random() * 0.2, text: '', c: NOTE_COLORS[B.notes.length % NOTE_COLORS.length] };
  B.notes.push(n); renderNotes();
  setTimeout(() => { const el = document.querySelector(`[data-note="${n.id}"] .bnt`); el?.focus(); }, 0);
}

// ---------------------------------------------------------------- نص السبورة التعليمي (خط نسخ، تشكيل كامل، ثلاثة ألوان بوظائف)
// أزرق = الشرح الأساسي، أحمر = المفاتيح/القواعد/الحرف المستهدف/التنبيه، أخضر = الأمثلة/الخلاصة/الإجابة.
const BT_COL = { 'bt-h': '#0B1F5C', 'bt-main': '#15489E', 'bt-key': '#C0392B', 'bt-ex': '#1B8A4B' };
const BT_AR = (s) => String(s).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
// ملاحظة: \b لا يعمل مع الحروف العربية، فنستخدم نظرة أمامية لحرف غير عربي
const BT_GREEN = /^(مثال|أمثلة|الأمثلة|الأمثله|خلاصة|الخلاصة|إجابة|الإجابة|الجواب|الحل|الناتج|النتيجة)(?![ء-ي])/;
const BT_RED = /^(قاعدة|القاعدة|ملاحظة|ملحوظة|تنبيه|انتبه|تذكّر|تذكر|مهمّ|مهم|احذر|تحذير)(?![ء-ي])/;
const btStrip = (s) => s.replace(/[*_]/g, '').replace(/\[([^\]]*)\]/g, '$1');
function btInline(s) {
  s = escHtml(s);
  s = s.replace(/«([^»]+)»/g, '<span class="bk">«$1»</span>'); // مفاتيح/مستهدف بين قوسين عربيين
  s = s.replace(/\*([^*]+)\*/g, '<span class="bk">$1</span>'); // *أحمر*
  s = s.replace(/\[([^\]]+)\]/g, '<span class="bk">$1</span>'); // [حرف مستهدف]
  s = s.replace(/_([^_]+)_/g, '<span class="bg">$1</span>'); // _أخضر_
  return s;
}
function btParse(raw) {
  const out = [];
  for (const line of String(raw || '').split(/\r?\n/)) {
    const t = line.trim();
    if (!t) { out.push({ k: 'sp' }); continue; }
    if (/^[-–—=_*]{3,}$/.test(t)) { out.push({ k: 'hr' }); continue; }
    let head = false, body = t;
    if (body.startsWith('#')) { head = true; body = body.replace(/^#+\s*/, ''); }
    else if (/[:：]\s*$/.test(body) && body.replace(/[:：]\s*$/, '').split(/\s+/).length <= 6) head = true;
    let num = '';
    const m = body.match(/^\s*([0-9٠-٩]{1,2})\s*[.)\-]\s+(.*)$/);
    if (m) { num = BT_AR(m[1]); body = m[2]; }
    const cls = head ? 'bt-h' : BT_GREEN.test(body) ? 'bt-ex' : BT_RED.test(body) ? 'bt-key' : 'bt-main';
    out.push({ k: 'l', cls, num, body });
  }
  return out.length ? out : [{ k: 'l', cls: 'bt-main', num: '', body: '' }];
}
function fmtBoardText(raw) {
  return btParse(raw).map((n) => {
    if (n.k === 'sp') return '<div class="bt-sp"></div>';
    if (n.k === 'hr') return '<hr class="bt-hr">';
    const num = n.num ? `<span class="bt-num">${escHtml(n.num)}</span>` : '';
    return `<div class="bt-l ${n.cls}">${num}<span class="bt-tx">${btInline(n.body) || '…'}</span></div>`;
  }).join('');
}
function renderTexts() {
  const host = $('#btexts'); if (!host) return;
  host.innerHTML = B.texts.map((tx) => `<div class="btext" data-txt="${tx.id}" style="right:${tx.x * 100}%;top:${tx.y * 100}%;width:${tx.w || 36}%">
    <div class="bt-tools"><button class="bt-ed" data-txted="${tx.id}" title="تعديل النص">✎</button><button class="bt-rm" data-txtrm="${tx.id}" title="حذف">×</button></div>
    <div class="bt-body">${fmtBoardText(tx.raw)}</div></div>`).join('');
}
function editText(tx) {
  const bb = $('#bstage'); if (!bb) return; bb.querySelector('.bt-editor')?.remove();
  const ed = document.createElement('div'); ed.className = 'bt-editor';
  ed.style.right = (tx.x * 100) + '%'; ed.style.top = (tx.y * 100) + '%';
  ed.innerHTML = `<textarea class="bt-ta" spellcheck="false" placeholder="اكتب نص السبورة بالتشكيل الكامل…"></textarea>
    <div class="bt-hint">أزرق = الشرح · «كلمة» أو *كلمة* = أحمر (مفتاح/حرف مستهدف) · ابدأ السطر بـ «مثال» أو «خلاصة» = أخضر · سطر ينتهي بـ «:» = عنوان · ١. ٢. للترقيم · Ctrl+Enter للحفظ</div>
    <div class="bt-eb"><button class="bt-ok" data-txtok="${tx.id}">تمّ ✓</button><button class="bt-cancel" data-txtcancel="${tx.id}">إلغاء</button></div>`;
  bb.appendChild(ed);
  const ta = ed.querySelector('.bt-ta'); ta.value = tx.raw || ''; ta.focus();
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); commitText(tx, ta.value); } else if (e.key === 'Escape') { e.preventDefault(); cancelText(tx); } });
}
function commitText(tx, val) {
  $('#bstage')?.querySelector('.bt-editor')?.remove();
  tx.raw = (val || '').replace(/\s+$/, '');
  if (!tx.raw.trim()) B.texts = B.texts.filter((x) => x !== tx);
  renderTexts();
}
function cancelText(tx) {
  $('#bstage')?.querySelector('.bt-editor')?.remove();
  if (!tx.raw || !tx.raw.trim()) B.texts = B.texts.filter((x) => x !== tx);
  renderTexts();
}
function placeText(p) {
  const tx = { id: uid(), x: Math.min(0.9, Math.max(0.02, 1 - p[0])), y: Math.min(0.85, Math.max(0.02, p[1])), w: 38, raw: '' };
  B.texts.push(tx); renderTexts(); editText(tx);
}
// رسم كتل النص في صورة التحميل (نفس الألوان والخط)
function btWrap(x, text, maxw) {
  const words = String(text).split(/\s+/); const lines = []; let line = '';
  for (const w of words) { const test = line ? line + ' ' + w : w; if (x.measureText(test).width > maxw && line) { lines.push(line); line = w; } else line = test; }
  if (line) lines.push(line); return lines.length ? lines : [''];
}
function btDraw(x, tx, out, u) {
  const fs = 30 * u, pad = 20 * u, lh = fs * 1.62, w = (tx.w || 36) / 100 * out.width;
  const nodes = btParse(tx.raw), rows = []; let total = pad;
  for (const n of nodes) {
    if (n.k === 'sp') { rows.push({ sp: 1 }); total += lh * 0.5; continue; }
    if (n.k === 'hr') { rows.push({ hr: 1 }); total += lh * 0.7; continue; }
    const head = n.cls === 'bt-h'; x.font = `${head ? 800 : 600} ${fs}px ${NASKH}`;
    const indent = n.num ? fs * 1.8 : 0, wl = btWrap(x, btStrip(n.body), w - pad * 2 - indent);
    rows.push({ wl, color: BT_COL[n.cls], head, num: n.num, indent }); total += wl.length * lh + (head ? lh * 0.3 : 0);
  }
  total += pad;
  const px = (1 - tx.x) * out.width - w, py = tx.y * out.height;
  x.save();
  x.fillStyle = '#fffdf5'; x.shadowColor = 'rgba(0,0,0,.22)'; x.shadowBlur = 14 * u; x.shadowOffsetY = 5 * u;
  x.fillRect(px, py, w, total); x.shadowColor = 'transparent';
  x.strokeStyle = 'rgba(11,31,92,.2)'; x.lineWidth = 2 * u; x.strokeRect(px, py, w, total);
  x.fillStyle = '#0B1F5C'; x.fillRect(px + w - 6 * u, py, 6 * u, total); // شريط كحلي على اليمين
  x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'top';
  let y = py + pad; const rx = px + w - pad;
  for (const r of rows) {
    if (r.sp) { y += lh * 0.5; continue; }
    if (r.hr) { x.strokeStyle = 'rgba(11,31,92,.25)'; x.setLineDash([8 * u, 6 * u]); x.beginPath(); x.moveTo(px + pad, y + lh * 0.3); x.lineTo(px + w - pad, y + lh * 0.3); x.stroke(); x.setLineDash([]); y += lh * 0.7; continue; }
    x.font = `${r.head ? 800 : 600} ${fs}px ${NASKH}`; x.fillStyle = r.color;
    if (r.num) { x.save(); x.fillStyle = '#C0392B'; x.font = `800 ${fs}px ${NASKH}`; x.fillText(r.num + '.', rx, y); x.restore(); }
    for (const l of r.wl) { x.fillText(l, rx - r.indent, y); y += lh; }
    if (r.head) { x.strokeStyle = r.color; x.globalAlpha = 0.6; x.beginPath(); x.moveTo(px + pad, y + 2 * u); x.lineTo(px + w - pad, y + 2 * u); x.stroke(); x.globalAlpha = 1; y += lh * 0.3; }
  }
  x.restore();
}

// ---------------------------------------------------------------- الكشف التدريجي (إضاءة / ستارة)
function renderReveal() {
  const r = $('#breveal'); if (!r) return;
  if (!B.reveal) { r.className = 'breveal'; r.innerHTML = ''; r.style.removeProperty('--ry'); return; }
  if (B.reveal === 'spot') { r.className = 'breveal spot'; r.innerHTML = ''; }
  else { r.className = 'breveal curtain'; r.style.setProperty('--ry', (r.dataset.ry || 8) + '%'); r.innerHTML = '<div class="curtgrip" id="curtgrip">⇕ اسحب لكشف الدرس</div>'; }
}

// ---------------------------------------------------------------- التركيب والتفاعل
export function mountBoard() {
  const cv = $('#bcv'), ov = $('#bov'); if (!cv || !ov) return;
  if (RO) RO.disconnect();
  view.k = 1; view.x = 0; view.y = 0;
  const ink = cv.getContext('2d', { desynchronized: true }) || cv.getContext('2d');
  const top = ov.getContext('2d', { desynchronized: true }) || ov.getContext('2d');
  const fit = () => {
    const r = $('#bboard').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    for (const c of [cv, ov]) { c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; }
    paintBg(); redraw();
  };
  RO = new ResizeObserver(fit); RO.observe($('#bboard')); fit();
  renderTools(); renderNotes(); renderTexts(); renderReveal(); applyView();
  setupTools();
  setupReveal();
  mountTeacherPin($('#bwrap'), teacherKey());

  let cur = null, drawn = 0, raf = 0, panning = null, movingImg = null;
  const pos = (e) => { const r = ov.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  const hitImage = (p) => { for (let i = B.strokes.length - 1; i >= 0; i--) { const s = B.strokes[i]; if (s.t === 'image' && p[0] >= s.x && p[0] <= s.x + s.w && p[1] >= s.y && p[1] <= s.y + s.h) return s; } return null; };

  const flush = () => {
    raf = 0; if (!cur) return;
    const W = cv.width, H = cv.height, p = cur.p;
    if (SHAPES.has(cur.t)) { top.clearRect(0, 0, W, H); drawOne(top, cur, W, H); return; }
    strokeStyle(ink, cur, W); ink.beginPath();
    if (drawn === 0) { ink.moveTo(p[0][0] * W, p[0][1] * H); ink.lineTo(p[0][0] * W + 0.1, p[0][1] * H); drawn = 1; }
    for (let k = Math.max(drawn, 1); k < p.length; k++) { const a = k === 1 ? p[0] : mid(p[k - 2], p[k - 1]), b = mid(p[k - 1], p[k]); ink.moveTo(a[0] * W, a[1] * H); ink.quadraticCurveTo(p[k - 1][0] * W, p[k - 1][1] * H, b[0] * W, b[1] * H); }
    ink.stroke(); ink.globalAlpha = 1; drawn = p.length;
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(flush); };

  ov.addEventListener('pointerdown', (e) => {
    const p = pos(e);
    if (B.tool === 'hand') { panning = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; ov.setPointerCapture(e.pointerId); return; }
    if (B.tool === 'select') { const im = hitImage(p); if (im) { movingImg = { s: im, dx: p[0] - im.x, dy: p[1] - im.y }; ov.setPointerCapture(e.pointerId); } return; }
    if (B.tool === 'text') { e.preventDefault(); placeText(p); return; }
    ov.setPointerCapture(e.pointerId);
    cur = { id: uid(), t: B.tool, c: B.color, w: B.size, p: SHAPES.has(B.tool) ? [p, p] : [p] };
    drawn = 0; B.strokes.push(cur); B.redo = []; schedule();
  });
  ov.addEventListener('pointermove', (e) => {
    if (panning) { view.x = panning.vx + (e.clientX - panning.x); view.y = panning.vy + (e.clientY - panning.y); applyView(); return; }
    if (movingImg) { const p = pos(e); movingImg.s.x = Math.min(1 - movingImg.s.w, Math.max(0, p[0] - movingImg.dx)); movingImg.s.y = Math.min(1 - movingImg.s.h, Math.max(0, p[1] - movingImg.dy)); redraw(); return; }
    if (!cur) return;
    if (SHAPES.has(cur.t)) { cur.p[1] = pos(e); schedule(); return; }
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) { const p = pos(ev), l = cur.p[cur.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 0.0015) cur.p.push(p); }
    schedule();
  });
  const end = () => {
    panning = null; movingImg = null;
    if (!cur) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    flush();
    const W = cv.width, H = cv.height, p = cur.p;
    if (SHAPES.has(cur.t)) { top.clearRect(0, 0, W, H); if (cur.p[0][0] !== cur.p[1][0] || cur.p[0][1] !== cur.p[1][1]) drawOne(ink, cur, W, H); else B.strokes.pop(); }
    else if (p.length > 1) { strokeStyle(ink, cur, W); ink.beginPath(); const a = mid(p[p.length - 2], p[p.length - 1]); ink.moveTo(a[0] * W, a[1] * H); ink.lineTo(p[p.length - 1][0] * W, p[p.length - 1][1] * H); ink.stroke(); ink.globalAlpha = 1; }
    cur = null;
  };
  ov.addEventListener('pointerup', end); ov.addEventListener('pointercancel', end);

  // بقعة الضوء تتبع المؤشر
  $('#bboard').addEventListener('pointermove', (e) => {
    if (B.reveal !== 'spot') return;
    const r = $('#bboard').getBoundingClientRect(), rv = $('#breveal');
    rv.style.setProperty('--sx', (e.clientX - r.left) + 'px'); rv.style.setProperty('--sy', (e.clientY - r.top) + 'px');
  });
}

// ---------------------------------------------------------------- لوحة «لون وسُمك»: ألوان الخط + السُمك في أيقونة واحدة
let penPop = null;
function renderPenPop() {
  if (!penPop) return;
  const cols = darkBg() ? BCOL.dark : BCOL.light;
  penPop.innerHTML = `<div class="pp-cols">${cols.map((c) => `<button class="sw ${B.color === c ? 'on' : ''}" data-bd="color" data-id="${c}" style="background:${c}" aria-label="لون"></button>`).join('')}</div>
    <div class="pp-size"><span class="pp-lbl">سُمك الخط</span><input id="bsz" type="range" min="1" max="14" value="${B.size}" class="vsz" aria-label="السُمك"><i class="pp-dot" style="width:${B.size + 4}px;height:${B.size + 4}px;background:${B.color}"></i></div>`;
}
function positionPenPop(anchor) {
  if (!penPop) return;
  const wrap = $('#bwrap'); if (!wrap) return;
  const wr = wrap.getBoundingClientRect(), W = 236, H = 92;
  let left = wr.width - W - 16, top = wr.height - H - 16;
  if (anchor) {
    const a = anchor.getBoundingClientRect();
    left = (a.left - wr.left) + a.width / 2 - W / 2;
    top = (a.top - wr.top) - H - 12; // فوق الأيقونة
  }
  penPop.style.left = Math.max(8, Math.min(wr.width - W - 8, left)) + 'px';
  penPop.style.top = Math.max(8, Math.min(wr.height - H - 8, top)) + 'px';
}
function togglePenPop(anchor) {
  if (penPop) { penPop.remove(); penPop = null; return; }
  const wrap = $('#bwrap'); if (!wrap) return;
  penPop = document.createElement('div'); penPop.className = 'penpop';
  renderPenPop(); wrap.appendChild(penPop); positionPenPop(anchor);
}
export function closePenPop() { if (penPop) { penPop.remove(); penPop = null; } }
// ---------------------------------------------------------------- الظهور السينمائي: الأدوات مدسوسة في حواف السبورة، تطلع «من العدم» قرب المؤشر فقط
let revRAF = 0, mX = -99999, mY = -99999;
function scheduleReveal() { if (revRAF) return; revRAF = requestAnimationFrame(() => { revRAF = 0; paintReveal(); }); }
function paintReveal() {
  const host = $('#toolsfree'), wrap = $('#bwrap'); if (!host || !wrap) return;
  const r = host.getBoundingClientRect();
  const peek = wrap.classList.contains('allpeek');
  const Rn = 72, Rf = 250; // نصف قطر الظهور الكامل والظهور الجزئي (بكسل)
  host.querySelectorAll('.ftool').forEach((ft) => {
    if (ft.classList.contains('dragging')) return;
    const x = parseFloat(ft.style.left) || 0, y = parseFloat(ft.style.top) || 0;
    let t;
    if (peek) t = 1;
    else {
      const cx = r.width * x / 100 + 26, cy = r.height * y / 100 + 26;
      const dist = Math.hypot(mX - cx, mY - cy);
      t = Math.max(0, Math.min(1, (Rf - dist) / (Rf - Rn)));
      t = t * t * (3 - 2 * t); // تنعيم (smoothstep) ليبدو الظهور سينمائياً
    }
    // اتجاه الاختباء: نحو أقرب حافة (اليمين أو الأسفل)
    const toRight = (100 - x) <= (100 - y);
    ft.style.setProperty('--t', t.toFixed(3));
    ft.style.setProperty('--rx', (toRight ? 175 : 0) + 'px');
    ft.style.setProperty('--ry', (toRight ? 0 : 175) + 'px');
    ft.style.pointerEvents = t > 0.45 ? 'auto' : 'none';
  });
}
function setupReveal() {
  const wrap = $('#bwrap'), host = $('#toolsfree'); if (!wrap || !host) return;
  wrap.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); mX = e.clientX - r.left; mY = e.clientY - r.top; scheduleReveal(); });
  wrap.addEventListener('pointerleave', () => { mX = -99999; mY = -99999; scheduleReveal(); });
  // مقدّمة: تظهر كل الأدوات لحظةً ثم تختبئ في الحواف
  wrap.classList.add('allpeek'); scheduleReveal();
  setTimeout(() => { wrap.classList.remove('allpeek'); scheduleReveal(); }, 2400);
}
// سحب الأدوات لإعادة ترتيبها، مع تمييز السحب عن النقر
function setupTools() {
  const host = $('#toolsfree'), wrap = $('#bwrap'); if (!host || !wrap) return;
  document.documentElement.classList.add('boarding');
  let d = null;
  host.addEventListener('pointerdown', (e) => {
    const ft = e.target.closest('.ftool'); if (!ft || e.target.closest('input')) return;
    ft._moved = false;
    const r = wrap.getBoundingClientRect();
    d = { ft, key: ft.dataset.tk, pid: e.pointerId, sx: e.clientX, sy: e.clientY, rl: r.left, rt: r.top, rw: r.width, rh: r.height };
    // ملاحظة: لا نلتقط المؤشر هنا — الالتقاط عند بدء السحب فقط، وإلا تحوّلت النقرة إلى الغلاف ولم تُنفَّذ المهمة
  });
  host.addEventListener('pointermove', (e) => {
    if (!d) return;
    if (!d.ft._moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    if (!d.ft._moved) { d.ft._moved = true; d.ft.classList.add('dragging'); try { d.ft.setPointerCapture(d.pid); } catch { /* لا شيء */ } }
    const x = Math.max(0, Math.min(95, ((e.clientX - d.rl) / d.rw) * 100));
    const y = Math.max(0, Math.min(93, ((e.clientY - d.rt) / d.rh) * 100));
    d.ft.style.left = x + '%'; d.ft.style.top = y + '%';
  });
  const end = () => {
    if (!d) return;
    if (d.ft._moved) { const p = loadPos(); p[d.key] = { x: parseFloat(d.ft.style.left), y: parseFloat(d.ft.style.top) }; savePos(p); d.ft.classList.remove('dragging'); }
    d = null; scheduleReveal();
  };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
  // إلغاء النقر إذا كان سحباً
  host.addEventListener('click', (e) => { const ft = e.target.closest('.ftool'); if (ft && ft._moved) { e.stopImmediatePropagation(); e.preventDefault(); ft._moved = false; } }, true);
  // لمحة ترحيبية قصيرة
  wrap.classList.add('peek');
  setTimeout(() => wrap.classList.remove('peek'), 2600);
}
function exitBoard() {
  closePenPop();
  document.documentElement.classList.remove('boarding');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => null);
  onExit();
}
async function boardPng() {
  const cv = $('#bcv'), out = document.createElement('canvas');
  out.width = cv.width; out.height = cv.height;
  const x = out.getContext('2d'); drawBg(x, out.width, out.height, B.bg); x.drawImage(cv, 0, 0);
  // الملاحظات اللاصقة في الصورة
  const u = out.width / 1600;
  for (const n of B.notes) {
    const w = 210 * u, h = 150 * u, px = (1 - n.x) * out.width - w, py = n.y * out.height;
    x.save(); x.fillStyle = n.c; x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 10 * u; x.shadowOffsetY = 4 * u;
    x.fillRect(px, py, w, h); x.shadowColor = 'transparent';
    x.fillStyle = '#1a1a1a'; x.font = `600 ${20 * u}px ${NASKH}`; x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'top';
    wrapText(x, n.text || '', px + w - 12 * u, py + 12 * u, w - 24 * u, 28 * u); x.restore();
  }
  for (const tx of B.texts) btDraw(x, tx, out, u); // كتل النص التعليمي
  return new Promise((ok) => out.toBlob(ok, 'image/png'));
}
function wrapText(x, text, rx, ry, maxw, lh) {
  let line = '', y = ry;
  for (const word of text.split(/\s+/)) { const test = line ? line + ' ' + word : word; if (x.measureText(test).width > maxw && line) { x.fillText(line, rx, y); line = word; y += lh; } else line = test; }
  if (line) x.fillText(line, rx, y);
}

function zoom(dir) {
  if (dir === 0) { view.k = 1; view.x = 0; view.y = 0; }
  else view.k = Math.min(4, Math.max(1, +(view.k + dir * 0.25).toFixed(2)));
  if (view.k === 1) { view.x = 0; view.y = 0; }
  applyView();
  const z = document.querySelector('[data-bd="zoom"][data-id="0"]'); if (z) z.textContent = Math.round(view.k * 100) + '٪';
}

// ---------------------------------------------------------------- الأحداث العامة
document.addEventListener('click', async (e) => {
  const les = e.target.closest('[data-les]');
  if (les) { const id = les.dataset.id; if (les.dataset.les === 'insert') insertLesson(id); else presentLesson(id, les.dataset.les); return; }
  const rm = e.target.closest('[data-noterm]');
  if (rm) { B.notes = B.notes.filter((n) => n.id !== rm.dataset.noterm); renderNotes(); return; }
  const trm = e.target.closest('[data-txtrm]');
  if (trm) { B.texts = B.texts.filter((x) => x.id !== trm.dataset.txtrm); $('#bstage')?.querySelector('.bt-editor')?.remove(); renderTexts(); return; }
  const ted = e.target.closest('[data-txted]');
  if (ted) { const tx = B.texts.find((x) => x.id === ted.dataset.txted); if (tx) editText(tx); return; }
  const tok = e.target.closest('[data-txtok]');
  if (tok) { const tx = B.texts.find((x) => x.id === tok.dataset.txtok), ta = $('#bstage')?.querySelector('.bt-ta'); if (tx && ta) commitText(tx, ta.value); return; }
  const tcn = e.target.closest('[data-txtcancel]');
  if (tcn) { const tx = B.texts.find((x) => x.id === tcn.dataset.txtcancel); if (tx) cancelText(tx); return; }
  // إغلاق لوحة «لون وسُمك» عند النقر خارجها (مع إبقائها عند اختيار لون بداخلها)
  if (penPop && !e.target.closest('.penpop') && !e.target.closest('[data-bd="penset"]')) closePenPop();
  const b = e.target.closest('[data-bd]'); if (!b) return;
  const k = b.dataset.bd, id = b.dataset.id;
  if (k === 'tool') { B.tool = id; if (B.reveal && (FREE.has(id) || SHAPES.has(id) || id === 'text')) { B.reveal = null; renderReveal(); } upd(); }
  else if (k === 'color') { B.color = id; if (B.tool === 'eraser') B.tool = 'pen'; upd(); renderPenPop(); }
  else if (k === 'bg') { const was = darkBg(); B.bg = id; if (was !== darkBg()) B.color = darkBg() ? '#ffffff' : '#0B1F5C'; upd(); renderPenPop(); }
  else if (k === 'penset') { togglePenPop(b.closest('.ftool') || b); }
  else if (k === 'undo') { if (B.strokes.length) { B.redo.push(B.strokes.pop()); redraw(); } }
  else if (k === 'redo') { if (B.redo.length) { B.strokes.push(B.redo.pop()); redraw(); } }
  else if (k === 'clear') { if (B.strokes.length) { B.strokes.push({ t: 'clear' }); B.redo = []; redraw(); toast('تم مسح السبورة — اضغط «تراجع» لاستعادتها'); } }
  else if (k === 'exit') exitBoard();
  else if (k === 'resetpos') resetToolPos();
  else if (k === 'live') { if (LIVE) openLive(LIVE); else toast('البث متاح داخل الفصل فقط', 1); }
  else if (k === 'students') { if (SESSION) SESSION(); else toast('لوحة الطلاب متاحة داخل الفصل', 1); }
  else if (k === 'teacher') openTeacherCard({ key: teacherKey(), name: (TEACHER && TEACHER.name) || '', canEdit: teacherCanEdit(), onPin: () => pinTeacherCard($('#bwrap'), teacherKey()) });
  else if (k === 'rule') openRuleBoard('madd');
  else if (k === 'note') addNote();
  else if (k === 'lesson') openLessonPicker();
  else if (k === 'img') pickImage();
  else if (k === 'zoom') zoom(Number(id));
  else if (k === 'spot' || k === 'curtain') { B.reveal = B.reveal === (k === 'spot' ? 'spot' : 'curtain') ? null : (k === 'spot' ? 'spot' : 'curtain'); renderReveal(); upd(); }
  else if (k === 'full') {
    const w = $('#bwrap');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => null);
    else if (w.classList.contains('full')) w.classList.remove('full');
    else { try { await w.requestFullscreen(); } catch { w.classList.add('full'); } }
  } else if (k === 'dl') {
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(await boardPng()); a.download = 'سبورة-منصة-الامتياز.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); } catch { toast('لم يكتمل التنزيل', 1); }
  }
});
// ---------------------------------------------------------------- اختيار درس وعرضه/إدراجه
function openLessonPicker() {
  if (!LESSONS.items.length) { toast('لا توجد دروس متاحة للعرض', 1); return; }
  const secs = LESSONS.sections.length ? LESSONS.sections : [...new Set(LESSONS.items.map((l) => l.section))].map((id) => ({ id, title: id, color: '#0B1F5C', icon: 'book' }));
  const groups = secs.map((s) => [s, LESSONS.items.filter((l) => l.section === s.id)]).filter(([, l]) => l.length);
  modal('اختر درساً', `<p class="sm mut">اختر الدرس: 🎬 وضع سينمائي (عرض الشرائح بالشكل الجديد)، أو ⬇ استقطاب الدرس نصاً منسّقاً على السبورة.</p>
  <div class="lespick">${groups.map(([s, items]) => `<div class="lesgrp"><h4 style="--c:${esc(s.color)}">${ico(s.icon)} ${esc(s.title)}</h4>
    ${items.map((l) => `<div class="lesrow"><span class="lesnm">${esc(l.title)}</span><span class="lesbtns"><button class="btn sm gold" data-les="single" data-id="${l.id}" title="وضع سينمائي">🎬</button><button class="btn sm ghost" data-les="insert" data-id="${l.id}" title="استقطاب الدرس إلى السبورة">⬇</button></span></div>`).join('')}</div>`).join('')}</div>`);
}
function lessonById(id) { return LESSONS.items.find((l) => l.id === id); }
function secTitle(l) { return (LESSONS.sections.find((s) => s.id === l.section) || {}).title || ''; }
function presentLesson(id) {
  const l = lessonById(id); if (!l) return;
  const { groups } = parseLesson(l.body, { letters: isLettersLesson(l.title, secTitle(l)) });
  if (!groups.length) { toast('هذا الدرس لا يحتوي أمثلة للعرض', 1); return; }
  closeModal();
  const color = (LESSONS.sections.find((x) => x.id === l.section) || {}).color || '#38bdf8';
  openCinema({ title: l.title, section: secTitle(l), color, groups });
}
// استقطاب الدرس: جلب المادة العلمية للدرس إلى السبورة كبطاقة تعليمية منسّقة
// (عنوان + شرح أزرق + مجموعات الأمثلة خضراء)، قابلة للتعديل والسحب.
function insertLesson(id) {
  const l = lessonById(id); if (!l) return;
  closeModal();
  const { intro, groups } = parseLesson(l.body, { letters: isLettersLesson(l.title, secTitle(l)) });
  const lines = ['# ' + l.title];
  intro.forEach((t) => lines.push(t)); // المادة العلمية: شرح أزرق (مع تلوين تلقائي للقواعد/التنبيهات)
  groups.forEach((g) => { lines.push(''); lines.push(g.label + ':'); lines.push('مثال: ' + g.words.slice(0, 10).join(' – ')); });
  const tx = { id: uid(), x: 0.06, y: 0.05, w: 48, raw: lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() };
  B.texts.push(tx); renderTexts();
  toast('استُقطب الدرس إلى السبورة ✓');
}
function pickImage() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) return toast('الصورة كبيرة (الحد ٥ ميجابايت)', 1);
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = () => {
        const id = uid(); imgCache.set(id, img);
        const cv = $('#bcv'), ar = img.naturalHeight / img.naturalWidth;
        const w = 0.35, h = Math.min(0.7, w * ar * (cv.width / cv.height));
        B.strokes.push({ id, t: 'image', src: rd.result, x: 0.5 - w / 2, y: 0.5 - h / 2, w, h }); B.redo = [];
        redraw(); toast('أُدرجت الصورة — اختر «تحريك» لسحبها');
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(f);
  };
  inp.click();
}
// تحريك الملاحظة بالسحب من رأسها
document.addEventListener('pointerdown', (e) => {
  const note = e.target.closest('.bnote'); if (!note || e.target.closest('.bnt, .bnx')) return;
  const id = note.dataset.note, n = B.notes.find((x) => x.id === id); if (!n) return;
  const host = $('#bnotes').getBoundingClientRect();
  const move = (ev) => { n.x = Math.min(0.92, Math.max(0, 1 - (ev.clientX - host.left) / host.width)); n.y = Math.min(0.9, Math.max(0, (ev.clientY - host.top) / host.height)); note.style.right = n.x * 100 + '%'; note.style.top = n.y * 100 + '%'; };
  const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
});
// تحريك كتلة النص التعليمي بالسحب
document.addEventListener('pointerdown', (e) => {
  const bt = e.target.closest('.btext'); if (!bt || e.target.closest('.bt-tools, .bt-editor')) return;
  const tx = B.texts.find((x) => x.id === bt.dataset.txt); if (!tx) return;
  const host = $('#btexts').getBoundingClientRect();
  const move = (ev) => { tx.x = Math.min(0.95, Math.max(0, 1 - (ev.clientX - host.left) / host.width)); tx.y = Math.min(0.93, Math.max(0, (ev.clientY - host.top) / host.height)); bt.style.right = tx.x * 100 + '%'; bt.style.top = tx.y * 100 + '%'; };
  const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
});
// حفظ نص الملاحظة
document.addEventListener('input', (e) => {
  if (e.target.id === 'bsz') { B.size = Number(e.target.value); const dot = penPop && penPop.querySelector('.pp-dot'); if (dot) { dot.style.width = dot.style.height = (B.size + 4) + 'px'; } return; }
  if (e.target.classList.contains('bnt')) { const id = e.target.closest('.bnote')?.dataset.note, n = B.notes.find((x) => x.id === id); if (n) n.text = e.target.textContent; }
});
// سحب الستارة للكشف
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#curtgrip')) return;
  const rv = $('#breveal'), host = $('#bboard').getBoundingClientRect();
  const move = (ev) => { const pct = Math.min(100, Math.max(4, ((ev.clientY - host.top) / host.height) * 100)); rv.dataset.ry = pct; rv.style.setProperty('--ry', pct + '%'); };
  const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
});
document.addEventListener('keydown', (e) => {
  if (!$('#bcv') || !(e.ctrlKey || e.metaKey) || e.target.closest('input,textarea,[contenteditable]')) return;
  if (e.key.toLowerCase() === 'z') { e.preventDefault(); if (B.strokes.length) { B.redo.push(B.strokes.pop()); redraw(); } }
  if (e.key.toLowerCase() === 'y') { e.preventDefault(); if (B.redo.length) { B.strokes.push(B.redo.pop()); redraw(); } }
});
