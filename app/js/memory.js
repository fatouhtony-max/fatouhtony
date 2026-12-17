// لعبة الذاكرة التعليمية: طابق الكلمة بمرادفها أو بعكسها. بنكان من ١٠٠ زوج لكلٍّ.
// كل جولة تختار عددًا من الأزواج عشوائيًا فتظهر البطاقات مقلوبة، ويطابق اللاعب بينها.
import { esc, toAr } from './ui.js';

const app = document.getElementById('app');

// ١٠٠ زوج: كلمة ومرادفها
const SYN = [
  ['سعيد', 'فرِح'], ['حزين', 'كئيب'], ['كبير', 'ضخم'], ['صغير', 'ضئيل'], ['جميل', 'بهيّ'],
  ['قبيح', 'بشِع'], ['سريع', 'عاجل'], ['بطيء', 'متمهّل'], ['قويّ', 'شديد'], ['ضعيف', 'واهن'],
  ['ذكيّ', 'فطِن'], ['غبيّ', 'بليد'], ['شجاع', 'جريء'], ['جبان', 'خوّاف'], ['غنيّ', 'ثريّ'],
  ['فقير', 'معدِم'], ['صعب', 'عسير'], ['سهل', 'يسير'], ['قديم', 'عتيق'], ['جديد', 'حديث'],
  ['بعيد', 'ناءٍ'], ['قريب', 'دانٍ'], ['كثير', 'وفير'], ['قليل', 'نزر'], ['طويل', 'ممدود'],
  ['قصير', 'موجز'], ['واسع', 'فسيح'], ['ضيّق', 'حرِج'], ['نظيف', 'طاهر'], ['وسِخ', 'قذِر'],
  ['بارد', 'قارس'], ['حارّ', 'لاهب'], ['مشهور', 'ذائع'], ['مجتهد', 'مثابر'], ['كسول', 'خامل'],
  ['صادق', 'أمين'], ['كاذب', 'مخادع'], ['كريم', 'سخيّ'], ['بخيل', 'شحيح'], ['غاضب', 'ساخط'],
  ['هادئ', 'ساكن'], ['خائف', 'مذعور'], ['مسرور', 'مبتهج'], ['متعب', 'مرهق'], ['مريض', 'عليل'],
  ['صحيح', 'سليم'], ['واضح', 'جليّ'], ['غامض', 'مبهم'], ['مفيد', 'نافع'], ['ضارّ', 'مؤذٍ'],
  ['عظيم', 'جليل'], ['حقير', 'وضيع'], ['لذيذ', 'شهيّ'], ['مُرّ', 'عَلقم'], ['ماهر', 'بارع'],
  ['بدأ', 'شرع'], ['انتهى', 'فرغ'], ['نظر', 'شاهد'], ['قال', 'نطق'], ['ذهب', 'مضى'],
  ['عاد', 'رجع'], ['أسرع', 'عجِل'], ['خاف', 'فزِع'], ['فرِح', 'ابتهج'], ['بكى', 'انتحب'],
  ['ضحك', 'قهقه'], ['سكت', 'صمت'], ['تكلّم', 'تحدّث'], ['فهِم', 'أدرك'], ['علِم', 'درى'],
  ['أعطى', 'منح'], ['أخذ', 'تناول'], ['بنى', 'شيّد'], ['هدم', 'دمّر'], ['طلب', 'سأل'],
  ['أجاب', 'ردّ'], ['مشى', 'سار'], ['جرى', 'ركض'], ['وقف', 'انتصب'], ['جلس', 'قعد'],
  ['نام', 'رقد'], ['استيقظ', 'صحا'], ['طريق', 'سبيل'], ['بيت', 'منزل'], ['ولد', 'صبيّ'],
  ['فتاة', 'بنت'], ['معلّم', 'مدرّس'], ['رفيق', 'صديق'], ['مال', 'ثروة'], ['عمل', 'شغل'],
  ['وقت', 'زمن'], ['خوف', 'رعب'], ['فرح', 'سرور'], ['حزن', 'أسى'], ['غضب', 'سخط'],
  ['شجاعة', 'إقدام'], ['صدق', 'أمانة'], ['كذب', 'افتراء'], ['جمال', 'حُسن'], ['قوّة', 'بأس'],
];

// ١٠٠ زوج: كلمة وعكسها (ضدّها)
const ANT = [
  ['كبير', 'صغير'], ['طويل', 'قصير'], ['سعيد', 'حزين'], ['جميل', 'قبيح'], ['قويّ', 'ضعيف'],
  ['سريع', 'بطيء'], ['غنيّ', 'فقير'], ['ذكيّ', 'غبيّ'], ['شجاع', 'جبان'], ['نظيف', 'وسِخ'],
  ['بارد', 'حارّ'], ['جديد', 'قديم'], ['قريب', 'بعيد'], ['كثير', 'قليل'], ['واسع', 'ضيّق'],
  ['صعب', 'سهل'], ['مفيد', 'ضارّ'], ['صادق', 'كاذب'], ['كريم', 'بخيل'], ['مجتهد', 'كسول'],
  ['فوق', 'تحت'], ['يمين', 'يسار'], ['أمام', 'خلف'], ['داخل', 'خارج'], ['أوّل', 'آخر'],
  ['بداية', 'نهاية'], ['نهار', 'ليل'], ['صباح', 'مساء'], ['نور', 'ظلام'], ['حلو', 'مُرّ'],
  ['جافّ', 'مبلّل'], ['ناعم', 'خشن'], ['ثقيل', 'خفيف'], ['ممتلئ', 'فارغ'], ['مفتوح', 'مغلق'],
  ['حيّ', 'ميّت'], ['صحّة', 'مرض'], ['فرح', 'حزن'], ['حبّ', 'كره'], ['سلام', 'حرب'],
  ['عدل', 'ظلم'], ['حقّ', 'باطل'], ['خير', 'شرّ'], ['نجاح', 'فشل'], ['ربح', 'خسارة'],
  ['زيادة', 'نقصان'], ['بيع', 'شراء'], ['دخول', 'خروج'], ['صعود', 'نزول'], ['حضور', 'غياب'],
  ['قبل', 'بعد'], ['مبكّر', 'متأخّر'], ['كامل', 'ناقص'], ['صحيح', 'خطأ'], ['ممكن', 'مستحيل'],
  ['موجود', 'مفقود'], ['معروف', 'مجهول'], ['واضح', 'غامض'], ['عجوز', 'شابّ'], ['رخيص', 'غالٍ'],
  ['عميق', 'ضحل'], ['مرتفع', 'منخفض'], ['مستقيم', 'معوجّ'], ['نشيط', 'كسلان'], ['صامت', 'متكلّم'],
  ['ضاحك', 'باكٍ'], ['نائم', 'مستيقظ'], ['جالس', 'واقف'], ['هادئ', 'صاخب'], ['قاسٍ', 'رحيم'],
  ['متواضع', 'متكبّر'], ['شريف', 'دنيء'], ['طاهر', 'نجِس'], ['حلال', 'حرام'], ['طاعة', 'معصية'],
  ['ثواب', 'عقاب'], ['أبيض', 'أسود'], ['ليّن', 'صلب'], ['سمين', 'نحيف'], ['عالٍ', 'خافت'],
  ['مزدحم', 'خالٍ'], ['صبور', 'عجول'], ['متفائل', 'متشائم'], ['جادّ', 'هازل'], ['حقيقيّ', 'زائف'],
  ['دائم', 'مؤقّت'], ['أعزب', 'متزوّج'], ['فرِح', 'غاضب'], ['قويّ', 'هشّ'], ['مؤمن', 'كافر'],
  ['مبتدئ', 'محترف'], ['صديق', 'عدوّ'], ['أمان', 'خطر'], ['يقظة', 'نوم'], ['عطاء', 'منع'],
  ['اجتماع', 'افتراق'], ['بناء', 'هدم'], ['زواج', 'طلاق'], ['وفرة', 'ندرة'], ['تقدّم', 'تأخّر'],
];

const MODES = { syn: { pool: SYN, name: 'المرادفات', ico: '🔁', rel: 'مترادفتان', tip: 'طابق كل كلمة بمرادفها (كلمة تحمل المعنى نفسه).' }, ant: { pool: ANT, name: 'الأضداد', ico: '↔️', rel: 'متضادّتان', tip: 'طابق كل كلمة بعكسها (ضدّها في المعنى).' } };
const CHEERS = ['أحسنت! 🌟', 'ممتاز! 👏', 'رائع! 🎉', 'بطل! 💪', 'تطابُق موفّق! ✅', 'عظيم! ✨', 'مطابقة صحيحة! 👍', 'جميل جدًا! 🤩', 'ذاكرة قويّة! 🧠', 'استمرّ! 🔥'];
function cheer() { const b = document.getElementById('mmboard'); if (!b) return; const t = document.createElement('div'); t.className = 'mmtoast'; t.textContent = CHEERS[Math.floor(Math.random() * CHEERS.length)]; b.appendChild(t); setTimeout(() => t.remove(), 1100); }
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let G = null, timer = null;

export function memoryPage() {
  document.documentElement.classList.add('dashmode');
  app.innerHTML = `<div class="dashpage"><div class="dashin"><div class="mmpage">
    <header class="mmhero">
      <span class="mmhero-ic">🧠</span>
      <h1>لعبة الذاكرة: المرادفات والأضداد</h1>
      <p>اقلب البطاقات وطابق كل كلمة بمرادفها أو بعكسها. تدرّب على ثروتك اللغوية وأنت تلعب!</p>
    </header>
    <div class="mmbar">
      <div class="mmmodes">
        <button class="mmmode on" data-mode="syn">🔁 المرادفات</button>
        <button class="mmmode" data-mode="ant">↔️ الأضداد</button>
      </div>
      <div class="mmdiff">
        <span>عدد الأزواج:</span>
        <button class="mmlvl" data-n="6">٦</button>
        <button class="mmlvl on" data-n="8">٨</button>
        <button class="mmlvl" data-n="10">١٠</button>
        <button class="mmlvl" data-n="12">١٢</button>
      </div>
      <button class="mmbtn gold" id="mmnew">🔄 جولة جديدة</button>
    </div>
    <div class="mmstats" id="mmstats"></div>
    <div class="mmtip" id="mmtip">${esc(MODES.syn.tip)}</div>
    <div class="mmboard" id="mmboard"></div>
  </div></div></div>`;

  const bar = app.querySelector('.mmbar');
  bar.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mode]'), l = e.target.closest('[data-n]');
    if (m) { bar.querySelectorAll('.mmmode').forEach((x) => x.classList.toggle('on', x === m)); G.mode = m.dataset.mode; document.getElementById('mmtip').textContent = MODES[G.mode].tip; newRound(); }
    else if (l) { bar.querySelectorAll('.mmlvl').forEach((x) => x.classList.toggle('on', x === l)); G.n = +l.dataset.n; newRound(); }
  });
  document.getElementById('mmnew').onclick = newRound;
  G = { mode: 'syn', n: 8 };
  newRound();
}

function newRound() {
  clearInterval(timer); timer = null;
  const mode = MODES[G.mode];
  const picks = shuffle(mode.pool).slice(0, G.n);
  const cards = [];
  picks.forEach((pair, id) => { cards.push({ id, text: pair[0] }, { id, text: pair[1] }); });
  G.cards = shuffle(cards);
  G.flipped = []; G.matched = 0; G.moves = 0; G.lock = false; G.t0 = 0; G.secs = 0;
  renderBoard(); renderStats();
}

function renderStats() {
  const s = document.getElementById('mmstats'); if (!s) return;
  const mm = String(Math.floor(G.secs / 60)).padStart(2, '0'), ss = String(G.secs % 60).padStart(2, '0');
  s.innerHTML = `<span class="mmst">✅ ${toAr(G.matched)} / ${toAr(G.n)}</span><span class="mmst">🎯 ${toAr(G.moves)} حركة</span><span class="mmst">⏱️ ${toAr(mm)}:${toAr(ss)}</span>`;
}

function startTimer() { if (timer) return; G.t0 = Date.now(); timer = setInterval(() => { G.secs = Math.round((Date.now() - G.t0) / 1000); renderStats(); }, 1000); }

function renderBoard() {
  const b = document.getElementById('mmboard'); if (!b) return;
  b.style.setProperty('--cols', G.n >= 10 ? 5 : 4);
  b.innerHTML = G.cards.map((c, idx) => `<button class="mmcard" data-i="${idx}" aria-label="بطاقة">
    <span class="mmface mmback">؟</span><span class="mmface mmfront">${esc(c.text)}</span></button>`).join('');
  b.onclick = (e) => { const el = e.target.closest('.mmcard'); if (el) flip(el); };
}

function flip(el) {
  if (G.lock) return;
  const i = +el.dataset.i, c = G.cards[i];
  if (c.done || G.flipped.includes(i)) return;
  startTimer();
  el.classList.add('open'); G.flipped.push(i);
  if (G.flipped.length < 2) return;
  G.moves++; renderStats();
  const [a, bI] = G.flipped;
  if (G.cards[a].id === G.cards[bI].id) {
    G.cards[a].done = G.cards[bI].done = true; G.matched++;
    const board = document.getElementById('mmboard');
    [a, bI].forEach((k) => board.querySelector(`[data-i="${k}"]`).classList.add('done'));
    G.flipped = []; renderStats(); cheer();
    if (G.matched === G.n) win();
  } else {
    G.lock = true;
    setTimeout(() => {
      const board = document.getElementById('mmboard');
      G.flipped.forEach((k) => board.querySelector(`[data-i="${k}"]`)?.classList.remove('open'));
      G.flipped = []; G.lock = false;
    }, 850);
  }
}

function win() {
  clearInterval(timer); timer = null;
  const mm = String(Math.floor(G.secs / 60)).padStart(2, '0'), ss = String(G.secs % 60).padStart(2, '0');
  const b = document.getElementById('mmboard');
  const ov = document.createElement('div'); ov.className = 'mmwin';
  ov.innerHTML = `<div class="mmwin-c"><span class="mmwin-ic">🎉</span><h3>أحسنت! أكملت الجولة</h3>
    <p>طابقت <b>${toAr(G.n)}</b> أزواج في <b>${toAr(G.moves)}</b> حركة و<b>${toAr(mm)}:${toAr(ss)}</b></p>
    <button class="mmbtn gold" id="mmagain">🔄 جولة جديدة</button></div>`;
  b.appendChild(ov);
  ov.querySelector('#mmagain').onclick = newRound;
}
