// ================================================================
// سبورتي الذكية — سبّورة تفاعلية بملء الشاشة (تصميم محدّث)
// رسمٌ حر (قلم/تظليل/ممحاة) + ألوان + سمك + تراجع/إعادة + حفظ صورة
// + ودجت الطالب التشجيعية + شريط أدوات سفلي. مسار: /sboard
// وحدة مستقلة تمامًا لا تمسُّ السبّورة المزدوجة القديمة (smartboard.js).
// ================================================================
import { esc } from './ui.js';
import { LESSONS } from './lessons-data.js';
import { STORIES } from './cinema-data.js';
import { CINE_LESSONS } from './cinema-lessons.js';
import { openStudio } from './cinemax.js';
import { openArabicMode } from './boardarabic.js';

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
    lesson: null, quran: null,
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
    ['arabic', '🅰️', 'وضع العربية'], ['lessons', '📚', 'الدروس'], ['quran', '📖', 'آيات'], ['teacher', '✏️', 'المعلّم'],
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
      ${toolbarBtn('🗂️', 'وسائل المواد (الدروس)', 'dock:lessons', 'ghost')}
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
      ${overlayLayerHTML()}
      <canvas id="sb2-canvas"></canvas>
      ${overlayBarHTML()}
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

// ------------------------- الدروس على السبّورة -------------------------
// فهرسٌ موحّد لكل الدروس (شرائح: عنوان + نص)
function allBoardLessons() {
  const fl = Object.values(LESSONS).map((L) => ({ kind: 'flesson', id: L.id, title: L.title, icon: L.icon || '🎓', slides: (L.scenes || []).map((s) => ({ title: s.t, text: s.text })) }));
  const st = STORIES.map((s) => ({ kind: 'cinemax', id: s.id, title: s.title, icon: '🎬', slides: s.chapters.map((c) => ({ title: c.title, text: c.scene })) }));
  const cl = CINE_LESSONS.map((s) => ({ kind: 'cinemax', id: s.id, title: s.title, icon: '📚', slides: s.chapters.map((c) => ({ title: c.title, text: c.scene })) }));
  return [...fl, ...st, ...cl];
}

// طبقةُ المحتوى خلفَ القلم (يُرسَمُ فوقها)
function overlayLayerHTML() {
  if (S.lesson) {
    const sl = S.lesson.ref.slides[S.lesson.i] || { title: '', text: '' };
    return `<div class="sb2-lesslayer"><h3>${esc(sl.title)}</h3><p>${esc(sl.text)}</p></div>`;
  }
  if (S.quran) {
    const lines = S.quran.shown.map((a) => `<p class="sb2-aya">${esc(a.text)} <span class="sb2-ayan">﴿${toArEast(a.num)}﴾</span></p>`).join('');
    return `<div class="sb2-lesslayer quran">${lines || '<p class="sb2-aya-empty">اختر السورةَ والآيةَ ثم «اعرض».</p>'}</div>`;
  }
  return '';
}
// شريطُ التحكّم فوقَ القلم
function overlayBarHTML() {
  if (S.lesson) {
    const r = S.lesson.ref; const n = r.slides.length;
    return `<div class="sb2-ovbar">
      <button class="sb2-ovb" data-sb="less-prev" title="السابق">⟶</button>
      <span class="sb2-ovtitle">📚 ${esc(r.title)} · ${toArEast(S.lesson.i + 1)}/${toArEast(n)}</span>
      <button class="sb2-ovb" data-sb="less-next" title="التالي">⟵</button>
      <button class="sb2-ovb go" data-sb="less-cinema">🎬 سينمائي</button>
      <button class="sb2-ovb red" data-sb="ov-close" title="إغلاق">✕</button>
    </div>`;
  }
  if (S.quran) {
    return `<div class="sb2-ovbar">
      <span class="sb2-ovtitle">📖 ${esc(S.quran.name || 'آيات')}</span>
      <button class="sb2-ovb go" data-sb="quran-next" title="الآية التالية">➕ الآية التالية</button>
      <button class="sb2-ovb red" data-sb="ov-close" title="إغلاق">✕</button>
    </div>`;
  }
  return '';
}
function toArEast(n) { return String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }

// منتقي الدروس
function openLessonsPicker() {
  const items = allBoardLessons();
  const rows = items.map((it, i) => `<button class="sb2-pick" data-sb="less-pick:${i}"><span class="ic">${it.icon}</span><b>${esc(it.title)}</b><small>${toArEast(it.slides.length)} شريحة</small></button>`).join('');
  openModal('📚 اختر درسًا لعرضِه على السبّورة', `<div class="sb2-picklist">${rows}</div>`);
}
function pickLesson(i) {
  const it = allBoardLessons()[i]; if (!it) return;
  S.lesson = { ref: it, i: 0 }; S.quran = null; closeModal(); render(); setupCanvas();
}
function lessonNav(d) {
  if (!S.lesson) return; const n = S.lesson.ref.slides.length;
  S.lesson.i = Math.max(0, Math.min(n - 1, S.lesson.i + d)); render(); setupCanvas();
}
function openCinematic() {
  if (!S.lesson) return; const r = S.lesson.ref;
  location.hash = (r.kind === 'cinemax' ? '#cinemax/' : '#flesson/') + r.id;
}

// آيات القرآن بالترتيب
function openQuranPicker() {
  openModal('📖 إدراجُ آياتٍ قرآنية', `<div class="sb2-qform">
    <label>رقمُ السورة <input type="number" id="sb2-qsura" min="1" max="114" value="1"></label>
    <label>من الآية <input type="number" id="sb2-qaya" min="1" value="1"></label>
    <label>عددُ الآيات <input type="number" id="sb2-qn" min="1" max="10" value="1"></label>
    <button class="cx-btn primary" data-sb="quran-go">اعرض على السبّورة</button>
    <p class="sb2-hint">بعد العرض يمكنك إضافةُ الآيةِ التالية بالترتيب من زرِّ «➕ الآية التالية».</p>
  </div>`);
}
async function quranFetchAndShow() {
  const sura = +(document.getElementById('sb2-qsura') || {}).value || 1;
  const from = +(document.getElementById('sb2-qaya') || {}).value || 1;
  const count = +(document.getElementById('sb2-qn') || {}).value || 1;
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${sura}/quran-uthmani`);
    const j = await res.json();
    const ayat = (j.data.ayahs || []).map((a) => ({ num: a.numberInSurah, text: a.text }));
    const name = j.data.name || ('سورة ' + sura);
    const start = ayat.findIndex((a) => a.num === from);
    const s0 = start < 0 ? 0 : start;
    const shown = ayat.slice(s0, s0 + count);
    S.quran = { sura, name, ayat, next: s0 + count, shown };
    S.lesson = null; closeModal(); render(); setupCanvas();
  } catch { toast('تعذّر جلبُ الآيات — تأكّد من الاتصال'); }
}
function quranNext() {
  if (!S.quran) return; const q = S.quran;
  if (q.next >= q.ayat.length) { toast('انتهت آياتُ السورة'); return; }
  q.shown.push(q.ayat[q.next]); q.next++; render(); setupCanvas();
}
function closeOverlay() { S.lesson = null; S.quran = null; render(); setupCanvas(); }

// نافذةٌ منبثقة عامة
function openModal(title, html) {
  let m = document.getElementById('sb2-modal');
  if (!m) { m = document.createElement('div'); m.id = 'sb2-modal'; m.className = 'sb2-modal'; document.body.appendChild(m); }
  m.innerHTML = `<div class="sb2-modalbox"><div class="sb2-modalhead"><b>${esc(title)}</b><button class="sb2-ovb red" data-sb="modal-close">✕</button></div><div class="sb2-modalbody">${html}</div></div>`;
}
function closeModal() { const m = document.getElementById('sb2-modal'); if (m) m.remove(); }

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
  // الدروس والآيات والمعلّم
  if (a === 'less-prev') return lessonNav(-1);
  if (a === 'less-next') return lessonNav(1);
  if (a === 'less-cinema') return openCinematic();
  if (a === 'ov-close') return closeOverlay();
  if (a.startsWith('less-pick:')) return pickLesson(+a.slice(10));
  if (a === 'quran-go') return quranFetchAndShow();
  if (a === 'quran-next') return quranNext();
  if (a === 'modal-close') return closeModal();
  if (a === 'soon') return toast('هذه الميزة قريبًا بإذن الله ✨');
}
function dockAct(k) {
  if (k === 'arabic') return openArabicMode();
  if (k === 'lessons') return openLessonsPicker();
  if (k === 'quran') return openQuranPicker();
  if (k === 'teacher') return openStudio();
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
