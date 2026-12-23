// ================================================================
// الأدوات التفاعلية للأقسام الأربعة (المرحلة الأولى: النحو والبلاغة)
// صفحة /tools: تبويبات الأقسام + بطاقات الأدوات، وكل أداة تفتح مسرحًا تفاعليًا.
// البيانات العلمية منفصلة في curriculum-data.js.
// ================================================================
import { esc, toAr } from './ui.js';
import { SECTIONS, NAHW, BALAGHA } from './curriculum-data.js';

const app = document.getElementById('app');
const TOOLSETS = { nahw: NAHW, balagha: BALAGHA, reading: null, writing: null };
// ترتيب الأدوات داخل كل قسم
const ORDER = {
  nahw: ['syntaxTree', 'sarfFactory', 'grammarDoctor', 'flashcards'],
  balagha: ['bayanLab', 'badeeRadar', 'textAnalyzer', 'aroodMeter'],
};
let S = null;

function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(arr, n, exclude) { return shuffle(arr.filter((x) => x !== exclude)).slice(0, n); }
function speak(t) { try { const u = new SpeechSynthesisUtterance(String(t).replace(/[\u064B-\u0652\u0670]/g, '')); u.lang = 'ar-SA'; u.rate = 0.82; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }

// ============================ الصفحة ============================
export function toolsPage(section) {
  S = { section: section && SECTIONS[section] ? section : 'nahw', tool: null, view: null };
  document.documentElement.classList.add('dashmode', 'immersive');
  renderHome();
  bindOnce();
}
function renderHome() {
  const tabs = Object.entries(SECTIONS).map(([k, s]) => `<button class="et-tab${k === S.section ? ' on' : ''}" data-et="tab:${k}" style="--c:${s.color}"><span>${s.icon}</span>${esc(s.title)}${s.ready ? '' : ' <i class="et-soon">قريبًا</i>'}</button>`).join('');
  const sec = SECTIONS[S.section]; const set = TOOLSETS[S.section]; const order = ORDER[S.section];
  let cards;
  if (!set) cards = `<div class="et-empty">أدواتُ هذا القسمِ قيد الإضافة — قُل «أكمل» لبنائها. 🛠️</div>`;
  else cards = `<div class="et-cards">${order.map((key) => { const t = set[key]; return `<button class="et-card" data-et="open:${key}" style="--c:${sec.color};--c2:${sec.color2}">
      <span class="et-ic">${t.icon}</span><b>${esc(t.title)}</b><span class="et-desc">${esc(t.desc)}</span><span class="et-go">افتح الأداة ←</span></button>`; }).join('')}</div>`;
  app.innerHTML = `<div class="dashpage"><div class="dashin et" style="--c:${sec.color};--c2:${sec.color2}">
    <div class="et-top"><a class="et-x" href="/#learn" data-link title="رجوع">✕</a><h1 class="et-ttl">🧪 الأدوات التفاعلية</h1></div>
    <div class="et-tabs">${tabs}</div>
    <div class="et-head"><span class="et-head-ic">${sec.icon}</span><div><h2>${esc(sec.title)}</h2><p>أربعُ أدواتٍ تفاعليةٍ تعتمدُ التعلّمَ النشطَ والتلعيبَ والتغذيةَ الراجعةَ الفورية.</p></div></div>
    ${cards}
  </div></div>`;
}

// فتح أداة في مسرح كامل
function openTool(key) {
  const set = TOOLSETS[S.section]; if (!set || !set[key]) return;
  S.tool = key; S.t = set[key]; S.view = {};
  const ov = document.createElement('div'); ov.id = 'edutool'; ov.style.setProperty('--c', SECTIONS[S.section].color); ov.style.setProperty('--c2', SECTIONS[S.section].color2);
  document.body.appendChild(ov); S.ov = ov;
  initTool(key); drawTool();
}
function closeTool() { if (S.ov) { S.ov.remove(); S.ov = null; } S.tool = null; }
function shell(body, bar) {
  return `<button class="et-close" data-et="close" title="إغلاق (Esc)">✕</button>
    <div class="et-stage-head"><span>${S.t.icon}</span><h3>${esc(S.t.title)}</h3></div>
    <div class="et-body">${body}</div>${bar ? `<div class="et-bar">${bar}</div>` : ''}`;
}

// ===================== تهيئة حالة كل أداة =====================
function initTool(key) {
  const t = S.t;
  if (key === 'syntaxTree') S.view = { si: 0, wi: null, step: 0, done: {}, fb: '' };
  else if (key === 'sarfFactory') S.view = { ri: 0, found: {}, product: null };
  else if (key === 'grammarDoctor') S.view = { qi: 0, score: 0, phase: 'find', left: t.seconds, timer: null, fb: '', hi: loadHi('grammar-doctor') };
  else if (key === 'flashcards') S.view = { queue: t.cards.map((_, i) => i), pos: 0, flip: false, tally: { easy: 0, mid: 0, review: 0 } };
  else if (key === 'bayanLab') S.view = { ii: 0, role: null, placed: {}, revealed: false, fb: '' };
  else if (key === 'badeeRadar') S.view = { ii: 0, sel: [], solved: false, fb: '' };
  else if (key === 'textAnalyzer') S.view = { ti: 0, tip: null };
  else if (key === 'aroodMeter') S.view = { ei: 0, shown: false };
  if (key === 'grammarDoctor') startTimer();
}
function drawTool() {
  const k = S.tool; const map = { syntaxTree, sarfFactory, grammarDoctor, flashcards, bayanLab, badeeRadar, textAnalyzer, aroodMeter };
  S.ov.innerHTML = map[k]();
}

// ====================== النحو: شجرة الإعراب ======================
const STEP_KEYS = ['type', 'role', 'caseh', 'mark'];
const STEP_LABEL = { type: 'النوع', role: 'الوظيفة', caseh: 'الحالة', mark: 'العلامة' };
function syntaxTree() {
  const t = S.t, v = S.view, s = t.sentences[v.si];
  const sel = `<select class="et-sel" data-et="st-sent">${t.sentences.map((x, i) => `<option value="${i}"${i === v.si ? ' selected' : ''}>${esc(x.text)}</option>`).join('')}</select>`;
  const words = s.words.map((wd, i) => `<button class="et-word${v.done[i] ? ' done' : ''}${v.wi === i ? ' active' : ''}" data-et="st-word:${i}">${esc(wd.w)}</button>`).join('');
  let panel = '<p class="et-hint">اضغط على كلمةٍ لتبدأ إعرابَها خطوةً خطوة.</p>';
  if (v.wi != null && !v.done[v.wi]) {
    const wd = s.words[v.wi]; const stepKey = STEP_KEYS[v.step]; const correct = wd[stepKey];
    const opts = shuffle([correct, ...pick(t.options[stepKey], 2, correct)]);
    panel = `<div class="et-step"><div class="et-step-q">الكلمة: <b>${esc(wd.w)}</b> — اختر <b>${STEP_LABEL[stepKey]}</b>:</div>
      <div class="et-opts">${opts.map((o) => `<button class="et-opt" data-et="st-ans:${encodeURIComponent(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="et-prog">${STEP_KEYS.map((sk, idx) => `<span class="${idx < v.step ? 'ok' : idx === v.step ? 'cur' : ''}">${STEP_LABEL[sk]}</span>`).join('<i>›</i>')}</div>
      <div class="et-fb">${v.fb}</div></div>`;
  }
  const allDone = s.words.every((_, i) => v.done[i]);
  return shell(`<div class="et-sentence">${words}</div>${sel}${panel}${allDone ? '<div class="et-win">🎉 أحسنت! أعربتَ الجملةَ كاملةً.</div>' : ''}`,
    `<button class="et-b" data-et="st-prev" ${v.si === 0 ? 'disabled' : ''}>⟶ جملة سابقة</button><span class="et-count">${toAr(v.si + 1)}/${toAr(t.sentences.length)}</span><button class="et-b" data-et="st-next">جملة تالية ⟵</button>`);
}

// ====================== النحو: مصنع الميزان الصرفي ======================
function sarfFactory() {
  const t = S.t, v = S.view, r = t.roots[v.ri];
  const sel = `<select class="et-sel" data-et="sf-root">${t.roots.map((x, i) => `<option value="${i}"${i === v.ri ? ' selected' : ''}>${esc(x.root)} — ${esc(x.base)}</option>`).join('')}</select>`;
  const letters = r.root.split(/\s+/).map((l) => `<span class="et-rletter">${esc(l)}</span>`).join('');
  const btns = r.derivations.map((d, i) => `<button class="et-pat${v.found[i] ? ' found' : ''}" data-et="sf-pat:${i}">${esc(d.pattern)}</button>`).join('');
  const p = v.product != null ? r.derivations[v.product] : null;
  const product = p ? `<div class="et-product"><div class="et-pword">${esc(p.word)} <button class="et-say" data-et="say:${encodeURIComponent(p.word)}">🔊</button></div>
    <div class="et-pmeta"><span class="et-ptype">${esc(p.type)}</span> · على وزن <b>${esc(p.pattern)}</b></div><p class="et-pmean">${esc(p.meaning)}</p></div>` : '<p class="et-hint">اختر وزنًا من الأزرار ليُصنَعَ المشتقُّ من الجذر.</p>';
  const found = Object.keys(v.found).length;
  return shell(`<div class="et-root">${letters}</div><div class="et-sub">الجذر الأصلي: <b>${esc(r.base)}</b></div>${sel}
    <div class="et-pats">${btns}</div>${product}`,
    `<span class="et-count">اكتُشِفَ ${toAr(found)}/${toAr(r.derivations.length)} وزن</span>`);
}

// ====================== النحو: الطبيب النحوي ======================
function loadHi(id) { try { return +localStorage.getItem('et_hi_' + id) || 0; } catch { return 0; } }
function saveHi(id, v) { try { localStorage.setItem('et_hi_' + id, String(v)); } catch { /* تجاهل */ } }
function startTimer() {
  const v = S.view; if (v.timer) clearInterval(v.timer);
  v.timer = setInterval(() => {
    if (!S.ov || S.tool !== 'grammarDoctor') { clearInterval(v.timer); return; }
    if (v.phase !== 'find') return;
    v.left--; if (v.left <= 0) { v.left = 0; v.phase = 'done'; v.fb = '<span class="bad">انتهى الوقت ⏰</span>'; finishDoctor(); }
    const el = S.ov.querySelector('#et-timer'); if (el) el.textContent = toAr(v.left);
    if (v.left <= 0) drawTool();
  }, 1000);
}
function finishDoctor() { const v = S.view; if (v.timer) clearInterval(v.timer); if (v.score > v.hi) { v.hi = v.score; saveHi('grammar-doctor', v.score); } }
function grammarDoctor() {
  const t = S.t, v = S.view;
  if (v.qi >= t.items.length || v.phase === 'done') {
    finishDoctor();
    return shell(`<div class="et-result"><div class="et-big">🩺 نتيجتُك: ${toAr(v.score)}</div><div class="et-hi">أعلى درجة: ${toAr(v.hi)} ⭐</div>${v.fb}<p class="et-hint">أحسنتَ التشخيص! راجِع القواعدَ وأعِد المحاولة.</p></div>`,
      `<button class="et-b" data-et="gd-restart">🔁 إعادة</button>`);
  }
  const q = t.items[v.qi];
  const chips = q.words.map((w, i) => `<button class="et-word${v.phase !== 'find' && i === q.wrongIndex ? ' wrong' : ''}" data-et="gd-find:${i}" ${v.phase !== 'find' ? 'disabled' : ''}>${esc(w)}</button>`).join(' ');
  let mid = '';
  if (v.phase === 'fix') mid = `<div class="et-step"><div class="et-step-q">اختر التصحيحَ الصحيح:</div><div class="et-opts">${shuffle(q.options).map((o) => `<button class="et-opt" data-et="gd-fix:${encodeURIComponent(o)}">${esc(o)}</button>`).join('')}</div></div>`;
  else if (v.phase === 'feedback') mid = `<div class="et-rx"><b>💊 التفسير الطبي السريع</b><p>${esc(q.rule)}</p><button class="et-b primary" data-et="gd-next">التالي ←</button></div>`;
  else mid = '<p class="et-hint">اضغط على الكلمةِ الخطأ في الجملة.</p>';
  return shell(`<div class="et-sentence big">${chips}</div>${mid}<div class="et-fb">${v.fb}</div>`,
    `<span class="et-count">سؤال ${toAr(v.qi + 1)}/${toAr(t.items.length)}</span><span class="et-timer">⏱️ <b id="et-timer">${toAr(v.left)}</b></span><span class="et-count">النقاط ${toAr(v.score)} · أعلى ${toAr(v.hi)}</span>`);
}

// ====================== النحو: بطاقات الاستذكار ======================
function flashcards() {
  const t = S.t, v = S.view;
  if (v.pos >= v.queue.length) {
    return shell(`<div class="et-result"><div class="et-big">🧠 أنهيتَ الجولة</div><div class="et-hi">سهل ${toAr(v.tally.easy)} · متوسط ${toAr(v.tally.mid)} · مراجعة ${toAr(v.tally.review)}</div><p class="et-hint">البطاقاتُ التي تحتاجُ مراجعةً أُعيدَت تلقائيًا أثناء الجولة.</p></div>`,
      `<button class="et-b" data-et="fc-restart">🔁 إعادة</button>`);
  }
  const c = t.cards[v.queue[v.pos]];
  const face = v.flip ? `<div class="et-fc-side back">${esc(c.back)}</div>` : `<div class="et-fc-side front">${esc(c.front)}</div>`;
  return shell(`<div class="et-flash${v.flip ? ' flipped' : ''}" data-et="fc-flip">${face}<span class="et-fc-hint">${v.flip ? 'صنّف إتقانك بالأسفل' : 'اضغط البطاقة لقلبها'}</span></div>`,
    v.flip ? `<button class="et-b ease-easy" data-et="fc-rate:easy">✅ سهل</button><button class="et-b ease-mid" data-et="fc-rate:mid">🟡 متوسط</button><button class="et-b ease-rev" data-et="fc-rate:review">🔄 يحتاج مراجعة</button>`
      : `<span class="et-count">بطاقة ${toAr(v.pos + 1)}/${toAr(v.queue.length)}</span>`);
}

// ====================== البلاغة: مختبر الصور ======================
function bayanLab() {
  const t = S.t, v = S.view, it = t.items[v.ii];
  const words = it.words.map((wd, i) => { const pl = v.placed[i]; return `<button class="et-word role-${pl ? roleClass(pl) : ''}${pl ? ' tagged' : ''}" data-et="bl-word:${i}">${esc(wd.w)}${pl ? `<i class="et-roletag">${esc(pl)}</i>` : ''}</button>`; }).join(' ');
  const roleBtns = t.roles.map((r) => `<button class="et-role${v.role === r ? ' on' : ''} role-${roleClass(r)}" data-et="bl-role:${encodeURIComponent(r)}">${esc(r)}</button>`).join('');
  const reveal = v.revealed ? `<div class="et-reveal"><div class="et-rtype">النوع: <b>${esc(it.type)}</b></div><p class="et-secret">✨ ${esc(it.secret)}</p></div>` : '';
  return shell(`<div class="et-line">${words}</div>
    <div class="et-roles">اختر ركنًا ثم اضغط الكلمةَ: ${roleBtns}</div>
    <div class="et-fb">${v.fb}</div>${reveal}`,
    `<button class="et-b" data-et="bl-prev" ${v.ii === 0 ? 'disabled' : ''}>⟶ السابق</button><span class="et-count">${toAr(v.ii + 1)}/${toAr(t.items.length)}</span><button class="et-b" data-et="bl-next">التالي ⟵</button>`);
}
function roleClass(r) { return { 'المشبَّه': 'a', 'المشبَّه به': 'b', 'الأداة': 'c', 'وجه الشبه': 'd', 'ليست ركنًا': 'x' }[r] || 'x'; }

// ====================== البلاغة: رادار المحسنات ======================
function badeeRadar() {
  const t = S.t, v = S.view, it = t.items[v.ii];
  const none = it.pair[0] === -1;
  const words = it.words.map((w, i) => `<button class="et-word${v.sel.includes(i) ? ' active' : ''}${v.solved && it.pair.includes(i) ? ' linked' : ''}" data-et="br-word:${i}" ${v.solved ? 'disabled' : ''}>${esc(w)}</button>`).join(' ');
  const reveal = v.solved ? `<div class="et-reveal"><div class="et-rtype">النوع: <b>${esc(it.type)}</b></div><p class="et-secret">🎵 ${esc(it.effect)}</p></div>` : '';
  return shell(`<div class="et-line">${words}</div>
    <p class="et-hint">اختر الكلمتينِ المرتبطتينِ (تضادّ/تشابه)، أو اضغط «لا يوجد محسّن» إن لم تجد.</p>
    <div class="et-fb">${v.fb}</div>${reveal}`,
    `<button class="et-b" data-et="br-none">🚫 لا يوجد محسّن</button><span class="et-count">${toAr(v.ii + 1)}/${toAr(t.items.length)}</span><button class="et-b" data-et="br-next">التالي ⟵</button>`);
}

// ====================== البلاغة: محلل النصوص ======================
function textAnalyzer() {
  const t = S.t, v = S.view, tx = t.texts[v.ti];
  const sel = `<select class="et-sel" data-et="ta-text">${t.texts.map((x, i) => `<option value="${i}"${i === v.ti ? ' selected' : ''}>${esc(x.title)} — ${esc(x.poet)}</option>`).join('')}</select>`;
  const lines = tx.lines.map((ln) => '<div class="et-vline">' + ln.split(/\s+/).map((word) => {
    const key = Object.keys(tx.glossary).find((g) => word.indexOf(g) >= 0 || g.indexOf(word) >= 0);
    return key ? `<span class="et-gloss" data-et="ta-tip:${encodeURIComponent(key)}">${esc(word)}</span>` : `<span>${esc(word)}</span>`;
  }).join(' ') + '</div>').join('');
  const g = v.tip ? tx.glossary[v.tip] : null;
  const tip = g ? `<div class="et-tip"><b>${esc(v.tip)}</b> — المعنى: ${esc(g.meaning)} · المرادف: ${esc(g.syn)} · المضاد: ${esc(g.ant)}</div>` : '<p class="et-hint">اضغط على الكلمةِ المميّزةِ ليظهرَ معناها ومرادفُها ومضادُّها.</p>';
  return shell(`${sel}<div class="et-poem">${lines}</div>${tip}
    <div class="et-analysis"><span class="et-chip">🏛️ العصر: ${esc(tx.era)}</span><span class="et-chip">✍️ الشاعر: ${esc(tx.poet)}</span><span class="et-chip">❤️ العاطفة: ${esc(tx.emotion)}</span></div>
    <div class="et-idea"><b>الفكرة العامة:</b> ${esc(tx.idea)}</div>`, '');
}

// ====================== البلاغة: ميزان العروض ======================
function aroodMeter() {
  const t = S.t, v = S.view, e = t.examples[v.ei];
  const sel = `<select class="et-sel" data-et="ar-ex">${t.examples.map((x, i) => `<option value="${i}"${i === v.ei ? ' selected' : ''}>${esc(x.shatr.slice(0, 28))}…</option>`).join('')}</select>`;
  const body = v.shown
    ? `<div class="et-arood"><div class="et-tafeel">${e.tafeelat.split(/\s+/).map((f) => `<span>${esc(f)}</span>`).join('')}</div><div class="et-bahr">البحر: <b>${esc(e.bahr)}</b></div><p class="et-hint">${esc(e.hint)}</p></div>`
    : `<button class="et-b primary" data-et="ar-show">قطّع البيت ⚙️</button>`;
  return shell(`<div class="et-shatr">${esc(e.shatr)}</div>${sel}
    <div class="et-legend">الرمز: المتحرك <b>${esc(t.symbols.moving)}</b> · الساكن <b>${esc(t.symbols.still)}</b></div>${body}`,
    `<button class="et-b" data-et="ar-prev" ${v.ei === 0 ? 'disabled' : ''}>⟶ السابق</button><span class="et-count">${toAr(v.ei + 1)}/${toAr(t.examples.length)}</span><button class="et-b" data-et="ar-next">التالي ⟵</button>`);
}

// ============================ الأحداث ============================
function act(a) {
  const v = S.view, t = S.t;
  // عام
  if (a === 'close') return closeTool();
  if (a.startsWith('tab:')) { S.section = a.slice(4); return renderHome(); }
  if (a.startsWith('open:')) return openTool(a.slice(5));
  if (a.startsWith('say:')) return speak(decodeURIComponent(a.slice(4)));
  if (!S.tool) return;
  // شجرة الإعراب
  if (a === 'st-sent') return; // handled on change
  if (a.startsWith('st-word:')) { const i = +a.slice(8); if (v.done[i]) return; v.wi = i; v.step = 0; v.fb = ''; return drawTool(); }
  if (a.startsWith('st-ans:')) {
    const ans = decodeURIComponent(a.slice(7)); const wd = t.sentences[v.si].words[v.wi]; const key = STEP_KEYS[v.step];
    if (ans === wd[key]) { v.step++; v.fb = '<span class="ok">صحيح ✔</span>'; if (v.step >= STEP_KEYS.length) { v.done[v.wi] = true; v.wi = null; v.fb = ''; } }
    else { v.fb = `<span class="bad">غير دقيق 🌱</span> ${esc(wd.why)}`; }
    return drawTool();
  }
  if (a === 'st-prev') { if (v.si > 0) { v.si--; Object.assign(v, { wi: null, step: 0, done: {}, fb: '' }); } return drawTool(); }
  if (a === 'st-next') { if (v.si < t.sentences.length - 1) { v.si++; Object.assign(v, { wi: null, step: 0, done: {}, fb: '' }); } return drawTool(); }
  // الميزان الصرفي
  if (a.startsWith('sf-pat:')) { const i = +a.slice(7); v.product = i; v.found[i] = true; return drawTool(); }
  // الطبيب النحوي
  if (a.startsWith('gd-find:')) { const i = +a.slice(8); const q = t.items[v.qi]; if (v.phase !== 'find') return; if (i === q.wrongIndex) { v.phase = 'fix'; v.fb = '<span class="ok">أصبتَ موضعَ الخطأ! اختر التصحيح.</span>'; } else { v.fb = '<span class="bad">ليست هي — دقّق أكثر.</span>'; } return drawTool(); }
  if (a.startsWith('gd-fix:')) { const ans = decodeURIComponent(a.slice(7)); const q = t.items[v.qi]; if (ans === q.answer) { v.score += 10; v.fb = '<span class="ok">تصحيحٌ سليم +١٠</span>'; } else { v.fb = '<span class="bad">التصحيحُ غير صحيح.</span>'; } v.phase = 'feedback'; return drawTool(); }
  if (a === 'gd-next') { v.qi++; v.phase = 'find'; v.fb = ''; return drawTool(); }
  if (a === 'gd-restart') { if (v.timer) clearInterval(v.timer); initTool('grammarDoctor'); return drawTool(); }
  // البطاقات
  if (a === 'fc-flip') { v.flip = !v.flip; return drawTool(); }
  if (a.startsWith('fc-rate:')) { const r = a.slice(8); v.tally[r]++; if (r === 'review') v.queue.push(v.queue[v.pos]); v.pos++; v.flip = false; return drawTool(); }
  if (a === 'fc-restart') { initTool('flashcards'); return drawTool(); }
  // مختبر الصور
  if (a.startsWith('bl-role:')) { v.role = decodeURIComponent(a.slice(8)); return drawTool(); }
  if (a.startsWith('bl-word:')) {
    const i = +a.slice(8); if (!v.role) { v.fb = '<span class="bad">اختر ركنًا أولًا.</span>'; return drawTool(); }
    const it = t.items[v.ii]; if (v.role === it.words[i].role) { v.placed[i] = v.role; v.fb = '<span class="ok">صحيح ✔</span>'; } else { v.fb = `<span class="bad">ليس «${esc(v.role)}» — حاوِل ركنًا آخر.</span>`; }
    const need = it.words.filter((w) => w.role !== 'ليست ركنًا');
    const ok = need.every((w) => Object.values(v.placed).includes(w.role));
    if (ok) v.revealed = true;
    return drawTool();
  }
  if (a === 'bl-prev') { if (v.ii > 0) { v.ii--; Object.assign(v, { role: null, placed: {}, revealed: false, fb: '' }); } return drawTool(); }
  if (a === 'bl-next') { if (v.ii < t.items.length - 1) { v.ii++; Object.assign(v, { role: null, placed: {}, revealed: false, fb: '' }); } else closeOrWrap(); return drawTool(); }
  // رادار المحسنات
  if (a.startsWith('br-word:')) {
    const i = +a.slice(8); const it = t.items[v.ii]; if (v.solved) return;
    if (v.sel.includes(i)) v.sel = v.sel.filter((x) => x !== i); else v.sel.push(i);
    if (v.sel.length === 2) { const [x, y] = v.sel.sort((p, q) => p - q); const [px, py] = [...it.pair].sort((p, q) => p - q); if (it.pair[0] !== -1 && x === px && y === py) { v.solved = true; v.fb = '<span class="ok">رابطٌ صحيح ✔</span>'; } else { v.fb = '<span class="bad">لا يوجدُ ارتباطٌ بينهما — جرّب غيرَهما.</span>'; v.sel = []; } }
    return drawTool();
  }
  if (a === 'br-none') { const it = t.items[v.ii]; if (it.pair[0] === -1) { v.solved = true; v.fb = '<span class="ok">صحيح: لا محسّنَ بديعيًّا هنا ✔</span>'; } else { v.fb = '<span class="bad">بل فيه محسّن — ابحث عنه.</span>'; } return drawTool(); }
  if (a === 'br-next') { if (v.ii < t.items.length - 1) { v.ii++; Object.assign(v, { sel: [], solved: false, fb: '' }); } return drawTool(); }
  // محلل النصوص
  if (a.startsWith('ta-tip:')) { v.tip = decodeURIComponent(a.slice(7)); return drawTool(); }
  // العروض
  if (a === 'ar-show') { v.shown = true; return drawTool(); }
  if (a === 'ar-prev') { if (v.ei > 0) { v.ei--; v.shown = false; } return drawTool(); }
  if (a === 'ar-next') { if (v.ei < t.examples.length - 1) { v.ei++; v.shown = false; } return drawTool(); }
}
function closeOrWrap() { /* نهاية القائمة: نُبقي آخر عنصر */ }

function onChange(e) {
  if (!S || !S.tool) return; const id = e.target.dataset ? e.target.dataset.et : null; if (!id) return; const v = S.view;
  if (id === 'st-sent') { v.si = +e.target.value; Object.assign(v, { wi: null, step: 0, done: {}, fb: '' }); drawTool(); }
  else if (id === 'sf-root') { v.ri = +e.target.value; v.product = null; v.found = {}; drawTool(); }
  else if (id === 'ta-text') { v.ti = +e.target.value; v.tip = null; drawTool(); }
  else if (id === 'ar-ex') { v.ei = +e.target.value; v.shown = false; drawTool(); }
}

let bound = false;
function bindOnce() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!S) return;
    const el = e.target.closest('[data-et]'); if (!el) return;
    const id = el.dataset.et;
    if (el.tagName === 'SELECT') return; // selects handled on change
    act(id);
  });
  document.addEventListener('change', onChange);
  addEventListener('keydown', (e) => { if (S && S.tool && e.key === 'Escape') closeTool(); });
}
