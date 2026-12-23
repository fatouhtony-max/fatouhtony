// ================================================================
// سبورتي الذكية — سبّورة تفاعلية بملء الشاشة (تصميم محدّث)
// رسمٌ حر (قلم/تظليل/ممحاة) + ألوان + سمك + تراجع/إعادة + حفظ صورة
// + ودجت الطالب التشجيعية + شريط أدوات سفلي. مسار: /sboard
// وحدة مستقلة تمامًا لا تمسُّ السبّورة المزدوجة القديمة (smartboard.js).
// ================================================================
import { esc } from './ui.js';

const app = document.getElementById('app');
const TEACHER = { name: 'أ. السيد عبد الخالق أحمد بطخ', id: '00060007064425' };
const CHEERS = [
  'حيّوا معي البطل المبدع! صفقة قوية! 👏',
  'أحسنتَ يا بطل! إجابةٌ رائعة ✨',
  'ما شاء الله! عقلٌ نشيطٌ ومتألّق 🌟',
  'استمرّ يا نجم، أنت تتقدّم بثبات! 🚀',
  'يدٌ ماهرةٌ وخطٌّ جميل! أكمل 💪',
];
const SWATCHES = ['#1f2a44', '#ef4444', '#f97316', '#f59e0b', '#22c55e', '#38bdf8', '#4338ca', '#6d4bd8'];

let S = null;

// ------------------------- الصفحة -------------------------
export function sboardPage() {
  document.documentElement.classList.add('dashmode', 'immersive');
  S = {
    tool: 'pen', color: SWATCHES[6], width: 6, bg: 'ruled',
    strokes: [], redo: [], drawing: false, cur: null,
    hideTools: false, widget: true, muted: false, cheer: 0,
  };
  render();
  setTimeout(setupCanvas, 0);
}

function toolbarBtn(i, label, act, cls = 'ghost') {
  return `<button class="sb2-btn ${cls}" data-sb="${act}">${i ? `<span class="sb2-i">${i}</span>` : ''}${label ? esc(label) : ''}</button>`;
}

function render() {
  const pal = [
    ['pencil', '✏️', 'قلم رصاص'], ['pen', '🖊️', 'قلم'], ['marker', '🖌️', 'تظليل'],
    ['eraser', '🧽', 'ممحاة'], ['line', '📏', 'خط مستقيم'],
  ];
  const palHTML = pal.map(([k, e, t]) => `<button class="sb2-ptool${S.tool === k ? ' on' : ''}" data-sb="tool:${k}" title="${t}">${e}</button>`).join('')
    + `<div class="sb2-psep"></div>`
    + `<button class="sb2-ptool" data-sb="undo" title="تراجع">↶</button>`
    + `<button class="sb2-ptool" data-sb="redo" title="إعادة">↷</button>`;

  const dock = [
    ['text', '🔤', 'نص'], ['clear', '🧹', 'صفحة جديدة'], ['save', '💾', 'حفظ'],
    ['bg', '🎨', 'نمط السبّورة'], ['cheer', '🎉', 'تشجيع'], ['board', '📋', 'سبّورة'],
  ];
  const dockHTML = dock.map(([k, e, t], i) => `<button class="sb2-tool${i === dock.length - 1 ? ' accent' : ''}" data-sb="dock:${k}"><span class="ic">${e}</span><span>${esc(t)}</span></button>`).join('');

  const sw = SWATCHES.map((c) => `<button class="sb2-sw${S.color === c ? ' on' : ''}" data-sb="color:${c}" style="background:${c}"></button>`).join('');

  app.innerHTML = `<div class="sb2-screen${S.hideTools ? ' hidetools' : ''}" style="--sb-color:${S.color}">
    <!-- شريط الأدوات العلوي -->
    <div class="sb2-toolbar">
      ${toolbarBtn('⚙️', '', 'soon', 'ghost sq')}
      ${toolbarBtn('🖥️', '', 'present', 'ghost sq')}
      ${toolbarBtn('▶', 'وضع العرض', 'present', 'primary')}
      ${toolbarBtn('⤢', 'إخفاء الأدوات', 'hide', 'ghost')}
      ${toolbarBtn('ⓘ', '', 'soon', 'ghost sq')}
      ${toolbarBtn('🗂️', 'وسائل المواد', 'soon', 'ghost')}
      ${toolbarBtn('🔍', 'بحث', 'soon', 'ghost')}
      ${toolbarBtn('🎨', 'ألوان وأنماط السبّورة', 'bg', 'ghost')}
      ${toolbarBtn('🔄', 'تحويل', 'bg', 'ghost')}
      ${toolbarBtn('💾', 'حفظ', 'save', 'ghost')}
      <div class="sb2-spring"></div>
      <div class="sb2-zoom"><button data-sb="thin">−</button><b>${S.width}px</b><button data-sb="thick">+</button></div>
      <div class="sb2-avatar"><span class="av">س</span><div><b>${esc(TEACHER.name)}</b><small>${esc(TEACHER.id)}</small></div></div>
      <a class="sb2-btn ghost" href="/#learn" data-link><span class="sb2-i">🏠</span>الرئيسية</a>
    </div>

    <!-- السبّورة -->
    <div class="sb2-stage" id="sb2-stage">
      <div class="sb2-bg sb2-bg-${S.bg}"></div>
      <canvas id="sb2-canvas"></canvas>
      <div class="sb2-cross">✛</div>
      <div class="sb2-watermark">سبورتي الذكية</div>

      <!-- لوحة الأدوات الجانبية (يمين) -->
      <div class="sb2-palette">${palHTML}</div>

      <!-- ودجت الطالب (يمين) -->
      ${S.widget ? widgetHTML() : `<button class="sb2-widget-show" data-sb="widget-show">👋 إظهار البطل</button>`}

      <button class="sb2-restore" data-sb="hide">⤡ إظهار الأدوات</button>
    </div>

    <!-- الشريط السفلي -->
    <div class="sb2-dock">
      <div class="sb2-thick"><span>سمك القلم</span>
        <input type="range" min="1" max="40" value="${S.width}" class="sb2-slider" data-sb="slider" aria-label="سمك القلم">
      </div>
      <div class="sb2-swatches">${sw}</div>
      <div class="sb2-dsep"></div>
      <div class="sb2-tools">${dockHTML}</div>
    </div>
  </div>`;
}

function widgetHTML() {
  const stars = Array.from({ length: 7 }, () => `<i style="top:${Math.random() * 80}%;inset-inline-start:${Math.random() * 90}%">✦</i>`).join('');
  return `<div class="sb2-widget">
    <div class="sb2-bubble"><div class="sb2-stars">${stars}</div>${esc(CHEERS[S.cheer])}</div>
    <div class="sb2-mascot">${S.muted ? '😐' : '🙂'}</div>
    <div class="sb2-control">
      <div class="row">
        <button class="sb2-chip" data-sb="soon">🤸 بهلوان</button>
        <button class="sb2-chip go" data-sb="dock:cheer">👏 تشجيع</button>
        <button class="sb2-chip" data-sb="soon">📌 تثبيت</button>
      </div>
      <div class="row">
        <button class="sb2-chip" data-sb="shapes">⬠ الشكل</button>
        <button class="sb2-chip" data-sb="mute">${S.muted ? '🔈 صوت' : '🔇 كتم'}</button>
        <button class="sb2-chip red" data-sb="widget-hide">✕</button>
      </div>
      <div class="row"><button class="sb2-chip" data-sb="soon">⚡ تفاعلي</button></div>
    </div>
  </div>`;
}

// ------------------------- الكانفس والرسم -------------------------
let cv, ctx, ro;
function setupCanvas() {
  cv = document.getElementById('sb2-canvas'); if (!cv) return;
  ctx = cv.getContext('2d');
  resizeCanvas();
  if (ro) ro.disconnect();
  ro = new ResizeObserver(resizeCanvas);
  ro.observe(document.getElementById('sb2-stage'));
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
  if (!setupCanvas._win) { setupCanvas._win = true; addEventListener('pointerup', onUp); }
}
function resizeCanvas() {
  if (!cv) return;
  const st = cv.parentElement; if (!st) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = st.clientWidth, h = st.clientHeight;
  cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  repaint();
}
function pos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function onDown(e) {
  if (S.hideTools && !S.drawing) { /* still allow drawing */ }
  cv.setPointerCapture?.(e.pointerId);
  S.drawing = true; S.redo = [];
  S.cur = { tool: S.tool, color: S.color, width: S.width, pts: [pos(e)] };
}
function onMove(e) {
  if (!S.drawing || !S.cur) return;
  const p = pos(e);
  if (S.cur.tool === 'line') { S.cur.pts = [S.cur.pts[0], p]; } else { S.cur.pts.push(p); }
  repaint(); drawStroke(S.cur);
}
function onUp() {
  if (!S.drawing || !S.cur) return;
  S.drawing = false;
  if (S.cur.pts.length > 1 || S.cur.tool !== 'line') S.strokes.push(S.cur);
  S.cur = null; repaint();
}
function strokeStyle(s) {
  if (s.tool === 'eraser') { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = 'rgba(0,0,0,1)'; ctx.lineWidth = s.width * 3; ctx.globalAlpha = 1; }
  else { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = s.color; ctx.lineWidth = s.tool === 'pencil' ? Math.max(1, s.width * 0.6) : s.width; ctx.globalAlpha = s.tool === 'marker' ? 0.32 : 1; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
}
function drawStroke(s) {
  if (s.tool === 'text') {
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = s.color;
    ctx.font = `bold ${Math.max(22, s.width * 5)}px "Cairo","Tahoma",sans-serif`; ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.fillText(s.text, s.x, s.y); return;
  }
  if (!s.pts || !s.pts.length) return;
  strokeStyle(s);
  ctx.beginPath(); ctx.moveTo(s.pts[0].x, s.pts[0].y);
  for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i].x, s.pts[i].y);
  if (s.pts.length === 1) ctx.lineTo(s.pts[0].x + 0.1, s.pts[0].y + 0.1);
  ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function repaint() {
  if (!ctx) return;
  ctx.clearRect(0, 0, cv.width, cv.height);
  S.strokes.forEach(drawStroke);
}

// ------------------------- أدوات مساعدة -------------------------
function toast(msg) {
  let t = document.getElementById('sb2-toast');
  if (!t) { t = document.createElement('div'); t.id = 'sb2-toast'; t.className = 'sb2-toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1800);
}
function speak(t) { if (S.muted) return; try { const u = new SpeechSynthesisUtterance(String(t).replace(/[\u064B-\u0652\u0670]/g, '')); u.lang = 'ar-SA'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }
function saveImage() {
  try {
    const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
    const o = out.getContext('2d'); o.fillStyle = '#ffffff'; o.fillRect(0, 0, out.width, out.height); o.drawImage(cv, 0, 0);
    const a = document.createElement('a'); a.download = 'سبورتي-الذكية.png'; a.href = out.toDataURL('image/png'); a.click();
    toast('💾 تم حفظ صورة السبّورة');
  } catch { toast('تعذّر الحفظ'); }
}

// ------------------------- الأحداث -------------------------
function act(a) {
  if (a.startsWith('tool:')) { S.tool = a.slice(5); return render(), setupCanvas(); }
  if (a.startsWith('color:')) { S.color = a.slice(6); if (S.tool === 'eraser') S.tool = 'pen'; return render(), setupCanvas(); }
  if (a === 'slider') return; // يُعالَج في input
  if (a === 'thin') { S.width = Math.max(1, S.width - 2); return render(), setupCanvas(); }
  if (a === 'thick') { S.width = Math.min(40, S.width + 2); return render(), setupCanvas(); }
  if (a === 'undo') { if (S.strokes.length) { S.redo.push(S.strokes.pop()); repaint(); } return; }
  if (a === 'redo') { if (S.redo.length) { S.strokes.push(S.redo.pop()); repaint(); } return; }
  if (a === 'hide') { S.hideTools = !S.hideTools; return render(), setupCanvas(); }
  if (a === 'present') { const el = document.querySelector('.sb2-screen'); if (!document.fullscreenElement) el?.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.(); return; }
  if (a === 'mute') { S.muted = !S.muted; return render(), setupCanvas(); }
  if (a === 'widget-hide') { S.widget = false; return render(), setupCanvas(); }
  if (a === 'widget-show') { S.widget = true; return render(), setupCanvas(); }
  if (a === 'bg') { S.bg = S.bg === 'ruled' ? 'grid' : S.bg === 'grid' ? 'plain' : S.bg === 'plain' ? 'dark' : 'ruled'; const names = { ruled: 'مسطّرة', grid: 'مربّعات', plain: 'بيضاء', dark: 'خضراء داكنة' }; toast('🎨 نمط السبّورة: ' + names[S.bg]); return render(), setupCanvas(); }
  if (a === 'shapes') { S.tool = 'line'; toast('اختر أداة الخط المستقيم 📏'); return render(), setupCanvas(); }
  if (a.startsWith('dock:')) return dockAct(a.slice(5));
  if (a === 'soon') return toast('هذه الميزة قريبًا بإذن الله ✨');
}
function dockAct(k) {
  if (k === 'save') return saveImage();
  if (k === 'clear') { if (S.strokes.length && !confirm('مسح السبّورة والبدء بصفحة جديدة؟')) return; S.strokes = []; S.redo = []; repaint(); toast('📄 صفحة جديدة'); return; }
  if (k === 'bg') return act('bg');
  if (k === 'board') { S.bg = 'dark'; return render(), setupCanvas(); }
  if (k === 'cheer') {
    S.cheer = (S.cheer + 1) % CHEERS.length; S.widget = true; render(); setupCanvas();
    speak(CHEERS[S.cheer].replace(/[👏✨🌟🚀💪!]/g, '')); confetti();
    return;
  }
  if (k === 'text') {
    const txt = prompt('اكتب النصَّ ليظهر على السبّورة:'); if (!txt) return;
    const st = document.getElementById('sb2-stage');
    S.redo = [];
    S.strokes.push({ tool: 'text', text: txt, color: S.color, width: S.width, x: st.clientWidth / 2, y: st.clientHeight / 2 });
    repaint();
    return;
  }
  return toast('هذه الميزة قريبًا بإذن الله ✨');
}
function confetti() {
  const st = document.getElementById('sb2-stage'); if (!st) return;
  const box = document.createElement('div'); box.className = 'sb2-confetti';
  const em = ['🎉', '⭐', '✨', '🌟', '🎊', '👏'];
  for (let i = 0; i < 24; i++) {
    const s = document.createElement('span'); s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = (Math.random() * 0.4) + 's'; s.style.fontSize = (12 + Math.random() * 18) + 'px';
    box.appendChild(s);
  }
  st.appendChild(box); setTimeout(() => box.remove(), 2200);
}

let bound = false;
export function _bindSboard() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => { if (!S || !document.querySelector('.sb2-screen')) return; const el = e.target.closest('[data-sb]'); if (!el) return; const a = el.dataset.sb; if (a && a !== 'slider') act(a); });
  document.addEventListener('input', (e) => { if (!S) return; const el = e.target.closest('[data-sb="slider"]'); if (!el) return; S.width = +el.value; const b = document.querySelector('.sb2-zoom b'); if (b) b.textContent = S.width + 'px'; });
}
_bindSboard();
