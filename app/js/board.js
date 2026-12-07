// السبورة التفاعلية: قلم، تمييز، خط، سهم، مستطيل، دائرة، نص، ممحاة، تحريك، يد (تحريك العرض)،
// ألوان، سُمك، تراجع/إعادة/مسح، ملء الشاشة، تكبير/تصغير، ملاحظات لاصقة، إدراج صور،
// كشف تدريجي (بقعة ضوء/ستارة)، ٧ خلفيات، وتنزيل صورة.
// الأداء: الأشكال المكتملة على طبقة ثابتة (ink)، والشكل الجاري يُرسم على طبقة علوية (top) فقط،
// مع تجميع نقاط القلم في إطار واحد. العرض (تكبير/تحريك) عبر transform على .bstage دون المساس بالإحداثيات.
import { $, toast, modal, closeModal, esc, ico } from './ui.js';
import { openPresentation } from './present.js';
import { openLive } from './live.js';

const BGS = { chalk: ['سبورة خضراء', '#1f4d3a'], navy: ['سبورة كحلية', '#0B1F5C'], white: ['سبورة بيضاء', '#ffffff'], arabic: ['سبورة الخط العربي', '#fffdf5'], english: ['سبورة إنجليزي', '#fffdf5'], grid: ['شبكة مربعات', '#ffffff'], lined: ['كراسة مسطّرة', '#fffdf5'] };
const BCOL = { dark: ['#ffffff', '#F6D365', '#ff6b6b', '#7dd3fc', '#86efac'], light: ['#0B1F5C', '#D62828', '#0f7b5f', '#C9971C', '#111111'] };
const NOTE_COLORS = ['#fff7a8', '#bbf7d0', '#bfdbfe', '#fecaca', '#e9d5ff'];
const NASKH = "'Noto Naskh Arabic', 'Amiri', serif";
const SHAPES = new Set(['line', 'arrow', 'rect', 'circle']);
const FREE = new Set(['pen', 'hl', 'eraser']);
const B = { tool: 'pen', color: '#0B1F5C', size: 4, bg: 'white', strokes: [], redo: [], notes: [], reveal: null };
const view = { k: 1, x: 0, y: 0 };
const imgCache = new Map();
const LESSONS = { sections: [], items: [] };
// يزوّد السبورة بالدروس المتاحة (مركزية + دروس الجهة) لاختيارها مباشرة
export function setBoardLessons(sections, items) {
  LESSONS.sections = sections || []; LESSONS.items = items || [];
  const btn = document.querySelector('[data-bd="lesson"] .lcount');
  if (btn) btn.textContent = LESSONS.items.length ? ' (' + toArNum(LESSONS.items.length) + ')' : '';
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
export function setBoardLive(info) { LIVE = info; const w = $('#bwrap'); if (w) w.querySelector('#e-top .ebar').innerHTML = barTop(); }

// زر دائري: أيقونة واضحة داخل الدائرة واسم تحتها، ومجموعات متشابهة معاً، ومتغيّر مع الثيمات
function circ(bd, id, glyph, label, on, cls = '') {
  return `<button class="cbtn ${on ? 'on' : ''} ${cls}" data-bd="${bd}"${id != null ? ` data-id="${id}"` : ''} title="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${!!on}"><span class="cg">${glyph}</span><span class="cn">${esc(label)}</span></button>`;
}
const grp = (label, inner) => `<div class="cgrp"><span class="gl">${label}</span><div class="gi">${inner}</div></div>`;
const TOOL_ICON = { pen: '✏️', hl: '🖍️', eraser: '🧽', line: '╱', arrow: '↗', rect: '▭', circle: '◯', text: 'أ', select: '✥', hand: '✋' };
const toolBtn = (k, l) => circ('tool', k, TOOL_ICON[k] || '•', l, B.tool === k);

const barTop = () => `${grp('السبورة', `${circ('exit', null, '✕', 'خروج', false, 'danger')}${circ('lesson', null, '📚', 'الدرس' + (LESSONS.items.length ? ' (' + toArNum(LESSONS.items.length) + ')' : ''), false, 'gold')}${LIVE ? circ('live', null, '🔴', 'بث مباشر', false, 'gold') : ''}`)}
  ${grp('نوع السبورة', Object.entries(BGS).map(([k, v]) => `<button class="bty ${B.bg === k ? 'on' : ''}" data-bd="bg" data-id="${k}" title="${v[0]}" aria-pressed="${B.bg === k}"><i class="bsw bsw-${k}"></i><span class="cn">${v[0].replace('سبورة ', '').replace('كراسة ', '')}</span></button>`).join(''))}`;
const barBottom = () => `${grp('أقلام', `${toolBtn('pen', 'قلم')}${toolBtn('hl', 'تمييز')}${toolBtn('eraser', 'ممحاة')}`)}
  ${grp('أشكال', `${toolBtn('line', 'خط')}${toolBtn('arrow', 'سهم')}${toolBtn('rect', 'مستطيل')}${toolBtn('circle', 'دائرة')}`)}
  ${grp('كتابة وتنقّل', `${toolBtn('text', 'نص')}${toolBtn('select', 'تحريك')}${toolBtn('hand', 'يد')}`)}`;
const barColors = () => { const cols = darkBg() ? BCOL.dark : BCOL.light;
  return `${grp('الألوان', cols.map((c) => `<button class="sw ${B.color === c ? 'on' : ''}" style="background:${c}" data-bd="color" data-id="${c}" aria-label="لون"></button>`).join(''))}
  ${grp('السُمك', `<input id="bsz" type="range" min="1" max="14" value="${B.size}" class="vsz" aria-label="السُمك">`)}`; };
const barActions = () => `${grp('إدراج', `${circ('note', null, '🗒️', 'ملاحظة')}${circ('img', null, '🖼️', 'صورة')}`)}
  ${grp('كشف', `${circ('spot', null, '🔦', 'إضاءة', B.reveal === 'spot')}${circ('curtain', null, '🎭', 'ستارة', B.reveal === 'curtain')}`)}
  ${grp('العرض', `${circ('zoom', '1', '＋', 'تكبير')}${circ('zoom', '0', '<span class="zlbl">' + Math.round(view.k * 100) + '٪</span>', 'الحجم')}${circ('zoom', '-1', '−', 'تصغير')}`)}
  ${grp('تحكّم', `${circ('undo', null, '↶', 'تراجع')}${circ('redo', null, '↷', 'إعادة')}${circ('clear', null, '🗑️', 'مسح')}`)}
  ${grp('شاشة', `${circ('full', null, '⛶', 'ملء')}${circ('dl', null, '⬇️', 'تنزيل')}`)}`;
export function boardHTML() {
  return `<div id="bwrap" class="boardwrap imm freetools">
  <div class="board bg-${B.bg}" id="bboard"><div class="bstage" id="bstage"><canvas id="bgcv" aria-hidden="true"></canvas><canvas id="bcv" aria-hidden="true"></canvas><canvas id="bov" aria-label="مساحة الرسم"></canvas><div class="bnotes" id="bnotes" aria-hidden="true"></div></div><div class="breveal" id="breveal" aria-hidden="true"></div><span class="bmark">منصة الامتياز — أ. أبوالفتوح خفاجة</span></div>
  <div class="edge e-top" id="e-top"><div class="ebar">${barTop()}</div></div>
  <div class="edge e-bottom" id="e-bottom"><div class="ebar">${barBottom()}</div></div>
  <div class="edge e-right" id="e-right"><div class="ebar col">${barColors()}</div></div>
  <div class="edge e-left" id="e-left"><div class="ebar col">${barActions()}</div></div>
  <div class="ehint" id="ehint">حرّك المؤشر نحو حواف الشاشة لإظهار الأدوات</div></div>`;
}
function applyView() {
  const st = $('#bstage'); if (st) st.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.k})`;
  document.querySelectorAll('.zlbl').forEach((z) => (z.textContent = Math.round(view.k * 100) + '٪'));
}
function upd() {
  const w = $('#bwrap'); if (!w) return;
  w.querySelector('#e-top .ebar').innerHTML = barTop();
  w.querySelector('#e-bottom .ebar').innerHTML = barBottom();
  w.querySelector('#e-right .ebar').innerHTML = barColors();
  w.querySelector('#e-left .ebar').innerHTML = barActions();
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
  renderNotes(); renderReveal(); applyView();
  setupEdges();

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
    if (B.tool === 'text') { e.preventDefault(); textAt(p); return; }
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

// ---------------------------------------------------------------- الأدوات المحيطة التي تظهر/تختفي مع المؤشر
function setupEdges() {
  const wrap = $('#bwrap'); if (!wrap) return;
  document.documentElement.classList.add('boarding');
  const edges = { top: $('#e-top'), bottom: $('#e-bottom'), left: $('#e-left'), right: $('#e-right') };
  const shown = { top: false, bottom: false, left: false, right: false };
  const set = (k, v) => { if (shown[k] === v) return; shown[k] = v; edges[k].classList.toggle('show', v); };
  // على الأجهزة اللمسية: الأدوات ثابتة ظاهرة (لا يوجد مؤشر يقترب)
  if (matchMedia('(pointer:coarse)').matches || matchMedia('(hover:none)').matches) {
    wrap.classList.add('pin'); return;
  }
  const SHOW = 80, HIDE = 150;
  let hideT = 0;
  const update = (x, y) => {
    const r = wrap.getBoundingClientRect();
    const d = { top: y - r.top, bottom: r.bottom - y, left: x - r.left, right: r.right - x };
    for (const k of Object.keys(edges)) { if (d[k] < SHOW) set(k, true); else if (d[k] > HIDE) set(k, false); }
  };
  wrap.addEventListener('pointermove', (e) => { clearTimeout(hideT); update(e.clientX, e.clientY); }, { passive: true });
  wrap.addEventListener('pointerleave', () => { hideT = setTimeout(() => Object.keys(edges).forEach((k) => set(k, false)), 300); });
  // إبقاء الشريط ظاهراً أثناء استخدامه
  for (const k of Object.keys(edges)) { edges[k].addEventListener('pointerenter', () => { clearTimeout(hideT); set(k, true); }); }
  // لمحة ترحيبية: تظهر كل الأشرطة لحظة عند الفتح ثم تختفي
  Object.keys(edges).forEach((k) => set(k, true));
  wrap.classList.add('peek');
  setTimeout(() => { wrap.classList.remove('peek'); Object.keys(edges).forEach((k) => set(k, false)); }, 1800);
}
function exitBoard() {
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
  const b = e.target.closest('[data-bd]'); if (!b) return;
  const k = b.dataset.bd, id = b.dataset.id;
  if (k === 'tool') { B.tool = id; if (B.reveal && (FREE.has(id) || SHAPES.has(id) || id === 'text')) { B.reveal = null; renderReveal(); } upd(); }
  else if (k === 'color') { B.color = id; if (B.tool === 'eraser') B.tool = 'pen'; upd(); }
  else if (k === 'bg') { const was = darkBg(); B.bg = id; if (was !== darkBg()) B.color = darkBg() ? '#ffffff' : '#0B1F5C'; upd(); }
  else if (k === 'undo') { if (B.strokes.length) { B.redo.push(B.strokes.pop()); redraw(); } }
  else if (k === 'redo') { if (B.redo.length) { B.strokes.push(B.redo.pop()); redraw(); } }
  else if (k === 'clear') { if (B.strokes.length) { B.strokes.push({ t: 'clear' }); B.redo = []; redraw(); toast('تم مسح السبورة — اضغط «تراجع» لاستعادتها'); } }
  else if (k === 'exit') exitBoard();
  else if (k === 'live') { if (LIVE) openLive(LIVE); else toast('البث متاح داخل الفصل فقط', 1); }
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
  modal('اختر درساً', `<p class="sm mut">اختر الدرس ثم طريقة العرض: 🎬 مربع سينمائي منفرد، أو ▦ ست مربعات، أو ⬇ إدراج محتواه في السبورة.</p>
  <div class="lespick">${groups.map(([s, items]) => `<div class="lesgrp"><h4 style="--c:${esc(s.color)}">${ico(s.icon)} ${esc(s.title)}</h4>
    ${items.map((l) => `<div class="lesrow"><span class="lesnm">${esc(l.title)}</span><span class="lesbtns"><button class="btn sm gold" data-les="single" data-id="${l.id}" title="عرض سينمائي">🎬</button><button class="btn sm" data-les="grid" data-id="${l.id}" title="ست مربعات">▦</button><button class="btn sm ghost" data-les="insert" data-id="${l.id}" title="إدراج في السبورة">⬇</button></span></div>`).join('')}</div>`).join('')}</div>`);
}
function lessonById(id) { return LESSONS.items.find((l) => l.id === id); }
function secTitle(l) { return (LESSONS.sections.find((s) => s.id === l.section) || {}).title || ''; }
function presentLesson(id, layout) {
  const l = lessonById(id); if (!l) return;
  const paras = parasOf(l);
  if (!paras.length) { toast('هذا الدرس لا يحتوي نصاً للعرض', 1); return; }
  closeModal();
  openPresentation({ title: l.title, section: secTitle(l), paras, layout });
}
function insertLesson(id) {
  const l = lessonById(id); if (!l) return;
  const paras = parasOf(l);
  closeModal();
  // العنوان نصاً في الأعلى، والفقرات ملاحظات لاصقة موزّعة
  B.strokes.push({ id: uid(), t: 'text', rtl: true, c: darkBg() ? '#F6D365' : '#0B1F5C', fs: 42 / 1000, text: l.title, p: [[0.5, 0.08]] });
  const spots = [[0.22, 0.3], [0.5, 0.3], [0.78, 0.3], [0.22, 0.62], [0.5, 0.62], [0.78, 0.62]];
  paras.slice(0, 6).forEach((t, k) => B.notes.push({ id: uid(), x: spots[k][0] - 0.11, y: spots[k][1] - 0.1, text: t, c: NOTE_COLORS[k % NOTE_COLORS.length] }));
  B.redo = []; redraw(); renderNotes();
  toast(paras.length > 6 ? 'أُدرج العنوان وأول ٦ عناصر' : 'أُدرج الدرس في السبورة');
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
// حفظ نص الملاحظة
document.addEventListener('input', (e) => {
  if (e.target.id === 'bsz') { B.size = Number(e.target.value); return; }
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
