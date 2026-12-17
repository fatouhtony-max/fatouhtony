// لعبة التوصيل: كل كلمة في مربع ومعها صورة (إيموجي) تصفها، توصّلها بمرادفها أو عكسها
// بخط يُرسم بينهما. وضعان: مرادفات / أضداد. حفظ محلي لأفضل نتيجة اختياري لاحقًا.
import { esc, toAr } from './ui.js';

const app = document.getElementById('app');

// أزواج أضداد: [كلمة، صورتها، ضدّها، صورته]
const ANT = [
  ['كبير', '🐘', 'صغير', '🐭'], ['طويل', '🦒', 'قصير', '🐢'], ['سعيد', '😀', 'حزين', '😢'],
  ['نهار', '☀️', 'ليل', '🌙'], ['حارّ', '🔥', 'بارد', '❄️'], ['سريع', '🐆', 'بطيء', '🐌'],
  ['مفتوح', '🔓', 'مغلق', '🔒'], ['فوق', '⬆️', 'تحت', '⬇️'], ['نظيف', '✨', 'متّسخ', '🧦'],
  ['غنيّ', '💰', 'فقير', '🪙'], ['قويّ', '💪', 'ضعيف', '🤕'], ['ممتلئ', '🪣', 'فارغ', '🕳️'],
  ['أبيض', '⬜', 'أسود', '⬛'], ['جديد', '🆕', 'قديم', '🧱'], ['كثير', '🧺', 'قليل', '🤏'],
  ['جميل', '🌸', 'قبيح', '🥀'], ['فرح', '🎉', 'غضب', '😠'], ['ماء', '💧', 'نار', '🔥'],
];

// أزواج مرادفات: [كلمة، صورتها، مرادفها، صورته]
const SYN = [
  ['أسد', '🦁', 'ليث', '🐾'], ['بيت', '🏠', 'منزل', '🏡'], ['بحر', '🌊', 'يمّ', '🏖️'],
  ['قمر', '🌙', 'بدر', '🌕'], ['سيف', '⚔️', 'حسام', '🗡️'], ['حصان', '🐎', 'جواد', '🐴'],
  ['طريق', '🛣️', 'سبيل', '🚶'], ['مطر', '🌧️', 'غيث', '☔'], ['صديق', '🤝', 'رفيق', '👬'],
  ['طعام', '🍲', 'غذاء', '🍛'], ['فرح', '🎉', 'سرور', '😄'], ['نار', '🔥', 'لهب', '🕯️'],
  ['سحاب', '☁️', 'غيم', '🌥️'], ['ذئب', '🐺', 'سِرحان', '🐾'], ['شمس', '☀️', 'ذُكاء', '🌞'],
];

const MODES = { syn: { pool: SYN, name: 'المرادفات', ico: '🔁', ask: 'وصّل كل كلمة بمرادفها (نفس المعنى)' }, ant: { pool: ANT, name: 'الأضداد', ico: '↔️', ask: 'وصّل كل كلمة بعكسها (الضدّ)' } };
const CHEERS = ['أحسنت! 🌟', 'ممتاز! 👏', 'رائع! 🎉', 'توصيل صحيح! ✅', 'بطل! 💪', 'جميل! ✨'];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let G = null;

export function connectPage() {
  document.documentElement.classList.add('dashmode');
  app.innerHTML = `<div class="dashpage"><div class="dashin"><div class="cnpage">
    <header class="cnhero"><span class="cnhero-ic">🔗</span><h1>لعبة التوصيل: الكلمة وصورتها</h1>
      <p>كل كلمة داخل مربّع ومعها صورة تصفها. وصّل الكلمة بمرادفها أو بعكسها.</p></header>
    <div class="cnbar">
      <div class="cnmodes"><button class="cnmode on" data-mode="syn">🔁 المرادفات</button><button class="cnmode" data-mode="ant">↔️ الأضداد</button></div>
      <button class="cnbtn gold" id="cnnew">🔄 لوحة جديدة</button>
    </div>
    <div class="cnask" id="cnask"></div>
    <div class="cnstat" id="cnstat"></div>
    <div class="cnboard" id="cnboard"><svg class="cnlines" id="cnlines"></svg>
      <div class="cncol" id="cnL"></div><div class="cncol" id="cnR"></div></div>
  </div></div></div>`;
  const bar = app.querySelector('.cnbar');
  bar.addEventListener('click', (e) => { const m = e.target.closest('[data-mode]'); if (!m) return; bar.querySelectorAll('.cnmode').forEach((x) => x.classList.toggle('on', x === m)); G.mode = m.dataset.mode; newRound(); });
  document.getElementById('cnnew').onclick = newRound;
  G = { mode: 'syn', n: 6 };
  newRound();
  addEventListener('resize', drawLines, { passive: true });
}

function newRound() {
  const mode = MODES[G.mode];
  const picks = shuffle(mode.pool).slice(0, G.n).map((p, i) => ({ pid: i, aw: p[0], ae: p[1], bw: p[2], be: p[3] }));
  G.picks = picks;
  G.left = shuffle(picks.map((p) => ({ pid: p.pid, w: p.aw, e: p.ae })));
  G.right = shuffle(picks.map((p) => ({ pid: p.pid, w: p.bw, e: p.be })));
  G.active = null; G.links = []; G.done = 0; G.tries = 0;
  document.getElementById('cnask').textContent = mode.ask;
  renderBoard(); renderStat();
}

function renderStat() { const s = document.getElementById('cnstat'); if (s) s.innerHTML = `<span class="cnst">🔗 ${toAr(G.done)} / ${toAr(G.n)}</span><span class="cnst">🎯 ${toAr(G.tries)} محاولة</span>`; }

const tileHTML = (t, side) => `<button class="ctile" data-pid="${t.pid}" data-side="${side}"><span class="cemo">${t.e}</span><span class="cw">${esc(t.w)}</span></button>`;
function renderBoard() {
  document.getElementById('cnL').innerHTML = G.left.map((t) => tileHTML(t, 'L')).join('');
  document.getElementById('cnR').innerHTML = G.right.map((t) => tileHTML(t, 'R')).join('');
  const bd = document.getElementById('cnboard');
  bd.onclick = (e) => { const el = e.target.closest('.ctile'); if (el) tap(el); };
  drawLines();
}

function tap(el) {
  if (el.classList.contains('linked')) return;
  const pid = +el.dataset.pid, side = el.dataset.side;
  if (!G.active) { clearActive(); el.classList.add('active'); G.active = { pid, side, el }; return; }
  if (G.active.side === side) { // تبديل الاختيار داخل نفس العمود
    clearActive(); el.classList.add('active'); G.active = { pid, side, el }; return;
  }
  // عمودان مختلفان — تحقّق
  G.tries++;
  if (G.active.pid === pid) {
    el.classList.add('linked'); G.active.el.classList.add('linked');
    G.links.push([G.active.el, el]); G.done++;
    clearActive(); renderStat(); drawLines(); cheer();
    if (G.done === G.n) win();
  } else {
    const a = G.active.el; a.classList.add('bad'); el.classList.add('bad');
    setTimeout(() => { a.classList.remove('bad'); el.classList.remove('bad'); }, 500);
    clearActive(); renderStat();
  }
}
function clearActive() { document.querySelectorAll('.ctile.active').forEach((x) => x.classList.remove('active')); G.active = null; }

function drawLines() {
  const svg = document.getElementById('cnlines'), bd = document.getElementById('cnboard'); if (!svg || !bd || !G) return;
  const r = bd.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
  svg.innerHTML = (G.links || []).map(([a, b]) => {
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const x1 = ra.left + ra.width / 2 - r.left, y1 = ra.top + ra.height / 2 - r.top;
    const x2 = rb.left + rb.width / 2 - r.left, y2 = rb.top + rb.height / 2 - r.top;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--gold2,#e7b84b)" stroke-width="3.5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="5" fill="var(--gold2,#e7b84b)"/><circle cx="${x2}" cy="${y2}" r="5" fill="var(--gold2,#e7b84b)"/>`;
  }).join('');
}

function cheer() {
  const bd = document.getElementById('cnboard'); if (!bd) return;
  const t = document.createElement('div'); t.className = 'cntoast'; t.textContent = CHEERS[Math.floor(Math.random() * CHEERS.length)];
  bd.appendChild(t); setTimeout(() => t.remove(), 1000);
}

function win() {
  const bd = document.getElementById('cnboard');
  const ov = document.createElement('div'); ov.className = 'cnwin';
  ov.innerHTML = `<div class="cnwin-c"><span class="cnwin-ic">🎉</span><h3>أحسنت! وصّلت كل الكلمات</h3><p>في <b>${toAr(G.tries)}</b> محاولة</p><button class="cnbtn gold" id="cnagain">🔄 لوحة جديدة</button></div>`;
  bd.appendChild(ov);
  ov.querySelector('#cnagain').onclick = newRound;
}
