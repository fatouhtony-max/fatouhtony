// ================================================================
// وضعُ شرحِ اللغة العربية داخل السبّورة — وحدةٌ مستقلةٌ تُفتَحُ وتُغلَق
// فروع: النحو · البلاغة والنصوص · الإملاء. RTL · داكنٌ مريح.
// لا تمسُّ أيَّ ميزةٍ في السبّورة؛ تُعرَضُ كطبقةٍ فوقها وتُزال بالإغلاق.
// ================================================================
import { esc } from './ui.js';

// نظامُ ألوانِ الحالات الإعرابية (ثابت)
const IRAB = [
  { k: 'rof', label: 'رفع', color: '#22c55e' },
  { k: 'nasb', label: 'نصب', color: '#ef4444' },
  { k: 'jar', label: 'جر', color: '#38bdf8' },
  { k: 'jazm', label: 'جزم', color: '#f59e0b' },
];
const STAGES = [
  { t: 'المدخل', d: '٣–٥ دقائق' },
  { t: 'البناء', d: '١٠–١٥ دقيقة' },
  { t: 'التثبيت', d: '١٠ دقائق' },
  { t: 'الختام', d: '٣ دقائق' },
];
const BRANCHES = { nahw: 'النحو', balagha: 'البلاغة والنصوص', imla: 'الإملاء' };

let AR = null;

export function openArabicMode() {
  let o = document.getElementById('ba-screen');
  if (!o) { o = document.createElement('div'); o.id = 'ba-screen'; o.className = 'ba-screen'; document.body.appendChild(o); }
  AR = { branch: 'nahw', stage: 0, summaryOnly: false, showTimer: false, showErrors: false,
    fields: {}, errors: loadErrors(), timer: { left: 180, running: false, iv: null } };
  render();
}
export function closeArabicMode() {
  if (AR && AR.timer.iv) clearInterval(AR.timer.iv);
  const o = document.getElementById('ba-screen'); if (o) o.remove(); AR = null;
}

const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

// حفظُ/استعادةُ الحقول القابلة للتحرير بين عمليات إعادة الرسم
function capture() { document.querySelectorAll('#ba-screen [data-k]').forEach((el) => { AR.fields[el.dataset.k] = el.innerHTML; }); }
function field(k, ph, cls) { return `<div class="ba-edit ${cls || ''}" data-k="${k}" contenteditable="true" data-ph="${esc(ph)}">${AR.fields[k] || ''}</div>`; }

// ---------------- القوالب حسب الفرع ----------------
function middleHTML() {
  if (AR.branch === 'nahw') {
    return `<div class="ba-coloring">
        <span class="ba-lbl">الجملةُ النموذجية (حدِّد كلمةً ثم اختر لونَ حالتِها):</span>
        ${field('nahw_sent', 'اكتب الجملةَ النموذجية هنا…', 'big')}
        <div class="ba-colbtns">${IRAB.map((x) => `<button class="ba-col" data-ba="tag:${x.color}" style="--c:${x.color}">${x.label}</button>`).join('')}
          <button class="ba-col clear" data-ba="tag:clear">مسح اللون</button></div>
      </div>
      <div class="ba-steps">
        <div><span class="ba-lbl">١) تفكيكُ الأركان</span>${field('nahw_parts', 'المبتدأ/الفاعل، الخبر/المفعول…')}</div>
        <div><span class="ba-lbl">٢) استنتاجُ القاعدة</span>${field('nahw_rule', 'نستنتجُ أنَّ…')}</div>
        <div><span class="ba-lbl">٣) إعرابٌ تشاركي</span>${field('nahw_irab', 'أعرِبوا معًا…')}</div>
      </div>`;
  }
  if (AR.branch === 'balagha') {
    return `<div class="ba-tbl">
        <div class="ba-tbl-h"><span>اللفظ</span><span>المعنى</span><span>الإيحاء / الأثر الفني</span></div>
        ${[0, 1, 2].map((r) => `<div class="ba-tbl-r">${field('bal_w' + r, 'اللفظ')}${field('bal_m' + r, 'المعنى')}${field('bal_e' + r, 'الأثر')}</div>`).join('')}
      </div>
      <div><span class="ba-lbl">الصورةُ البيانية / الفكرة</span>${field('bal_idea', 'تشبيه/استعارة/كناية… وبيانُ جمالِها', 'big')}</div>`;
  }
  // imla
  return `<div class="ba-compare">
      <div class="ba-wrong"><span class="ba-lbl">الخطأُ الشائع ✗</span>${field('imla_wrong', 'الرسمُ الخاطئ', 'big')}</div>
      <div class="ba-right"><span class="ba-lbl">الصواب ✓</span>${field('imla_right', 'الرسمُ الصحيح', 'big')}</div>
    </div>
    <div class="ba-why"><span class="ba-lbl">سببُ الرسم + الحرفُ المستهدف</span>${field('imla_why', 'نوضّحُ سببَ الرسمِ ونحدّدُ الحرف…')}
      <div class="ba-markbtns"><button class="ba-col" data-ba="mark:circle">⭕ تطويقُ الحرف</button><button class="ba-col" data-ba="mark:under">﹍ خطٌّ سفلي</button></div>
    </div>`;
}

function render() {
  const o = document.getElementById('ba-screen'); if (!o) return;
  if (AR.summaryOnly) { renderSummary(o); return; }
  o.innerHTML = `
    <div class="ba-stages">
      ${STAGES.map((s, i) => `<button class="ba-stage${i === AR.stage ? ' on' : ''}" data-ba="stage:${i}"><b>${esc(s.t)}</b><small>${esc(s.d)}</small></button>`).join('')}
    </div>
    <div class="ba-branchbar">
      ${Object.entries(BRANCHES).map(([k, v]) => `<button class="ba-branch${AR.branch === k ? ' on' : ''}" data-ba="branch:${k}">${esc(v)}</button>`).join('')}
      <span class="ba-title-main">🅰️ وضعُ شرحِ اللغة العربية</span>
    </div>

    <div class="ba-grid">
      <section class="ba-col-r">
        <h4>العنوانُ والتمهيد</h4>
        <span class="ba-lbl">عنوانُ الدرس</span>${field('title', 'مثال: الجملة الاسمية', 'ttl')}
        <span class="ba-lbl">سؤالٌ مفتاحي</span>${field('key', 'سؤالٌ قصيرٌ يفتحُ الدرس…')}
        <span class="ba-lbl">تمهيدٌ من واقع الطالب</span>${field('intro', 'اربط الدرسَ بموقفٍ يعيشُه الطالب…')}
      </section>

      <section class="ba-col-m">
        <h4>القاعدة / الفكرةُ الأساسية</h4>
        ${middleHTML()}
      </section>

      <section class="ba-col-l">
        <h4>التطبيقُ والملخّص</h4>
        <span class="ba-lbl">مثالٌ محلولٌ خطوةً بخطوة</span>${field('solved', '١) … ٢) … ٣) …')}
        <div class="ba-alert"><span class="ba-lbl">⚠️ تنبيهاتٌ وأخطاءٌ شائعة</span>${field('alerts', 'احذر من…')}</div>
        <span class="ba-lbl">سؤالٌ ختاميٌّ سريع</span>${field('closeq', 'سؤالٌ يقيسُ الفهم…')}
        <span class="ba-lbl">الخلاصة (سطران)</span>${field('summary', 'القاعدةُ في جملتين…')}
      </section>
    </div>

    ${AR.showTimer ? timerPanel() : ''}
    ${AR.showErrors ? errorsPanel() : ''}

    <div class="ba-fab">
      <button class="ba-fb" data-ba="timer" title="مؤقت">⏱️</button>
      <button class="ba-fb" data-ba="errors" title="بنك الأخطاء">⚠️</button>
      <button class="ba-fb" data-ba="summary" title="عرض الخلاصة فقط">📄</button>
      <button class="ba-fb" data-ba="img" title="حفظ صورة">💾</button>
      <button class="ba-fb red" data-ba="close" title="إغلاق الوضع">✕</button>
    </div>`;
  updateTimerDisplay();
}

function renderSummary(o) {
  o.innerHTML = `<div class="ba-sumview">
    <h2>${esc(txt('title') || 'خلاصةُ الدرس')}</h2>
    <p class="ba-sumbig">${esc(txt('summary') || txt('nahw_rule') || '—')}</p>
    <p class="ba-sumq">❓ ${esc(txt('closeq') || '')}</p>
    <div class="ba-fab">
      <button class="ba-fb" data-ba="img" title="حفظ صورة">💾</button>
      <button class="ba-fb" data-ba="summary" title="رجوع">↩️</button>
      <button class="ba-fb red" data-ba="close" title="إغلاق">✕</button>
    </div>
  </div>`;
}
function txt(k) { const t = document.createElement('div'); t.innerHTML = AR.fields[k] || ''; return t.textContent.trim(); }

// ---------------- المؤقت ----------------
function timerPanel() {
  return `<div class="ba-panel ba-timer">
    <h4>⏱️ مؤقّتُ التمرين</h4>
    <div class="ba-clock" id="ba-clock">٠٣:٠٠</div>
    <div class="ba-trow"><button class="ba-col" data-ba="t-dec">−دقيقة</button><button class="ba-col" data-ba="t-inc">+دقيقة</button></div>
    <div class="ba-trow"><button class="ba-col go" data-ba="t-toggle">${AR.timer.running ? 'إيقاف' : 'بدء'}</button><button class="ba-col" data-ba="t-reset">تصفير</button></div>
  </div>`;
}
function updateTimerDisplay() {
  const el = document.getElementById('ba-clock'); if (!el) return;
  const m = Math.floor(AR.timer.left / 60), s = AR.timer.left % 60;
  el.textContent = ar(String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
}
function timerToggle() {
  AR.timer.running = !AR.timer.running;
  if (AR.timer.running) {
    AR.timer.iv = setInterval(() => {
      if (AR.timer.left > 0) { AR.timer.left--; updateTimerDisplay(); }
      else { clearInterval(AR.timer.iv); AR.timer.running = false; beep(); const b = document.querySelector('[data-ba="t-toggle"]'); if (b) b.textContent = 'بدء'; }
    }, 1000);
  } else if (AR.timer.iv) clearInterval(AR.timer.iv);
  const b = document.querySelector('[data-ba="t-toggle"]'); if (b) b.textContent = AR.timer.running ? 'إيقاف' : 'بدء';
}
function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); const o = a.createOscillator(); o.connect(a.destination); o.frequency.value = 660; o.start(); setTimeout(() => { o.stop(); a.close(); }, 300); } catch { /* تجاهل */ } }

// ---------------- بنك الأخطاء المتكررة ----------------
function loadErrors() { try { return JSON.parse(localStorage.getItem('ba_errors') || '[]'); } catch { return []; } }
function saveErrors() { try { localStorage.setItem('ba_errors', JSON.stringify(AR.errors.slice(-100))); } catch { /* تجاهل */ } }
function errorsPanel() {
  const list = AR.errors.length ? AR.errors.map((e, i) => `<li>${esc(e)} <button class="ba-del" data-ba="e-del:${i}">✕</button></li>`).join('') : '<li class="ba-empty">لا أخطاءَ مسجّلة بعد.</li>';
  return `<div class="ba-panel ba-errors">
    <h4>⚠️ بنكُ الأخطاء المتكررة</h4>
    <ul class="ba-elist">${list}</ul>
    <div class="ba-erow"><input type="text" id="ba-ein" placeholder="سجّل خطأً شائعًا…"><button class="ba-col go" data-ba="e-add">إضافة</button></div>
  </div>`;
}

// ---------------- تلوين الإعراب / تمييز الحرف ----------------
function tagColor(color) {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount || sel.isCollapsed) { flash('حدِّد الكلمةَ أولًا'); return; }
  const r = sel.getRangeAt(0);
  if (color === 'clear') { const span = r.commonAncestorContainer.parentElement; if (span && span.classList && span.classList.contains('ba-tag')) { span.replaceWith(...span.childNodes); } sel.removeAllRanges(); return; }
  const span = document.createElement('span'); span.className = 'ba-tag'; span.style.color = color;
  try { r.surroundContents(span); } catch { span.appendChild(r.extractContents()); r.insertNode(span); }
  sel.removeAllRanges();
}
function markSel(kind) {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount || sel.isCollapsed) { flash('حدِّد الحرفَ أولًا'); return; }
  const r = sel.getRangeAt(0); const span = document.createElement('span');
  span.className = kind === 'circle' ? 'ba-mark-circle' : 'ba-mark-under';
  try { r.surroundContents(span); } catch { span.appendChild(r.extractContents()); r.insertNode(span); }
  sel.removeAllRanges();
}

// ---------------- حفظُ الخلاصة كصورة (كانفس — يعمل دون إنترنت) ----------------
function saveImage() {
  try {
    const W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#12306a'; x.fillRect(0, 0, W, 10);
    x.direction = 'rtl'; x.textAlign = 'right'; const R = W - 70;
    x.fillStyle = '#e0c060'; x.font = 'bold 54px Cairo, Tahoma, sans-serif';
    x.fillText(txt('title') || 'خلاصةُ الدرس', R, 120);
    x.fillStyle = '#fff'; x.font = '40px Cairo, Tahoma, sans-serif';
    wrap(x, txt('summary') || txt('nahw_rule') || '', R, 220, W - 140, 58);
    x.fillStyle = '#9fb0d8'; x.font = '34px Cairo, Tahoma, sans-serif';
    const q = txt('closeq'); if (q) wrap(x, '❓ ' + q, R, 500, W - 140, 46);
    x.fillStyle = '#5c6b90'; x.font = '26px Cairo, sans-serif';
    x.fillText('منصّة الامتياز لتعليم اللغة العربية', R, H - 36);
    const a = document.createElement('a'); a.download = 'خلاصة-الدرس.png'; a.href = c.toDataURL('image/png'); a.click();
    flash('💾 تم حفظ صورة الخلاصة');
  } catch { flash('تعذّر الحفظ'); }
}
function wrap(x, text, right, top, maxW, lh) {
  const words = String(text).split(/\s+/); let line = '', y = top;
  for (const w of words) { const test = line ? line + ' ' + w : w; if (x.measureText(test).width > maxW && line) { x.fillText(line, right, y); line = w; y += lh; } else line = test; }
  if (line) x.fillText(line, right, y);
}

function flash(msg) {
  let t = document.getElementById('ba-flash');
  if (!t) { t = document.createElement('div'); t.id = 'ba-flash'; t.className = 'ba-flash'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(flash._t); flash._t = setTimeout(() => t.classList.remove('show'), 1700);
}

// ---------------- الأحداث ----------------
function act(a) {
  if (a === 'close') return closeArabicMode();
  if (a.startsWith('branch:')) { capture(); AR.branch = a.slice(7); return render(); }
  if (a.startsWith('stage:')) { capture(); AR.stage = +a.slice(6); return render(); }
  if (a === 'summary') { capture(); AR.summaryOnly = !AR.summaryOnly; return render(); }
  if (a === 'img') return saveImage();
  if (a === 'timer') { capture(); AR.showTimer = !AR.showTimer; return render(); }
  if (a === 'errors') { capture(); AR.showErrors = !AR.showErrors; return render(); }
  if (a.startsWith('tag:')) return tagColor(a.slice(4));
  if (a.startsWith('mark:')) return markSel(a.slice(5));
  if (a === 't-inc') { AR.timer.left += 60; return updateTimerDisplay(); }
  if (a === 't-dec') { AR.timer.left = Math.max(0, AR.timer.left - 60); return updateTimerDisplay(); }
  if (a === 't-toggle') return timerToggle();
  if (a === 't-reset') { if (AR.timer.iv) clearInterval(AR.timer.iv); AR.timer.running = false; AR.timer.left = 180; capture(); return render(); }
  if (a === 'e-add') { const inp = document.getElementById('ba-ein'); if (inp && inp.value.trim()) { AR.errors.push(inp.value.trim()); saveErrors(); capture(); render(); } return; }
  if (a.startsWith('e-del:')) { AR.errors.splice(+a.slice(6), 1); saveErrors(); capture(); return render(); }
}

let bound = false;
export function _bindBoardArabic() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!document.getElementById('ba-screen')) return;
    const el = e.target.closest('[data-ba]'); if (!el) return;
    e.preventDefault(); act(el.dataset.ba);
  });
  document.addEventListener('keydown', (e) => {
    if (!document.getElementById('ba-screen')) return;
    if (e.key === 'Escape' && e.target.tagName !== 'INPUT' && !e.target.isContentEditable) closeArabicMode();
    if (e.key === 'Enter' && e.target.id === 'ba-ein') act('e-add');
  });
}
_bindBoardArabic();
