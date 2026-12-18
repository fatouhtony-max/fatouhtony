// ================================================================
// السبّورة الذكية المزدوجة للأطفال — تطبيق الصور المرجعية
// شاشة مقسومة/بطاقات ملوّنة بشخصيات وكلمات مُشكّلة بإيموجي،
// تحدّي نطق ونجوم، قلم ألوان على السبّورة، إضافة كلمة، تصدير،
// سبّورة إضافية منفصلة. البيانات في SMART_LESSONS (سهلة التوسعة).
// ================================================================

export const SMART_LESSONS = {
  lam: {
    title: 'السبّورة الذكية المزدوجة — درس مقارنة: اللام الشمسية واللام القمرية', emoji: '☀️🌙',
    panels: [
      { title: 'عائلة اللام الشمسيّة', tag: 'السبّورة 1', c: '#e0a30a', char: '☀️', big: 'الشَّمْسُ',
        rule: 'الـ + شَمْس = الشَّمْس', note: 'اللام تُكْتَب ولا تُنْطَق!',
        tiles: ['ت', 'ث', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ل', 'ن'],
        challenge: 'اقْرَأ: الشَّجَرة - الصَّيّاد - النَّجْم', say: 'الشجرة الصياد النجم', stars: 10 },
      { title: 'عائلة اللام القمريّة', tag: 'السبّورة 2', c: '#3b82f6', char: '🌙', big: 'القَمَرُ',
        rule: 'الـ + قَمَر = القَمَر', note: 'اللام تُكْتَب وتُنْطَق بوضوح!',
        tiles: ['ا', 'ب', 'ج', 'ح', 'خ', 'ع', 'غ', 'ف', 'ق', 'ك', 'م', 'هـ', 'و', 'ي'],
        challenge: 'اقْرَأ: البَابُ - الكِتَابُ - القَلَمُ', say: 'الباب الكتاب القلم', stars: 10 },
    ],
    compare: { label: 'قارن واكتشف ⚖️', pairs: [] },
  },
  mudood: {
    title: 'منصة الامتياز للأطفال — درس المدود الطويلة (الألف، الواو، الياء)', emoji: '🎵',
    panels: [
      { title: 'مدّ بالألف', c: '#e07a2f', char: '🦅', big: 'ا', words: [{ e: '🚪', w: 'بابٌ' }, { e: '🦅', w: 'طائرٌ' }], challenge: 'انطق ومُدّ صوتك: بَا!', say: 'باب طائر', stars: 10 },
      { title: 'مدّ بالواو', c: '#8b5cf6', char: '🦉', big: 'و', words: [{ e: '🐋', w: 'حُوتٌ' }, { e: '🧶', w: 'صُوفٌ' }], challenge: 'ضُمّ شفتيك: حُو!', say: 'حوت صوف', stars: 10 },
      { title: 'مدّ بالياء', c: '#06b6d4', char: '🐬', big: 'ي', words: [{ e: '🐘', w: 'فِيلٌ' }, { e: '🌿', w: 'طِيبٌ' }], challenge: 'ابتسم ومُدّ: فِي!', say: 'فيل طيب', stars: 10 },
    ],
  },
  tanween: {
    title: 'ورشة التنوين العجيب — فتحة، ضمة، كسرة', emoji: '🚂', train: true,
    panels: [
      { title: 'تنوين الضَّم ( ٌ )', c: '#e0a30a', char: '🦁', big: 'بَيْتٌ', note: 'صوت جرس التنوين الخفية!', say: 'بيتٌ', stars: 10 },
      { title: 'تنوين الفَتْح ( ًا )', c: '#22c55e', char: '🦘', big: 'بَيْتًا', note: 'يحتاج عصا الألف لتسنده!', say: 'بيتًا', stars: 10 },
      { title: 'تنوين الكَسْر ( ٍ )', c: '#3b82f6', char: '🐟', big: 'بَيْتٍ', note: 'تحت الحرف بأمان!', say: 'بيتٍ', stars: 10 },
    ],
  },
  harakat: {
    title: 'وضع مقارنة الدرسين — الحركات القصيرة ↔ المدود الطويلة', emoji: '⚖️',
    panels: [
      { title: 'الدرس الأول: الحركات القصيرة', sub: '(الفتحة والضمة والكسرة)', c: '#e05a5a', char: '🧒', big: 'صوت قصير ⏱️',
        words: [{ e: '🐄', w: 'بَ (فَتْحَة): بَقَرة' }, { e: '🗼', w: 'بُ (ضَمَّة): بُرج' }, { e: '👧', w: 'بِ (كَسْرَة): بِنْت' }], challenge: 'نُطقها سريعًا! 🎵', say: 'بقرة برج بنت', stars: 10 },
      { title: 'الدرس الثاني: المدود الطويلة', sub: '(الألف والواو والياء)', c: '#3b82f6', char: '🦅', big: 'صوت طويل 🎵',
        words: [{ e: '🚪', w: 'بَا (مد بالألف): بَاب' }, { e: '🦉', w: 'بُو (مد بالواو): بُومَة' }, { e: '🌍', w: 'بِي (مد بالياء): بِيئَة' }], challenge: 'نَمُدُّ الصوت طويلًا! 🎵', say: 'باب بومة بيئة', stars: 10 },
    ],
    compare: { label: 'المقارنة: حركة قصيرة ↔ مدّ طويل', pairs: [['بَ', 'بَا'], ['بُ', 'بُو'], ['بِ', 'بِي']] },
  },
  shadda: {
    title: 'السبّورة الذكية — الشَّدّة (الحرف المُشدَّد)', emoji: '💥',
    panels: [
      { title: 'بدون شدّة', tag: 'قارن', c: '#38bdf8', char: '🔈', big: 'دَرَسَ', rule: 'حرف واحد خفيف', note: 'نقرأ الحرف مرّة واحدة', words: [{ e: '📖', w: 'دَرَسَ' }, { e: '🚶', w: 'مَشَى' }], challenge: 'اقرأ بخفّة: دَرَسَ', say: 'درس مشى', stars: 10 },
      { title: 'مع الشَّدّة ( ّ )', tag: 'قارن', c: '#e11d48', char: '💥', big: 'دَرَّسَ', rule: 'الشدّة تُضاعف الحرف', note: 'نضغط على الحرف المُشدَّد', words: [{ e: '🍬', w: 'سَكَّر' }, { e: '👵', w: 'جَدّة' }, { e: '🕌', w: 'صَلَّى' }], challenge: 'اضغط الحرف: دَرَّسَ', say: 'سكر جدة صلى', stars: 10 },
    ],
    compare: { label: 'خفيف ↔ مُشدَّد', pairs: [['دَرَسَ', 'دَرَّسَ'], ['كَسَرَ', 'كَسَّرَ']] },
  },
  taa: {
    title: 'السبّورة الذكية — التاء المربوطة والمفتوحة', emoji: '🔤',
    panels: [
      { title: 'التاء المربوطة ( ة )', tag: 'السبّورة 1', c: '#8b5cf6', char: '🌳', big: 'ـة', rule: 'تُنطق «هاء» عند الوقف', note: 'آخر الكلمة: شجرة، فاطمة', words: [{ e: '🌳', w: 'شَجَرة' }, { e: '👧', w: 'فاطِمة' }, { e: '🏫', w: 'مَدرَسة' }], challenge: 'قِف على الهاء: شَجَرهْ', say: 'شجرة فاطمة مدرسة', stars: 10 },
      { title: 'التاء المفتوحة ( ت )', tag: 'السبّورة 2', c: '#16a34a', char: '🏠', big: 'ـت', rule: 'تُنطق «تاء» دائمًا', note: 'بنت، بيت، نبات', words: [{ e: '👧', w: 'بِنت' }, { e: '🏠', w: 'بَيت' }, { e: '🌱', w: 'نَبات' }], challenge: 'انطق التاء: بِنْت', say: 'بنت بيت نبات', stars: 10 },
    ],
    compare: { label: 'مربوطة ↔ مفتوحة', pairs: [['شَجَرة', 'بِنت'], ['فاطِمة', 'بَيت']] },
  },
  hamza: {
    title: 'السبّورة الذكية — همزة الوصل وهمزة القطع', emoji: '✋',
    panels: [
      { title: 'همزة الوصل ( ا )', tag: 'السبّورة 1', c: '#0ea5e9', char: '🔗', big: 'ا', rule: 'تُكتب ألفًا بلا همزة', note: 'تسقط في النطق عند الوصل', tiles: ['اِبن', 'اِسم', 'اِثنان', 'اُكتب'], challenge: 'صِلها: وَابن', say: 'ابن اسم اثنان', stars: 10 },
      { title: 'همزة القطع ( أ / إ )', tag: 'السبّورة 2', c: '#f59e0b', char: '✂️', big: 'أ', rule: 'تُنطق دائمًا', note: 'أحمد، إبراهيم، أُمّ', tiles: ['أَحمَد', 'إبراهيم', 'أُمّ', 'أَكَل'], challenge: 'انطقها: أَحمَد', say: 'أحمد إبراهيم أم', stars: 10 },
    ],
    compare: { label: 'وصل ↔ قطع', pairs: [['اِسم', 'أَكَل'], ['اِبن', 'أُمّ']] },
  },
  huruf: {
    title: 'السبّورة الذكية — الحروف الهجائية', emoji: '🔡',
    panels: [
      { title: 'نصف الحروف الأول', tag: 'أ — ض', c: '#2563eb', char: '🔤', big: 'أ ب ت', rule: 'تعرّف على الحروف', note: 'انطق كل حرف بصوت واضح', tiles: ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض'], challenge: 'انطق: أ ب ت ث', say: 'ألف باء تاء ثاء', stars: 10 },
      { title: 'نصف الحروف الثاني', tag: 'ط — ي', c: '#16a34a', char: '🔡', big: 'ط ظ ع', rule: 'أكمِل الحروف', note: 'انطق كل حرف بصوت واضح', tiles: ['ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي'], challenge: 'انطق: ط ظ ع غ', say: 'طاء ظاء عين غين', stars: 10 },
    ],
  },
  tarqeem: {
    title: 'السبّورة الذكية — علامات الترقيم', emoji: '❓',
    panels: [
      { title: 'الوقف والفصل', tag: 'السبّورة 1', c: '#e0a30a', char: '✋', big: '. ، ؛', rule: 'متى نقف؟', note: 'النقطة ( . ) آخر الجملة، والفاصلة ( ، ) وقفة قصيرة', words: [{ e: '🛑', w: 'نقطة .' }, { e: '⏸️', w: 'فاصلة ،' }, { e: '🔸', w: 'فاصلة منقوطة ؛' }], challenge: 'أين النقطة؟', say: 'نقطة فاصلة فاصلة منقوطة', stars: 10 },
      { title: 'السؤال والتعجّب', tag: 'السبّورة 2', c: '#e11d48', char: '❗', big: '؟ !', rule: 'نبرة الصوت', note: 'الاستفهام ( ؟ ) للسؤال، والتعجّب ( ! ) للانفعال', words: [{ e: '❓', w: 'استفهام ؟' }, { e: '❗', w: 'تعجّب !' }, { e: '💬', w: 'تنصيص «  »' }], challenge: 'اقرأ بنبرة سؤال: هل فهمت؟', say: 'استفهام تعجب تنصيص', stars: 10 },
    ],
  },
};

const LIST = [['lam', 'اللام ☀️🌙'], ['mudood', 'المدود 🎵'], ['tanween', 'التنوين 🚂'], ['harakat', 'المقارنة ⚖️'], ['shadda', 'الشَّدّة 💥'], ['taa', 'التاء 🔤'], ['hamza', 'الهمزة ✋'], ['huruf', 'الحروف 🔡'], ['tarqeem', 'الترقيم ❓']];

let S = null;
const $ = (s, r = document) => r.querySelector(s);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function toArNum(n) { return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
function loadStars() { try { return JSON.parse(localStorage.getItem('imt_smart_stars') || '{}'); } catch { return {}; } }
function saveStars() { try { const a = loadStars(); a[S.id] = S.stars; localStorage.setItem('imt_smart_stars', JSON.stringify(a)); } catch { /* تجاهل */ } }
function loadWords() { try { return JSON.parse(localStorage.getItem('imt_smart_words') || '{}'); } catch { return {}; } }
function saveWords(obj) { try { localStorage.setItem('imt_smart_words', JSON.stringify(obj)); } catch { /* تجاهل */ } }

export function smartBoardPage(id) {
  const key = SMART_LESSONS[id] ? id : 'harakat';
  // كلمات واردة من مكتبة الملفات (زر «للسبّورة») تُضاف لأول بطاقة
  try {
    const pend = JSON.parse(localStorage.getItem('imt_smart_pending') || 'null');
    if (pend && pend.words && pend.words.length) {
      const all = loadWords(); const arr = (all[key] = all[key] || []);
      pend.words.forEach((w, wi) => arr.push({ id: 'p' + Date.now() + wi, panel: 0, w, e: '📄' }));
      saveWords(all); localStorage.removeItem('imt_smart_pending');
    }
  } catch { /* تجاهل */ }
  S = { id: key, L: SMART_LESSONS[key], stars: loadStars()[key] || 0, timer: 0, tick: null, pen: false, color: '#ffd166', extra: false };
  document.documentElement.classList.add('dashmode', 'immersive');
  render();
  clearInterval(S.tick); S.tick = setInterval(() => { S.timer++; const t = $('#sb-time'); if (t) t.textContent = fmt(S.timer); }, 1000);
}
function fmt(s) { const m = Math.floor(s / 60), x = s % 60; return `${toArNum(m)}:${toArNum(String(x).padStart(2, '0'))}`; }

function render() {
  const L = S.L;
  const extraWords = (loadWords()[S.id] || []);
  const app = $('#app');
  app.innerHTML = `<div class="sbrd" style="--n:${L.panels.length}">
    <div class="sbrd-top">
      <a class="sbrd-x" href="/#learn" data-link title="رجوع">✕</a>
      <div class="sbrd-ttl"><b>${L.emoji} ${esc(L.title)}</b></div>
      <div class="sbrd-meta"><span class="sbrd-star">⭐ <b id="sb-stars">${toArNum(S.stars)}</b></span><span class="sbrd-timer">⏱️ <b id="sb-time">${fmt(S.timer)}</b></span><button class="sbrd-mini" id="sb-save">💾 حفظ الشرح</button><button class="sbrd-mini" id="sb-export">📤 تصدير</button><button class="sbrd-mini sb-hot" id="sb-extra">🖊️ السبّورة الإضافية</button></div>
    </div>
    <div class="sbrd-switch">${LIST.map(([k, n]) => `<a class="sbsw${k === S.id ? ' on' : ''}" href="/smart/${k}" data-link>${n}</a>`).join('')}</div>
    <div class="sbrd-stage">
      <canvas class="sbrd-ink" id="sb-ink"></canvas>
      <div class="sbrd-panels${L.compare ? ' has-cmp' : ''}${L.train ? ' train' : ''}">
        ${L.panels.map((p, pi) => panelHTML(p, pi, extraWords.filter((w) => w.panel === pi))).join('')}
        ${L.compare ? cmpHTML(L.compare) : ''}
      </div>
    </div>
    <div class="sbrd-tools">
      <button class="sbt" id="sbt-pen" title="قلم السبّورة">✏️ قلم</button>
      <span class="sbt-colors">${['#ffd166', '#ff6b9d', '#4ad6c8', '#8be04e', '#ffffff'].map((c) => `<button class="sbt-col" data-col="${c}" style="background:${c}" aria-label="لون"></button>`).join('')}</span>
      <button class="sbt" id="sbt-erase" title="ممحاة">🧽 مسح</button>
      <button class="sbt" id="sbt-addword">➕ إضافة كلمة جديدة</button>
      <button class="sbt" id="sbt-challenge">⏱️ تحدّي ٦٠ ثانية</button>
      <button class="sbt" id="sbt-sep">🪟 السبّورة الإضافية المنفصلة</button>
      <button class="sbt" id="sbt-print">🖨️ تصدير للطلاب</button>
    </div>
  </div>`;
  fitInk();
  markPen();
}

function charBadge(p) { return `<span class="sbp-char" style="--c:${p.c}">${p.char}</span>`; }
function panelHTML(p, pi, extra) {
  return `<div class="sbp" style="--c:${p.c}" data-panel="${pi}">
    <div class="sbp-h"><span class="sbp-tag">${p.tag ? esc(p.tag) + ' • ' : ''}${esc(p.title)}</span>${p.sub ? `<span class="sbp-sub">${esc(p.sub)}</span>` : ''}</div>
    <div class="sbp-hero">${charBadge(p)}<span class="sbp-big">${esc(p.big)}</span></div>
    ${p.rule ? `<div class="sbp-rule">${esc(p.rule)}<span class="sbp-note">(${esc(p.note)})</span></div>` : p.note ? `<div class="sbp-rule"><span class="sbp-note">${esc(p.note)}</span></div>` : ''}
    ${p.tiles ? `<div class="sbp-tiles">${p.tiles.map((t) => `<span class="sbp-tile">${esc(t)}</span>`).join('')}</div>` : ''}
    ${p.words ? `<div class="sbp-words">${p.words.map((w) => `<button class="sbp-word" data-say="${esc(w.w)}"><span>${w.e}</span> ${esc(w.w)} 🔊</button>`).join('')}</div>` : ''}
    ${extra.length ? `<div class="sbp-words sbp-extra">${extra.map((w) => `<span class="sbp-xw"><button class="sbp-word" data-say="${esc(w.w)}"><span>${esc(w.e || '✨')}</span> ${esc(w.w)} 🔊</button><button class="sbp-xwb" data-xwedit="${esc(w.id)}" title="تعديل">✎</button><button class="sbp-xwb" data-xwdel="${esc(w.id)}" title="حذف">✕</button></span>`).join('')}</div>` : ''}
    <div class="sbp-foot"><button class="sbp-ch" data-say="${esc(p.say || '')}" data-stars="${p.stars || 5}">🔊 ${esc(p.challenge || 'شرح صوتي')}</button><span class="sbp-plus">+${toArNum(p.stars || 5)} ⭐</span></div>
  </div>`;
}
function cmpHTML(c) {
  return `<div class="sbcmp"><div class="sbcmp-l">${esc(c.label)}</div>${(c.pairs || []).map(([a, b]) => `<div class="sbcmp-pair"><span>${esc(a)}</span><i>↔</i><span>${esc(b)}</span></div>`).join('')}</div>`;
}

// ---------------- التفاعل ----------------
let bound = false;
function bindOnce() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!S) return;
    if (e.target.closest('#sb-extra, #sbt-sep')) { openSeparate(); return; }
    if (e.target.closest('#sb-save')) { saveStars(); toast('تم حفظ الشرح 💾'); return; }
    if (e.target.closest('#sb-export, #sbt-print')) { window.print(); return; }
    if (e.target.closest('#sbt-pen')) { S.pen = !S.pen; markPen(); return; }
    if (e.target.closest('#sbt-erase')) { const cv = $('#sb-ink'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); return; }
    const col = e.target.closest('.sbt-col'); if (col) { S.color = col.dataset.col; S.pen = true; markPen(); return; }
    if (e.target.closest('#sbt-addword')) { openAddWord(); return; }
    if (e.target.closest('#sbt-challenge')) { startChallenge(); return; }
    const xe = e.target.closest('[data-xwedit]'); if (xe) { openAddWord(xe.dataset.xwedit); return; }
    const xd = e.target.closest('[data-xwdel]'); if (xd) { delWord(xd.dataset.xwdel); return; }
    const say = e.target.closest('[data-say]'); if (say && say.dataset.say) { speak(say.dataset.say); const st = say.dataset.stars; if (st) { S.stars += +st; const b = $('#sb-stars'); if (b) b.textContent = toArNum(S.stars); saveStars(); pop(say); } return; }
  });
  addEventListener('resize', fitInk);
}

function markPen() { const b = $('#sbt-pen'); if (b) b.classList.toggle('on', S.pen); const cv = $('#sb-ink'); if (cv) cv.style.pointerEvents = S.pen ? 'auto' : 'none'; const st = $('.sbrd-stage'); if (st) st.classList.toggle('penon', S.pen); }

function fitInk() { const cv = $('#sb-ink'); if (!cv) return; const r = cv.parentElement.getBoundingClientRect(); cv.width = r.width; cv.height = r.height; attachDraw(cv); }
function attachDraw(cv) {
  if (cv._on) return; cv._on = true; const x = cv.getContext('2d'); let drawing = false;
  const pos = (ev) => { const r = cv.getBoundingClientRect(); const t = ev.touches ? ev.touches[0] : ev; return [t.clientX - r.left, t.clientY - r.top]; };
  const down = (ev) => { if (!S.pen) return; drawing = true; const [a, b] = pos(ev); x.beginPath(); x.moveTo(a, b); ev.preventDefault(); };
  const move = (ev) => { if (!drawing) return; const [a, b] = pos(ev); x.strokeStyle = S.color; x.lineWidth = 4; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineTo(a, b); x.stroke(); ev.preventDefault(); };
  const up = () => { drawing = false; };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); addEventListener('pointerup', up);
}

function speak(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

// إضافة/تعديل كلمة (نافذة) — تُحفظ محليًّا وتظهر في البطاقة
function openAddWord(editId) {
  const L = S.L;
  const cur = editId ? (loadWords()[S.id] || []).find((x) => String(x.id) === String(editId)) : null;
  const m = modal(`<h3>${cur ? '✎ تعديل كلمة' : '➕ نافذة إضافة كلمة جديدة'}</h3>
    <label>اكتب الكلمة</label><input id="aw-w" placeholder="مثال: شَجَرة" value="${cur ? esc(cur.w) : ''}" />
    <label>اختر البطاقة</label><select id="aw-p">${L.panels.map((p, i) => `<option value="${i}" ${cur && cur.panel === i ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}</select>
    <label>إيموجي/رمز معبّر</label><input id="aw-e" maxlength="4" placeholder="🌳" value="${cur ? esc(cur.e || '') : ''}" />
    <div class="awrow"><button class="kbtn" id="aw-say" type="button">🎤 استمع للنطق</button></div>
    <div class="awrow"><button class="kbtn" id="aw-add">${cur ? 'حفظ التعديل ✓' : 'أضف للدرس فورًا ✓'}</button><button class="kbtn ghost" id="aw-cancel" type="button">إلغاء</button></div>`);
  $('#aw-say').onclick = () => { const v = $('#aw-w').value.trim(); if (v) speak(v); };
  $('#aw-cancel').onclick = () => m.remove();
  $('#aw-add').onclick = () => {
    const w = $('#aw-w').value.trim(); if (!w) { $('#aw-w').focus(); return; }
    const panel = +$('#aw-p').value, em = $('#aw-e').value.trim() || '✨';
    const all = loadWords(); const arr = (all[S.id] = all[S.id] || []);
    if (cur) { const o = arr.find((x) => String(x.id) === String(editId)); if (o) { o.w = w; o.panel = panel; o.e = em; } }
    else arr.push({ id: Date.now() + '' + Math.floor(Math.random() * 999), panel, w, e: em });
    saveWords(all); m.remove(); render(); toast(cur ? 'تم التعديل ✓' : 'تمت إضافة الكلمة ✨'); speak(w);
  };
}
function delWord(id) { const all = loadWords(); all[S.id] = (all[S.id] || []).filter((x) => String(x.id) !== String(id)); saveWords(all); render(); toast('تم حذف الكلمة 🗑️'); }

// تحدّي ٦٠ ثانية: اقرأ أكبر عدد — عدّاد تنازلي + نجوم
function startChallenge() {
  let left = 60, score = 0;
  const words = S.L.panels.flatMap((p) => (p.words ? p.words.map((w) => w.w.replace(/^[^:]*:\s*/, '')) : [p.big]));
  let i = 0;
  const m = modal(`<h3>⏱️ تحدّي الـ٦٠ ثانية</h3><div class="chbig" id="ch-word">${esc(words[0])}</div>
    <div class="chbar"><span>⏱️ <b id="ch-left">٦٠</b> ث</span><span>⭐ <b id="ch-score">٠</b></span></div>
    <div class="awrow"><button class="kbtn" id="ch-ok">نطقتها صح ✓</button><button class="kbtn ghost" id="ch-skip" type="button">التالية ›</button></div>`);
  const next = () => { i = (i + 1) % words.length; $('#ch-word').textContent = words[i]; speak(words[i]); };
  const t = setInterval(() => { left--; $('#ch-left').textContent = toArNum(left); if (left <= 0) { clearInterval(t); S.stars += score; const b = $('#sb-stars'); if (b) b.textContent = toArNum(S.stars); saveStars(); m.remove(); toast(`انتهى الوقت! ربحت ${toArNum(score)} ⭐`); } }, 1000);
  $('#ch-ok').onclick = () => { score++; $('#ch-score').textContent = toArNum(score); next(); };
  $('#ch-skip').onclick = next;
  m._cl = () => clearInterval(t);
  speak(words[0]);
}

// السبّورة الإضافية المنفصلة (لوحة رسم حرة مستقلّة)
function openSeparate() {
  if ($('#sb-sep')) return;
  const ov = document.createElement('div'); ov.id = 'sb-sep'; ov.className = 'sbsep';
  ov.innerHTML = `<div class="sbsep-bar"><b>🪟 السبّورة الإضافية المنفصلة</b><span class="sbsep-cols">${['#111', '#e11d48', '#2563eb', '#16a34a', '#f6c343', '#ffffff'].map((c) => `<button data-c="${c}" style="background:${c}"></button>`).join('')}</span><button class="sbsep-clear">🧽 مسح</button><button class="sbsep-close">✕ إغلاق</button></div><canvas class="sbsep-cv"></canvas>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector('.sbsep-cv'), x = cv.getContext('2d'); let col = '#111', drawing = false;
  const fit = () => { cv.width = ov.clientWidth; cv.height = ov.clientHeight - 52; };
  fit();
  const pos = (ev) => { const r = cv.getBoundingClientRect(); const t = ev.touches ? ev.touches[0] : ev; return [t.clientX - r.left, t.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => { drawing = true; const [a, b] = pos(e); x.beginPath(); x.moveTo(a, b); });
  cv.addEventListener('pointermove', (e) => { if (!drawing) return; const [a, b] = pos(e); x.strokeStyle = col; x.lineWidth = 4; x.lineCap = 'round'; x.lineTo(a, b); x.stroke(); });
  addEventListener('pointerup', () => { drawing = false; });
  ov.querySelectorAll('.sbsep-cols button').forEach((b) => b.onclick = () => { col = b.dataset.c; });
  ov.querySelector('.sbsep-clear').onclick = () => x.clearRect(0, 0, cv.width, cv.height);
  ov.querySelector('.sbsep-close').onclick = () => ov.remove();
}

// أدوات صغيرة: نافذة + تلميح
function modal(html) {
  const ov = document.createElement('div'); ov.className = 'sbmodal';
  ov.innerHTML = `<div class="sbmodal-card">${html}</div>`;
  ov.addEventListener('click', (e) => { if (e.target === ov) { ov._cl && ov._cl(); ov.remove(); } });
  document.body.appendChild(ov); const inp = ov.querySelector('input'); if (inp) setTimeout(() => inp.focus(), 50);
  return ov;
}
let tt;
function toast(msg) { if (!tt) { tt = document.createElement('div'); tt.className = 'fantoast'; document.body.appendChild(tt); } tt.textContent = msg; tt.classList.add('show'); setTimeout(() => tt.classList.remove('show'), 2000); }

bindOnce();
