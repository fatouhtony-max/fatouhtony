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
// الاسم المعروض في شريط السبّورة (قابل للتعديل من مكان واحد)
const TEACHER = { name: 'أ. أبو الفتوح خفاجة', badge: 'المعلم', av: 'أ' };
const BG_NAMES = { ruled: 'مسطّرة', grid: 'مربّعات', plain: 'بيضاء', dark: 'خضراء داكنة' };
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
    // إعدادات العرض التقديمي والمؤقّت
    slideshow: false, autoPlay: false, transSpeed: 6,
    timer: { on: false, base: 0, start: 0 },
  };
  render();
  setTimeout(setupCanvas, 0);
}

// ترقيم مصفّر لرقم الشريحة (٠٣ / ١٢)
function pad2(n) { return toArEast(String(n).padStart(2, '0')); }
// عدد شرائح الدرس الحالي
function slideCount() { return S.lesson ? S.lesson.ref.slides.length : 0; }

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
    ['arabic', '🅰️', 'وضع العربية'], ['lessons', '📚', 'جلب الدروس'], ['quran', '📖', 'آيات'], ['teacher', '✏️', 'المعلّم'],
    ['text', '🔤', 'نص'], ['clear', '🧹', 'صفحة جديدة'], ['save', '💾', 'حفظ'],
    ['bg', '🎨', 'نمط السبّورة'], ['cheer', '🎉', 'تشجيع'], ['settings', '⚙️', 'الإعدادات'],
  ];
  const dockHTML = dock.map(([k, e, t], i) => `<button class="sb2-tool${i === dock.length - 1 ? ' accent' : ''}" data-sb="dock:${k}"><span class="ic">${e}</span><span>${esc(t)}</span></button>`).join('');

  const sw = SWATCHES.map((c) => `<button class="sb2-sw${S.color === c ? ' on' : ''}" data-sb="color:${c}" style="background:${c}"></button>`).join('');

  // مؤشّر العرض التقديمي (يظهر عند تحميل درس)
  const ppNav = S.lesson ? `<div class="sb2-ppnav">
      <span class="sb2-pp-t">📚 ${esc(S.lesson.ref.title)}</span>
      <span class="sb2-pp-n">الشريحة ${pad2(S.lesson.i + 1)} / ${pad2(slideCount())}</span>
      <button class="sb2-pp-b" data-sb="less-prev" title="السابق">◀ السابق</button>
      <button class="sb2-pp-b" data-sb="less-next" title="التالي">التالي ▶</button>
      <button class="sb2-pp-b go" data-sb="slideshow" title="عرض بملء الشاشة">⛶ عرض</button>
      <button class="sb2-pp-b" data-sb="less-cinema" title="عرض سينمائي">🎬</button>
      <button class="sb2-pp-b red" data-sb="ov-close" title="إغلاق الدرس">✕</button>
    </div>` : '';

  // مؤقّت الحصة (يظهر عند تشغيله)
  const timerHTML = S.timer.on ? `<div class="sb2-timer" id="sb2-timer">⏱️ ${fmtTimer()}</div>` : '';

  app.innerHTML = `<div class="sb2-screen slim${S.hideTools ? ' hidetools' : ''}${S.slideshow ? ' slideshow' : ''}" style="--sb-color:${S.color}">
    <!-- شريط الأدوات العلوي الرفيع -->
    <div class="sb2-toolbar">
      <div class="sb2-brand" title="منصة الامتياز لتعليم اللغة العربية"><span class="sb2-logo">۞</span><span class="sb2-brand-t">الامتياز</span></div>
      <div class="sb2-avatar"><span class="av">${esc(TEACHER.av)}</span><div><b>${esc(TEACHER.name)}</b><small class="sb2-badge">${esc(TEACHER.badge)}</small></div></div>
      ${toolbarBtn('⚙️', 'الإعدادات الشاملة', 'settings', 'ghost')}
      ${toolbarBtn('📚', 'جلب الدروس ▾', 'dock:lessons', 'ghost')}
      ${ppNav}
      <div class="sb2-spring"></div>
      ${timerHTML}
      <div class="sb2-zoom"><button data-sb="thin">−</button><b>${S.width}px</b><button data-sb="thick">+</button></div>
      ${toolbarBtn('▶', 'وضع العرض', 'present', 'primary')}
      ${toolbarBtn('⤢', '', 'hide', 'ghost sq')}
      <a class="sb2-btn ghost sq" href="/#learn" data-link title="الرئيسية"><span class="sb2-i">🏠</span></a>
    </div>

    <!-- السبّورة -->
    <div class="sb2-stage" id="sb2-stage">
      <div class="sb2-bg sb2-bg-${S.bg}"></div>
      ${overlayLayerHTML()}
      <canvas id="sb2-canvas"></canvas>
      ${overlayBarHTML()}
      <div class="sb2-cross">✛</div>
      <div class="sb2-watermark">سبورتي الذكية</div>

      <!-- زر عائم للوصول السريع للدروس -->
      <button class="sb2-floatlessons" data-sb="dock:lessons" title="دروس المنصة">📂 دروس المنصة</button>

      <!-- لوحة الأدوات الجانبية (يمين) -->
      <div class="sb2-palette">${palHTML}</div>

      <!-- ودجت الطالب (الزاوية السفلية) -->
      ${S.widget ? widgetHTML() : `<button class="sb2-widget-show" data-sb="widget-show">👋 البطل</button>`}

      <!-- شريط تنقّل مصغّر في وضع العرض بملء الشاشة -->
      ${S.slideshow && S.lesson ? `<div class="sb2-ssbar">
        <button class="sb2-ovb" data-sb="less-prev">◀</button>
        <span class="sb2-ovtitle">${esc(S.lesson.ref.title)} · ${pad2(S.lesson.i + 1)}/${pad2(slideCount())}</span>
        <button class="sb2-ovb" data-sb="less-next">▶</button>
        <button class="sb2-ovb red" data-sb="slideshow-exit">✕ خروج</button>
      </div>` : ''}

      <button class="sb2-restore" data-sb="hide">⤡ إظهار الأدوات</button>
    </div>

    <!-- الشريط السفلي العائم الرفيع -->
    <div class="sb2-dock">
      <div class="sb2-thick"><span>السمك</span>
        <input type="range" min="1" max="40" value="${S.width}" class="sb2-slider" data-sb="slider" aria-label="سمك القلم">
      </div>
      <div class="sb2-swatches">${sw}</div>
      <div class="sb2-dsep"></div>
      <div class="sb2-tools">${dockHTML}</div>
    </div>
  </div>`;
}

function widgetHTML() {
  const stars = Array.from({ length: 5 }, () => `<i style="top:${Math.random() * 80}%;inset-inline-start:${Math.random() * 90}%">✦</i>`).join('');
  return `<div class="sb2-widget mini">
    <div class="sb2-bubble"><div class="sb2-stars">${stars}</div>${esc(CHEERS[S.cheer])}</div>
    <div class="sb2-mascot">${S.muted ? '😐' : '🙂'}</div>
    <div class="sb2-control">
      <button class="sb2-chip go" data-sb="dock:cheer" title="تشجيع">👏</button>
      <button class="sb2-chip" data-sb="shapes" title="الشكل">⬠</button>
      <button class="sb2-chip" data-sb="mute" title="${S.muted ? 'تشغيل الصوت' : 'كتم'}">${S.muted ? '🔈' : '🔇'}</button>
      <button class="sb2-chip red" data-sb="widget-hide" title="إخفاء">✕</button>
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
// شريطُ التحكّم فوقَ القلم (تنقّلُ الدرس انتقل إلى مؤشّر الشريط العلوي؛ هنا للآيات فقط)
function overlayBarHTML() {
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
  S.lesson = { ref: it, i: 0 }; S.quran = null; closeModal(); render(); setupCanvas(); applyAuto();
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
function closeOverlay() { S.lesson = null; S.quran = null; S.slideshow = false; clearInterval(autoIv); render(); setupCanvas(); }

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
  if (a === 'settings') return openSettings();
  if (a === 'slideshow') return enterSlideshow();
  if (a === 'slideshow-exit') return exitSlideshow();
  if (a.startsWith('set:') || a.startsWith('set-tab:')) return settingsAct(a);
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
  if (k === 'settings') return openSettings();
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

// ------------------------- مؤقّت الحصة -------------------------
let tickIv = null, autoIv = null;
function timerMs() { return S.timer.base + (S.timer.on && S.timer.running ? Date.now() - S.timer.start : 0); }
function fmtTimer() { const s = Math.floor(timerMs() / 1000); const m = Math.floor(s / 60); return toArEast(String(m).padStart(2, '0')) + ':' + toArEast(String(s % 60).padStart(2, '0')); }
function startTick() {
  clearInterval(tickIv);
  tickIv = setInterval(() => {
    const el = document.getElementById('sb2-timer');
    if (!el || !S || !document.querySelector('.sb2-screen')) { clearInterval(tickIv); return; }
    el.textContent = '⏱️ ' + fmtTimer();
  }, 1000);
}
function timerToggle() {
  if (!S.timer.on || !S.timer.running) { S.timer.on = true; S.timer.running = true; S.timer.start = Date.now(); startTick(); }
  else { S.timer.base += Date.now() - S.timer.start; S.timer.running = false; }
  render(); setupCanvas();
}
function timerReset() { S.timer = { on: false, base: 0, start: 0, running: false }; clearInterval(tickIv); render(); setupCanvas(); }

// ------------------------- الانتقال التلقائي -------------------------
function applyAuto() {
  clearInterval(autoIv);
  if (S.autoPlay && S.lesson) {
    autoIv = setInterval(() => {
      if (!S || !S.lesson || !document.querySelector('.sb2-screen')) { clearInterval(autoIv); return; }
      if (S.lesson.i >= slideCount() - 1) { clearInterval(autoIv); S.autoPlay = false; return; }
      lessonNav(1);
    }, Math.max(2, S.transSpeed) * 1000);
  }
}

// ------------------------- وضع عرض الشرائح بملء الشاشة -------------------------
function enterSlideshow() {
  if (!S.lesson) { toast('اجلب درسًا أولًا لعرضه 📚'); return; }
  S.slideshow = true; S.hideTools = true; render(); setupCanvas();
  const el = document.querySelector('.sb2-screen'); if (!document.fullscreenElement) el?.requestFullscreen?.().catch(() => {});
}
function exitSlideshow() {
  S.slideshow = false; S.hideTools = false; render(); setupCanvas();
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
}

// ------------------------- تصدير الدرس -------------------------
function exportLesson() {
  if (!S.lesson) { saveImage(); return; }
  const r = S.lesson.ref;
  const txt = r.title + '\n' + '='.repeat(r.title.length) + '\n\n'
    + r.slides.map((s, i) => `(${i + 1}) ${s.title || ''}\n${s.text || ''}`).join('\n\n');
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
    a.download = (r.title || 'الدرس') + '.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('📤 تم تصدير الدرس');
  } catch { toast('تعذّر التصدير'); }
}

// ------------------------- مركز الإعدادات الشاملة -------------------------
const SET_TABS = [
  ['board', '🧰 السبّورة'], ['arabic', '🅰️ العربية'], ['present', '🖥️ العرض'], ['backup', '💾 النسخ'],
];
function settingsBody() {
  const tab = S.setTab || 'board';
  const tabs = SET_TABS.map(([k, t]) => `<button class="sb2-stab${tab === k ? ' on' : ''}" data-sb="set-tab:${k}">${t}</button>`).join('');
  let body = '';
  if (tab === 'board') {
    const styles = Object.entries(BG_NAMES).map(([k, n]) => `<button class="sb2-schip${S.bg === k ? ' on' : ''}" data-sb="set:bg:${k}">${esc(n)}</button>`).join('');
    body = `<div class="sb2-srow"><label>نمط السبّورة</label><div class="sb2-schips">${styles}</div></div>
      <div class="sb2-srow"><label>الأشرطة</label><button class="sb2-sbtn" data-sb="set:hide">${S.hideTools ? '👁️ إظهار الأشرطة' : '🙈 إخفاء الأشرطة'}</button></div>
      <div class="sb2-srow"><label>ملء الشاشة</label><button class="sb2-sbtn" data-sb="set:present">⛶ تبديل ملء الشاشة</button></div>`;
  } else if (tab === 'arabic') {
    body = `<div class="sb2-srow"><label>شرح العربية</label><button class="sb2-sbtn" data-sb="set:arabic">🅰️ افتح وضع شرح العربية</button></div>
      <div class="sb2-srow"><label>تلوين الحروف والمدود</label><button class="sb2-sbtn" data-sb="set:wordlab">🎨 افتح مسرح الكلمات</button></div>
      <div class="sb2-srow"><label>الصوت التلقائي</label><button class="sb2-sbtn${!S.muted ? ' act' : ''}" data-sb="set:mute">${S.muted ? '🔇 مكتوم (شغّل)' : '🔊 مُفعّل'}</button></div>
      <div class="sb2-srow"><label>نطق نص الشريحة</label><button class="sb2-sbtn" data-sb="set:speak">🗣️ انطق الشريحة الحالية</button></div>`;
  } else if (tab === 'present') {
    body = `<div class="sb2-srow"><label>سرعة الانتقال <b>${toArEast(S.transSpeed)} ث</b></label><input type="range" min="2" max="15" value="${S.transSpeed}" class="sb2-slider" data-sb="speed"></div>
      <div class="sb2-srow"><label>التبديل</label><button class="sb2-sbtn${S.autoPlay ? ' act' : ''}" data-sb="set:auto">${S.autoPlay ? '🔁 تلقائي (مُفعّل)' : '✋ يدوي'}</button></div>
      <div class="sb2-srow"><label>مؤقّت الحصة <b>${fmtTimer()}</b></label><div class="sb2-sinline"><button class="sb2-sbtn" data-sb="set:timer">${S.timer.running ? '⏸️ إيقاف' : '▶️ تشغيل'}</button><button class="sb2-sbtn" data-sb="set:timer-reset">↺ تصفير</button></div></div>
      <div class="sb2-srow"><label>عرض الشرائح</label><button class="sb2-sbtn" data-sb="set:slideshow">⛶ ابدأ عرض الشرائح</button></div>`;
  } else {
    body = `<div class="sb2-srow"><label>لقطة شريحة</label><button class="sb2-sbtn" data-sb="set:save">📸 حفظ صورة السبّورة</button></div>
      <div class="sb2-srow"><label>تصدير الدرس</label><button class="sb2-sbtn" data-sb="set:export">📤 تصدير نص الدرس</button></div>
      <div class="sb2-srow"><label>مسح السبّورة</label><button class="sb2-sbtn red" data-sb="set:clear">🧹 مسح وبدء صفحة جديدة</button></div>`;
  }
  return `<div class="sb2-stabs">${tabs}</div><div class="sb2-sbody">${body}</div>`;
}
function openSettings() { S.setTab = S.setTab || 'board'; openModal('⚙️ الإعدادات الشاملة', settingsBody()); }
function refreshSettings() { const b = document.querySelector('#sb2-modal .sb2-modalbody'); if (b) b.innerHTML = settingsBody(); }
function settingsAct(a) {
  if (a.startsWith('set-tab:')) { S.setTab = a.slice(8); return refreshSettings(); }
  const k = a.slice(4); // بعد "set:"
  if (k.startsWith('bg:')) { S.bg = k.slice(3); toast('🎨 نمط السبّورة: ' + BG_NAMES[S.bg]); render(); setupCanvas(); return refreshSettings(); }
  if (k === 'hide') { S.hideTools = !S.hideTools; render(); setupCanvas(); return refreshSettings(); }
  if (k === 'present') return act('present');
  if (k === 'arabic') { closeModal(); return openArabicMode(); }
  if (k === 'wordlab') { closeModal(); location.hash = '#wordlab'; return; }
  if (k === 'mute') { S.muted = !S.muted; render(); setupCanvas(); return refreshSettings(); }
  if (k === 'speak') { if (S.lesson) speak((S.lesson.ref.slides[S.lesson.i] || {}).text || ''); else toast('اجلب درسًا أولًا 📚'); return; }
  if (k === 'auto') { S.autoPlay = !S.autoPlay; applyAuto(); return refreshSettings(); }
  if (k === 'timer') { timerToggle(); return refreshSettings(); }
  if (k === 'timer-reset') { timerReset(); return refreshSettings(); }
  if (k === 'slideshow') { closeModal(); return enterSlideshow(); }
  if (k === 'save') return saveImage();
  if (k === 'export') return exportLesson();
  if (k === 'clear') { if (S.strokes.length && !confirm('مسح السبّورة والبدء بصفحة جديدة؟')) return; S.strokes = []; S.redo = []; repaint(); toast('📄 صفحة جديدة'); closeModal(); return; }
}

let bound = false;
export function _bindSboard() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => { if (!S || !document.querySelector('.sb2-screen,#sb2-modal')) return; const el = e.target.closest('[data-sb]'); if (!el) return; const a = el.dataset.sb; if (a && a !== 'slider' && a !== 'speed') act(a); });
  document.addEventListener('input', (e) => {
    if (!S) return;
    const sl = e.target.closest('[data-sb="slider"]');
    if (sl) { S.width = +sl.value; const b = document.querySelector('.sb2-zoom b'); if (b) b.textContent = S.width + 'px'; return; }
    const sp = e.target.closest('[data-sb="speed"]');
    if (sp) { S.transSpeed = +sp.value; const lab = sp.previousElementSibling?.querySelector('b'); if (lab) lab.textContent = toArEast(S.transSpeed) + ' ث'; applyAuto(); }
  });
}
_bindSboard();
