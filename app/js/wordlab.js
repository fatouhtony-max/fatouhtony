// ================================================================
// مسرحُ الكلمات: تلوينُ الحروف داخلَ الكلمة (أل التعريف + التاء المربوطة)
// باستخدام CSS Custom Highlight API مع بديلٍ بالـspans عند عدم توفّره.
// شبكةُ كروتٍ (٣×٢) + نطقٌ صوتي + زرُّ إبراز الميزة + تنقّل. مسار: /wordlab
// ================================================================
import { esc } from './ui.js';

const app = document.getElementById('app');
const PER = 6; // كروت لكل صفحة (٣×٢)

// الحروفُ الشمسية (تُدغَمُ فيها لامُ التعريف)
const SHAMS = new Set('تثدذرزسشصضطظلن');

// بنكُ الكلمات: تاءٌ مربوطة + لامٌ قمرية + لامٌ شمسية
const WORDS = [
  'مَدْرَسَةٌ', 'شَجَرَةٌ', 'زَهْرَةٌ', 'حَدِيقَةٌ', 'تُفَّاحَةٌ', 'سَبُّورَةٌ',
  'القَمَرُ', 'الكِتَابُ', 'البَيْتُ', 'العِلْمُ', 'الوَلَدُ', 'الجَمَلُ',
  'الشَّمْسُ', 'النُّورُ', 'الرَّجُلُ', 'السَّمَاءُ', 'الدَّرْسُ', 'التِّلْمِيذُ',
];

let EXTRA = [];          // كلماتُ المعلّم المضافة
let LIST = [...WORDS];   // القائمةُ الفعلية (الأساسية + المضافة)
function loadExtra() { try { const a = JSON.parse(localStorage.getItem('wordlab_custom') || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } }
function saveExtra() { try { localStorage.setItem('wordlab_custom', JSON.stringify(EXTRA.slice(-60))); } catch { /* تجاهل */ } }

let S = null;
let redHL = null, blueHL = null;
const hasHL = typeof Highlight !== 'undefined' && typeof CSS !== 'undefined' && CSS.highlights;

// ---------- أدوات لغوية ----------
function stripMarks(s) { return s.replace(/[\u064B-\u0652\u0670\u0640]/g, ''); }
function letters(word) { return [...word.matchAll(/\P{M}\p{M}*/gu)]; }
function feature(word) {
  const bare = stripMarks(word);
  if (bare.endsWith('ة')) return { type: 'ta', label: 'تاء مربوطة' };
  if (/^ال/.test(bare) && bare.length > 2) return SHAMS.has(bare[2]) ? { type: 'shams', label: 'لام شمسية' } : { type: 'qamar', label: 'لام قمرية' };
  return { type: 'none', label: 'الكلمة' };
}

// ---------- الصفحة ----------
export function wordLabPage() {
  document.documentElement.classList.add('dashmode', 'immersive');
  if (hasHL) {
    redHL = redHL || new Highlight(); blueHL = blueHL || new Highlight();
    CSS.highlights.set('wl-red', redHL); CSS.highlights.set('wl-blue', blueHL);
  }
  EXTRA = loadExtra(); LIST = [...WORDS, ...EXTRA];
  S = { page: 0, on: {} }; // on[idx] = الإبراز مفعّل لهذا الكرت
  LIST.forEach((_, i) => { S.on[i] = true; });
  render();
}

function render() {
  const start = S.page * PER;
  const slice = LIST.map((w, i) => ({ w, i })).slice(start, start + PER);
  const pages = Math.ceil(LIST.length / PER);
  const cards = slice.map(({ w, i }) => {
    const f = feature(w);
    return `<div class="wl-card" data-wl-card="${i}">
      <div class="wl-word" id="wl-w-${i}" data-on="${S.on[i] ? 1 : 0}">${esc(w)}</div>
      <div class="wl-tools">
        <button class="wl-b" data-wl="say:${i}" title="استمع">🔊</button>
        <button class="wl-b feat${S.on[i] ? ' on' : ''}" data-wl="toggle:${i}">${esc(f.label)}</button>
      </div>
    </div>`;
  }).join('');

  app.innerHTML = `<div class="wl-screen">
    <div class="wl-top">
      <a class="wl-back" href="/#learn" data-link>⟵ الرئيسية</a>
      <div class="wl-title">🎨 مسرحُ الكلمات — تلوينُ أل التعريف والتاء المربوطة</div>
      <button class="wl-add" data-wl="add">➕ أضف كلماتي</button>
      <div class="wl-legend"><span class="lg red">اللام / التاء</span><span class="lg blue">الألف</span></div>
    </div>
    <button class="wl-arrow next" data-wl="prev" title="السابق" ${S.page === 0 ? 'disabled' : ''}>⟶</button>
    <div class="wl-grid">${cards}</div>
    <button class="wl-arrow prev" data-wl="next" title="التالي" ${S.page >= pages - 1 ? 'disabled' : ''}>⟵</button>
    <div class="wl-pager">${toAr(S.page + 1)} / ${toAr(pages)}</div>
  </div>`;
  requestAnimationFrame(paintAll);
}

function toAr(n) { return String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }

// ---------- التلوين ----------
function paintAll() {
  if (hasHL) { redHL.clear(); blueHL.clear(); }
  document.querySelectorAll('.wl-word').forEach((el) => paintWord(el));
}

function paintWord(el) {
  const i = +el.id.replace('wl-w-', '');
  const word = LIST[i];
  const bare = stripMarks(word);
  const on = S.on[i];

  if (!hasHL) {
    // البديل: تغليفُ الحروف بـspans
    el.innerHTML = on ? spanHTML(word, bare) : esc(word);
    return;
  }
  // المسارُ الأساسي: Highlight API على عقدةٍ نصّيةٍ خالصة
  el.textContent = word;
  if (!on) return;
  const node = el.firstChild; if (!node) return;
  const ls = letters(word);
  const mark = (hl, s, e) => { const r = new Range(); r.setStart(node, s); r.setEnd(node, e); hl.add(r); };
  const last = ls.at(-1);
  if (last && stripMarks(last[0]).startsWith('ة')) mark(redHL, last.index, word.length);
  if (/^ا\p{M}*ل/u.test(word) && ls.length > 2) {
    mark(blueHL, 0, ls[1].index);            // الألف
    mark(redHL, ls[1].index, ls[2].index);   // اللام
  }
}

// بديلُ الـspans (عند غيابِ الـAPI)
function spanHTML(word, bare) {
  const ls = letters(word);
  const last = ls.at(-1);
  let html = '';
  if (last && stripMarks(last[0]).startsWith('ة')) {
    html = esc(word.slice(0, last.index)) + `<span class="wl-red">${esc(word.slice(last.index))}</span>`;
    return html;
  }
  if (/^ا\p{M}*ل/u.test(word) && ls.length > 2) {
    const a = word.slice(0, ls[1].index), l = word.slice(ls[1].index, ls[2].index), rest = word.slice(ls[2].index);
    return `<span class="wl-blue">${esc(a)}</span><span class="wl-red">${esc(l)}</span>${esc(rest)}`;
  }
  return esc(word);
}

// ---------- النطق ----------
function speak(t) { try { const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'ar-SA'; u.rate = 0.8; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }

// ---------- الأحداث ----------
let bound = false;
export function _bindWordLab() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!document.querySelector('.wl-screen')) return;
    const el = e.target.closest('[data-wl]'); if (!el) return;
    const a = el.dataset.wl;
    if (a === 'next') { const pages = Math.ceil(LIST.length / PER); if (S.page < pages - 1) { S.page++; render(); } return; }
    if (a === 'prev') { if (S.page > 0) { S.page--; render(); } return; }
    if (a.startsWith('say:')) return speak(LIST[+a.slice(4)]);
    if (a.startsWith('toggle:')) { const i = +a.slice(7); S.on[i] = !S.on[i]; render(); return; }
    if (a === 'add') return openAdd();
    if (a === 'add-save') return saveAdd();
    if (a === 'add-close') return closeAdd();
  });
}
_bindWordLab();

// ---------- إضافة كلمات المعلّم ----------
function openAdd() {
  let m = document.getElementById('wl-modal');
  if (!m) { m = document.createElement('div'); m.id = 'wl-modal'; m.className = 'wl-modal'; document.body.appendChild(m); }
  m.innerHTML = `<div class="wl-modalbox">
    <div class="wl-modalhead"><b>➕ أضف كلماتك</b><button class="wl-b" data-wl="add-close">✕</button></div>
    <div class="wl-modalbody">
      <p class="wl-hint">اكتب كلمةً في كل سطر (مع التشكيل إن أمكن). سيُلوَّن فيها «أل» التعريف والتاء المربوطة تلقائيًا.</p>
      <textarea id="wl-ta" rows="6" placeholder="مِظَلَّةٌ&#10;المِفْتَاحُ&#10;الشَّجَرَةُ">${EXTRA.join('\n')}</textarea>
      <button class="wl-b feat on" data-wl="add-save">💾 حفظ وعرض</button>
    </div>
  </div>`;
}
function closeAdd() { const m = document.getElementById('wl-modal'); if (m) m.remove(); }
function saveAdd() {
  const ta = document.getElementById('wl-ta'); if (!ta) return;
  EXTRA = ta.value.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 60);
  saveExtra(); closeAdd(); wordLabPage();
}
