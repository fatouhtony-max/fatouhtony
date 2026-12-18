// ================================================================
// قالب درس الأطفال بأربع محطّات تفاعلية يقودها زيكو:
//  1) القصة المصوّرة  2) البطاقات التفاعلية  3) التجربة العملية  4) تحدّي ٦٠ ثانية
// البيانات في KIDS_LESSONS — سهل إضافة درس جديد أو تعديل محطّاته.
// يعتمد على characters.js (زيكو/فصيح) وتخزين النجوم محليًّا.
// ================================================================
import { guideHTML, setGuide } from './characters.js';

export const KIDS_LESSONS = {
  'laam-kids': {
    title: 'اللام القمرية واللام الشمسية', color: '#14b8a6', emoji: '🌙',
    story: [
      { who: 'ziko', mood: 'happy', text: 'في مدينةِ الحروفِ يعيشُ توأمانِ عجيبانِ! 🌙☀️ تعالَ أعرِّفْك عليهما.' },
      { who: 'faseeh', mood: 'normal', text: 'القمرُ هادئٌ يجلسُ في السماءِ ويحبُّ أن يظهرَ بوضوحٍ فلا يختبئُ. إذا جاءت «الـ» قبلَه وضعنا فوقَ اللامِ سكونًا (الْـ) ونطقناها بوضوحٍ: الْقَمَر.' },
      { who: 'ziko', mood: 'happy', text: 'أمّا الشمسُ فنشيطةٌ! إذا مرَّت أمامَ الحرفِ أخذَت طاقتَه وألبسَته شدّةً ( ّ )، فتختفي اللامُ صوتيًّا: الشَّمْس — نكتبُها ولا ننطقُها!' },
      { who: 'ziko', mood: 'happy', text: 'يلا نكتشفُ ونلعبُ ونعرفُ: متى اللامُ قمريةٌ تظهرُ، ومتى شمسيةٌ تختفي؟ 🚀' },
    ],
    discovery: [
      { emoji: '🌙', front: 'اللام القمرية', back: 'تُكتبُ وتُنطقُ بوضوحٍ. علامتُها السكونُ فوقَ اللامِ (الْـ). مثل: الْقَمَر، الْبَيْت، الْكِتاب.' },
      { emoji: '☀️', front: 'اللام الشمسية', back: 'تُكتبُ ولا تُنطقُ (تُدغَم)، والحرفُ بعدها يأخذُ شدّةً ( ّ ). مثل: الشَّمْس، التُّفّاح، الطَّائرة.' },
      { emoji: '🗝️', front: 'حروف القمرية (١٤)', back: 'أ ب غ ح ج ك و خ ف ع ق ي م هـ — تذكّرها بجملةِ: «ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ».' },
      { emoji: '🔑', front: 'حروف الشمسية (١٤)', back: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن — غيابُ السكونِ عن اللامِ ووجودُ الشدّةِ على الحرفِ التالي.' },
      { emoji: '⚠️', front: 'انتبه: لام أصلية', back: 'كلماتٌ مثل اللَّيْل، اللُّعْبة، اللِّسان تبدأُ بلامٍ أصليةٍ؛ فتصيرُ لامينِ: الأولى شمسيةٌ لا تُنطقُ، والثانيةُ متحركةٌ تُنطقُ.' },
      { emoji: '👁️', front: 'العين والأذن', back: 'العينُ تكتبُ والأذنُ تحكمُ: نكتبُ اللامَ دائمًا، وننطقُها فقط إن كانت قمريةً.' },
    ],
    lab: {
      prompt: 'صنّف كل كلمة: اللام قمرية 🌙 (تظهر) أم شمسية ☀️ (تختفي)؟',
      bins: [{ id: 'moon', label: 'قمرية 🌙 (تظهر)' }, { id: 'sun', label: 'شمسية ☀️ (تختفي)' }],
      items: [
        { t: 'الْأَسَد', bin: 'moon' }, { t: 'الشَّمْس', bin: 'sun' }, { t: 'الْقَلَم', bin: 'moon' }, { t: 'التُّفّاح', bin: 'sun' },
        { t: 'الْبَاب', bin: 'moon' }, { t: 'الرُّمّان', bin: 'sun' }, { t: 'الْفِيل', bin: 'moon' }, { t: 'النَّجْم', bin: 'sun' },
      ],
    },
    challenge: [
      { q: 'كلمة «الْبَحْر» لامها…', opts: ['قمرية', 'شمسية'], a: 0 },
      { q: 'كلمة «الشَّجَرة» لامها…', opts: ['قمرية', 'شمسية'], a: 1 },
      { q: 'كلمة «الْقِطار» لامها…', opts: ['قمرية', 'شمسية'], a: 0 },
      { q: 'كلمة «الطَّعام» لامها…', opts: ['قمرية', 'شمسية'], a: 1 },
      { q: 'كلمة «النُّور» لامها…', opts: ['قمرية', 'شمسية'], a: 1 },
      { q: 'أيُّ كلمةٍ لا تحتوي لامًا شمسية؟', opts: ['الْكَوْكَب', 'السُّحُب', 'الرِّياح'], a: 0 },
      { q: 'أيُّ كلمةٍ تبدأ بلامينِ عند دخول «الـ»؟', opts: ['اللَّبَن', 'الْقَمَر'], a: 0 },
    ],
  },
};

// تحميل الدروس المولّدة (من الملفات) المحفوظة محليًّا + تسجيل درس جديد
try { Object.assign(KIDS_LESSONS, JSON.parse(localStorage.getItem('imt_gen_lessons') || '{}')); } catch { /* تجاهل */ }
export function registerKidsLesson(id, obj) {
  KIDS_LESSONS[id] = obj;
  try { const s = JSON.parse(localStorage.getItem('imt_gen_lessons') || '{}'); s[id] = obj; localStorage.setItem('imt_gen_lessons', JSON.stringify(s)); } catch { /* ممتلئ */ }
}

const STATIONS = [
  { k: 'story', name: 'القصة', emoji: '📖' },
  { k: 'discovery', name: 'البطاقات', emoji: '🃏' },
  { k: 'lab', name: 'التجربة', emoji: '🧪' },
  { k: 'challenge', name: 'التحدّي', emoji: '⏱️' },
];

let S = null; // حالة الدرس الحالي

export function kidsLessonPage(id) {
  const L = KIDS_LESSONS[id] || KIDS_LESSONS['laam-kids'];
  S = { L, id: id || 'laam-kids', st: 0, storyLine: 0, stars: 0, chIndex: 0, chScore: 0, chTimer: 60, chTick: null, flipped: new Set(), placed: {} };
  document.documentElement.classList.add('dashmode', 'immersive');
  const app = document.getElementById('app');
  app.innerHTML = `<div class="dashpage"><div class="dashin kids" style="--kc:${L.color}">
    <div class="kids-top">
      <a class="kids-back" href="/#learn" data-link title="رجوع">✕</a>
      <h1 class="kids-ttl">${L.emoji} ${esc(L.title)}</h1>
      <div class="kids-stars" id="kstars">⭐ <b>0</b></div>
    </div>
    <div class="kids-steps" id="ksteps">${STATIONS.map((s, i) => `<button class="kstep" data-go="${i}" title="${s.name}"><span>${s.emoji}</span><i>${s.name}</i></button>`).join('')}</div>
    <div class="kids-stage" id="kstage"></div>
  </div></div>`;
  renderStation();
  bindOnce();
}

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function go(href) { history.pushState({}, '', href); dispatchEvent(new PopStateEvent('popstate')); }

function setStars(n) { S.stars = n; const el = document.querySelector('#kstars b'); if (el) el.textContent = String(n); }
function markSteps() {
  document.querySelectorAll('#ksteps .kstep').forEach((b, i) => {
    b.classList.toggle('on', i === S.st); b.classList.toggle('done', i < S.st);
  });
}

function renderStation() {
  markSteps();
  const k = STATIONS[S.st].k;
  if (k === 'story') return stStory();
  if (k === 'discovery') return stDiscovery();
  if (k === 'lab') return stLab();
  if (k === 'challenge') return stChallenge();
}

const stage = () => document.getElementById('kstage');
const guide = (who, state, mood, text) => `<div class="kids-guide">${guideHTML({ who, state, mood, text })}</div>`;

// ---------------- 1) القصة ----------------
function stStory() {
  const line = S.L.story[S.storyLine];
  const last = S.storyLine >= S.L.story.length - 1;
  stage().innerHTML = `<div class="kcard kstory">
    ${guide(line.who, 'greet', line.mood || 'happy', esc(line.text))}
    <div class="krow"><button class="kbtn" id="kstory-next">${last ? 'يلا نبدأ! ▶' : 'التالي ‹'}</button></div>
  </div>`;
}

// ---------------- 2) البطاقات التفاعلية ----------------
function stDiscovery() {
  const cards = S.L.discovery;
  stage().innerHTML = `<div class="kcard">
    ${guide('ziko', 'point', 'happy', 'اضغط على كل بطاقة تقلبها وتعرف سرّها! 🃏')}
    <div class="kflips">${cards.map((c, i) => `<button class="kflip${S.flipped.has(i) ? ' done' : ''}" data-flip="${i}"><span class="kflip-in"><span class="kflip-f"><b>${c.emoji}</b><span>${esc(c.front)}</span></span><span class="kflip-b">${esc(c.back)}</span></span></button>`).join('')}</div>
    <div class="krow"><button class="kbtn" id="kdisc-next" ${S.flipped.size < cards.length ? 'disabled' : ''}>التجربة العملية ‹</button></div>
    <p class="khint" id="kdisc-hint">${S.flipped.size < cards.length ? `اقلب كل البطاقات (${toArNum(S.flipped.size)}/${toArNum(cards.length)}) 🔍` : 'ممتاز! جاهز للتجربة 🎉'}</p>
  </div>`;
}

// ---------------- 3) التجربة العملية ----------------
function stLab() {
  const lab = S.L.lab;
  if (lab.type === 'read') return stLabRead(lab);
  const done = Object.keys(S.placed).length;
  stage().innerHTML = `<div class="kcard">
    ${guide('faseeh', 'point', 'normal', esc(lab.prompt))}
    <div class="klab">${lab.items.map((it, i) => {
    const pl = S.placed[i];
    return `<div class="klab-item${pl ? ' ' + (pl === 'ok' ? 'ok' : 'bad') : ''}" data-it="${i}"><span class="klab-w">${esc(it.t)}</span>${pl === 'ok' ? '<span class="klab-chk">✔️</span>' : lab.bins.map((bn) => `<button class="klab-pick" data-pick="${i}:${bn.id}">${esc(bn.label)}</button>`).join('')}</div>`;
  }).join('')}</div>
    <div class="krow"><button class="kbtn" id="klab-next" ${done < lab.items.length ? 'disabled' : ''}>تحدّي الـ٦٠ ثانية ‹</button></div>
    <p class="khint">صنّفت ${toArNum(done)}/${toArNum(lab.items.length)}</p>
  </div>`;
}

// تجربة «اقرأ واضغط ✔️» (للدروس المولّدة من الملفات)
function stLabRead(lab) {
  const done = Object.keys(S.placed).length;
  stage().innerHTML = `<div class="kcard">
    ${guide('ziko', 'point', 'happy', esc(lab.prompt || 'اقرأ كل كلمة بصوت عالٍ ثم اضغط ✔️'))}
    <div class="klab">${lab.items.map((it, i) => `<div class="klab-item${S.placed[i] ? ' ok' : ''}" data-it="${i}"><span class="klab-w">${esc(it.t)}</span>${S.placed[i] ? '<span class="klab-chk">✔️</span>' : `<button class="klab-pick" data-say2="${esc(it.t)}">🔊 استمع</button><button class="klab-pick" data-read="${i}">قرأتها ✔️</button>`}</div>`).join('')}</div>
    <div class="krow"><button class="kbtn" id="klab-next" ${done < lab.items.length ? 'disabled' : ''}>تحدّي الـ٦٠ ثانية ‹</button></div>
    <p class="khint">قرأت ${toArNum(done)}/${toArNum(lab.items.length)}</p>
  </div>`;
}

// ---------------- 4) تحدّي ٦٠ ثانية ----------------
function stChallenge() {
  S.chIndex = 0; S.chScore = 0; S.chTimer = 60;
  renderChallengeQ();
  clearInterval(S.chTick);
  S.chTick = setInterval(() => {
    S.chTimer--; const t = document.getElementById('kch-time'); if (t) t.textContent = toArNum(S.chTimer);
    if (S.chTimer <= 0) { clearInterval(S.chTick); finishChallenge(); }
  }, 1000);
}
function renderChallengeQ() {
  const qs = S.L.challenge, q = qs[S.chIndex];
  if (!q) return finishChallenge();
  stage().innerHTML = `<div class="kcard kch">
    <div class="kch-bar"><span class="kch-timer">⏱️ <b id="kch-time">${toArNum(S.chTimer)}</b> ث</span><span class="kch-prog">سؤال ${toArNum(S.chIndex + 1)}/${toArNum(qs.length)}</span></div>
    ${guide('ziko', 'point', 'happy', esc(q.q))}
    <div class="kch-opts">${q.opts.map((o, i) => `<button class="kbtn kch-opt" data-opt="${i}">${esc(o)}</button>`).join('')}</div>
  </div>`;
}
function finishChallenge() {
  clearInterval(S.chTick);
  const total = S.L.challenge.length, pct = Math.round((S.chScore / total) * 100);
  const earned = S.chScore; setStars(S.stars + earned);
  saveStars();
  const win = pct >= 60;
  stage().innerHTML = `<div class="kcard kdone">
    ${guide('ziko', 'celebrate', 'love', win ? `رائع! جاوبت صح على ${toArNum(S.chScore)} من ${toArNum(total)} 🎉` : `شاطر! جاوبت ${toArNum(S.chScore)} من ${toArNum(total)}. جرّب تاني وهتتحسّن 💪`)}
    <div class="kdone-stars">${'⭐'.repeat(Math.max(1, Math.round((S.chScore / total) * 3)))}</div>
    <div class="krow"><button class="kbtn" id="kch-again">إعادة التحدّي 🔁</button><a class="kbtn ghost" href="/#learn" data-link>دروس أخرى</a></div>
  </div>`;
}

// ---------------- أحداث ----------------
let bound = false;
function bindOnce() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!S) return;
    const stp = e.target.closest('#ksteps .kstep'); if (stp) { const i = +stp.dataset.go; if (i <= S.st || i <= maxReached()) { S.st = i; renderStation(); } return; }
    if (e.target.closest('#kstory-next')) { if (S.storyLine < S.L.story.length - 1) { S.storyLine++; stStory(); } else { nextStation(); } return; }
    const fl = e.target.closest('[data-flip]'); if (fl) { const i = +fl.dataset.flip; fl.classList.toggle('flip'); S.flipped.add(i); const n = document.getElementById('kdisc-next'); if (S.flipped.size >= S.L.discovery.length && n) { n.disabled = false; document.getElementById('kdisc-hint').textContent = 'ممتاز! جاهز للتجربة 🎉'; } return; }
    if (e.target.closest('#kdisc-next')) { nextStation(); return; }
    const s2 = e.target.closest('[data-say2]'); if (s2) { try { const u = new SpeechSynthesisUtterance(s2.dataset.say2); u.lang = 'ar-SA'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } return; }
    const rd = e.target.closest('[data-read]'); if (rd) { readTap(+rd.dataset.read); return; }
    const pk = e.target.closest('.klab-pick'); if (pk && pk.dataset.pick) { labPick(pk.dataset.pick, pk); return; }
    if (e.target.closest('#klab-next')) { nextStation(); return; }
    const op = e.target.closest('.kch-opt'); if (op) { answerCh(+op.dataset.opt, op); return; }
    if (e.target.closest('#kch-again')) { S.st = 3; stChallenge(); markSteps(); return; }
  });
}
function maxReached() { return S.st; }
function nextStation() { if (S.st < STATIONS.length - 1) { S.st++; renderStation(); } }

function labPick(val, btn) {
  const [i, bin] = val.split(':'); const idx = +i; const it = S.L.lab.items[idx];
  const row = btn.closest('.klab-item');
  if (it.bin === bin) {
    S.placed[idx] = 'ok'; setStars(S.stars + 1); saveStars();
    row.classList.add('ok'); row.querySelectorAll('.klab-pick').forEach((b) => b.remove());
    row.insertAdjacentHTML('beforeend', '<span class="klab-chk">✔️</span>');
    const g = document.querySelector('.kids-guide .guide'); setGuide(g, { state: 'celebrate', mood: 'love' }); setTimeout(() => setGuide(g, { state: 'point', mood: 'normal' }), 900);
    if (Object.keys(S.placed).length >= S.L.lab.items.length) { const n = document.getElementById('klab-next'); if (n) n.disabled = false; }
    document.querySelector('.kcard .khint').textContent = `صنّفت ${toArNum(Object.keys(S.placed).length)}/${toArNum(S.L.lab.items.length)}`;
  } else {
    row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
    const g = document.querySelector('.kids-guide .guide'); setGuide(g, { state: 'think', mood: 'think', text: 'قريب! فكّر تاني 🤔 الحرف بعد اللام هو المفتاح.' });
  }
}
function readTap(idx) {
  S.placed[idx] = 'ok'; setStars(S.stars + 1); saveStars();
  const n = S.L.lab.items.length;
  if (Object.keys(S.placed).length >= n) { stLabRead(S.L.lab); const b = document.getElementById('klab-next'); if (b) b.disabled = false; }
  else stLabRead(S.L.lab);
}
function answerCh(i, btn) {
  const q = S.L.challenge[S.chIndex];
  document.querySelectorAll('.kch-opt').forEach((b) => { b.disabled = true; });
  if (i === q.a) { btn.classList.add('ok'); S.chScore++; } else { btn.classList.add('bad'); const right = document.querySelector(`.kch-opt[data-opt="${q.a}"]`); if (right) right.classList.add('ok'); }
  setTimeout(() => { S.chIndex++; if (S.chIndex < S.L.challenge.length && S.chTimer > 0) renderChallengeQ(); else finishChallenge(); }, 750);
}

// نجوم محفوظة محليًّا لكل درس
function saveStars() { try { const all = JSON.parse(localStorage.getItem('imt_kstars') || '{}'); all[S.id] = Math.max(all[S.id] || 0, S.stars); localStorage.setItem('imt_kstars', JSON.stringify(all)); } catch { /* تجاهل */ } }

function toArNum(n) { return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
