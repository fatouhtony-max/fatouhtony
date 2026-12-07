// السبورة التفاعلية كما في المنصة الأصلية: قلم، خط مستقيم، نص، ممحاة، ألوان، سُمك،
// تراجع وإعادة ومسح، ملء الشاشة، ٧ أنواع خلفيات، وتنزيل السبورة صورة.
// الأداء: الخطوط المكتملة مرسومة على طبقة ثابتة، والخط الجاري يُرسم جزءاً جزءاً فقط
// (بدل إعادة رسم كل السبورة مع كل حركة)، مع النقاط المجمّعة من القلم وتجميع الرسم في إطار واحد.
import { $, toast } from './ui.js';

const BGS = { chalk: ['سبورة خضراء', '#1f4d3a'], navy: ['سبورة كحلية', '#0B1F5C'], white: ['سبورة بيضاء', '#ffffff'], arabic: ['سبورة الخط العربي', '#fffdf5'], english: ['سبورة إنجليزي', '#fffdf5'], grid: ['شبكة مربعات', '#ffffff'], lined: ['كراسة مسطّرة', '#fffdf5'] };
const BCOL = { dark: ['#ffffff', '#F6D365', '#ff6b6b', '#7dd3fc', '#86efac'], light: ['#0B1F5C', '#D62828', '#0f7b5f', '#C9971C', '#111111'] };
const NASKH = "'Noto Naskh Arabic', 'Amiri', serif";
const B = { tool: 'pen', color: '#ffffff', size: 4, bg: 'chalk', strokes: [], redo: [] };
const darkBg = () => B.bg === 'chalk' || B.bg === 'navy';
const uid = () => Math.random().toString(36).slice(2, 10);
let RO = null;

function toolsHTML() {
  const cols = darkBg() ? BCOL.dark : BCOL.light;
  const tb = (k, l) => `<button class="tool ${B.tool === k ? 'on' : ''}" data-bd="tool" data-id="${k}" aria-pressed="${B.tool === k}">${l}</button>`;
  return `${tb('pen', '✎ قلم')}${tb('line', '╱ خط')}${tb('text', 'نص')}${tb('eraser', 'ممحاة')}
  <span class="tsep"></span>${cols.map((c) => `<button class="sw ${B.color === c ? 'on' : ''}" style="background:${c}" data-bd="color" data-id="${c}" aria-label="لون"></button>`).join('')}
  <span class="tsep"></span><label class="tl" for="bsz">السُمك</label><input id="bsz" type="range" min="1" max="14" value="${B.size}" style="width:100px;min-height:0;padding:0">
  <span class="tsep"></span><button class="tool" data-bd="undo" title="تراجع (Ctrl+Z)">↶ تراجع</button><button class="tool" data-bd="redo">↷ إعادة</button><button class="tool" data-bd="clear">مسح</button><button class="tool" data-bd="full">⛶ ملء الشاشة</button><button class="tool" data-bd="dl">تنزيل صورة</button>
  <div class="btypes"><span class="tl">نوع السبورة:</span>${Object.entries(BGS).map(([k, v]) => `<button class="bty ${B.bg === k ? 'on' : ''}" data-bd="bg" data-id="${k}" aria-pressed="${B.bg === k}"><i class="bsw bsw-${k}"></i>${v[0]}</button>`).join('')}</div>`;
}
export function boardHTML() {
  return `<div id="bwrap" class="boardwrap"><div class="tools" role="toolbar" aria-label="أدوات السبورة">${toolsHTML()}</div>
  <div class="board bg-${B.bg}" id="bboard"><canvas id="bgcv" aria-hidden="true"></canvas><canvas id="bcv" aria-hidden="true"></canvas><canvas id="bov" aria-label="مساحة الرسم"></canvas><span class="bmark">منصة الامتياز — أ. أبوالفتوح خفاجة</span></div></div>`;
}
function upd() {
  const w = $('#bwrap'); if (!w) return;
  w.querySelector('.tools').innerHTML = toolsHTML();
  $('#bboard').className = 'board bg-' + B.bg;
  paintBg();
}
function drawStrokes(ctx, W, H, st) {
  let from = 0; st.forEach((s, i) => { if (s.t === 'clear') from = i + 1; });
  for (const s of st.slice(from)) {
    ctx.save();
    ctx.globalCompositeOperation = s.t === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = s.c;
    if (s.t === 'text') {
      const rtl = s.rtl !== false;
      ctx.font = `700 ${s.fs * W}px ${NASKH}`; ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = rtl ? 'right' : 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(s.text, s.p[0][0] * W, s.p[0][1] * H);
    } else {
      ctx.lineWidth = s.w * W / 1000 * (s.t === 'eraser' ? 4 : 1); ctx.lineCap = ctx.lineJoin = 'round';
      const p = s.p; ctx.beginPath(); ctx.moveTo(p[0][0] * W, p[0][1] * H);
      if (p.length === 1) ctx.lineTo(p[0][0] * W + 0.1, p[0][1] * H);
      for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k]; ctx.quadraticCurveTo(a[0] * W, a[1] * H, (a[0] + b[0]) / 2 * W, (a[1] + b[1]) / 2 * H); }
      if (p.length > 1) ctx.lineTo(p[p.length - 1][0] * W, p[p.length - 1][1] * H);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function redraw() { const cv = $('#bcv'); if (!cv) return; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawStrokes(c, cv.width, cv.height, B.strokes); }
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
function textAt(p) {
  const bb = $('#bboard'); bb.querySelector('.tin')?.remove();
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
function styleFor(ctx, st, W) {
  ctx.globalCompositeOperation = st.t === 'eraser' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = ctx.fillStyle = st.c;
  ctx.lineWidth = st.w * W / 1000 * (st.t === 'eraser' ? 4 : 1);
  ctx.lineCap = ctx.lineJoin = 'round';
}
export function mountBoard() {
  const cv = $('#bcv'), ov = $('#bov'); if (!cv || !ov) return;
  if (RO) RO.disconnect();
  const ink = cv.getContext('2d', { desynchronized: true }) || cv.getContext('2d');
  const top = ov.getContext('2d', { desynchronized: true }) || ov.getContext('2d');
  const fit = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    for (const c of [cv, ov]) { c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); }
    paintBg(); redraw();
  };
  RO = new ResizeObserver(fit); RO.observe(cv); fit();
  let cur = null, drawn = 0, raf = 0;
  const pos = (e, r) => [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
  // يرسم فقط الأجزاء الجديدة من الخط الجاري
  const flush = () => {
    raf = 0; if (!cur) return;
    const W = cv.width, H = cv.height, p = cur.p;
    if (cur.t === 'line') {
      top.clearRect(0, 0, W, H); top.save(); styleFor(top, cur, W);
      top.beginPath(); top.moveTo(p[0][0] * W, p[0][1] * H); top.lineTo(p[1][0] * W, p[1][1] * H); top.stroke(); top.restore();
      return;
    }
    ink.save(); styleFor(ink, cur, W); ink.beginPath();
    if (drawn === 0) { ink.moveTo(p[0][0] * W, p[0][1] * H); ink.lineTo(p[0][0] * W + 0.1, p[0][1] * H); drawn = 1; }
    for (let k = Math.max(drawn, 1); k < p.length; k++) {
      const a = k === 1 ? p[0] : mid(p[k - 2], p[k - 1]), b = mid(p[k - 1], p[k]);
      ink.moveTo(a[0] * W, a[1] * H); ink.quadraticCurveTo(p[k - 1][0] * W, p[k - 1][1] * H, b[0] * W, b[1] * H);
    }
    ink.stroke(); ink.restore(); drawn = p.length;
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(flush); };
  ov.addEventListener('pointerdown', (e) => {
    const r = ov.getBoundingClientRect(), p = pos(e, r);
    if (B.tool === 'text') { e.preventDefault(); textAt(p); return; }
    ov.setPointerCapture(e.pointerId);
    cur = { id: uid(), t: B.tool, c: B.color, w: B.size, p: B.tool === 'line' ? [p, p] : [p] };
    drawn = 0; B.strokes.push(cur); B.redo = []; schedule();
  });
  ov.addEventListener('pointermove', (e) => {
    if (!cur) return;
    const r = ov.getBoundingClientRect();
    if (cur.t === 'line') { cur.p[1] = pos(e, r); schedule(); return; }
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) {
      const p = pos(ev, r), l = cur.p[cur.p.length - 1];
      if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 0.0015) cur.p.push(p);
    }
    schedule();
  });
  const end = () => {
    if (!cur) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    flush();
    const W = cv.width, H = cv.height, p = cur.p;
    if (cur.t === 'line') { top.clearRect(0, 0, W, H); drawStrokes(ink, W, H, [cur]); }
    else if (p.length > 1) { ink.save(); styleFor(ink, cur, W); ink.beginPath(); const a = mid(p[p.length - 2], p[p.length - 1]); ink.moveTo(a[0] * W, a[1] * H); ink.lineTo(p[p.length - 1][0] * W, p[p.length - 1][1] * H); ink.stroke(); ink.restore(); }
    cur = null;
  };
  ov.addEventListener('pointerup', end); ov.addEventListener('pointercancel', end);
}
async function boardPng() {
  const cv = $('#bcv'), out = document.createElement('canvas');
  out.width = cv.width; out.height = cv.height;
  const x = out.getContext('2d'); drawBg(x, out.width, out.height, B.bg); x.drawImage(cv, 0, 0);
  return new Promise((ok) => out.toBlob(ok, 'image/png'));
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-bd]'); if (!b) return;
  const k = b.dataset.bd, id = b.dataset.id;
  if (k === 'tool') { B.tool = id; upd(); }
  else if (k === 'color') { B.color = id; if (B.tool === 'eraser') B.tool = 'pen'; upd(); }
  else if (k === 'bg') { const was = darkBg(); B.bg = id; if (was !== darkBg()) B.color = darkBg() ? '#ffffff' : '#0B1F5C'; upd(); }
  else if (k === 'undo') { if (B.strokes.length) { B.redo.push(B.strokes.pop()); redraw(); } }
  else if (k === 'redo') { if (B.redo.length) { B.strokes.push(B.redo.pop()); redraw(); } }
  else if (k === 'clear') { if (B.strokes.length) { B.strokes.push({ t: 'clear' }); B.redo = []; redraw(); toast('تم مسح السبورة — اضغط «تراجع» لاستعادتها'); } }
  else if (k === 'full') {
    const w = $('#bwrap');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => null);
    else if (w.classList.contains('full')) w.classList.remove('full');
    else { try { await w.requestFullscreen(); } catch { w.classList.add('full'); } }
  } else if (k === 'dl') {
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(await boardPng()); a.download = 'سبورة-منصة-الامتياز.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); } catch { toast('لم يكتمل التنزيل', 1); }
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'bsz') B.size = Number(e.target.value); });
document.addEventListener('keydown', (e) => {
  if (!$('#bcv') || !(e.ctrlKey || e.metaKey) || e.target.closest('input,textarea')) return;
  if (e.key.toLowerCase() === 'z') { e.preventDefault(); if (B.strokes.length) { B.redo.push(B.strokes.pop()); redraw(); } }
  if (e.key.toLowerCase() === 'y') { e.preventDefault(); if (B.redo.length) { B.strokes.push(B.redo.pop()); redraw(); } }
});
