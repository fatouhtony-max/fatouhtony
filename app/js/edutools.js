// ================================================================
// الأدوات التفاعلية للأقسام الأربعة (المرحلة الأولى: النحو والبلاغة)
// صفحة /tools: تبويبات الأقسام + بطاقات الأدوات، وكل أداة تفتح مسرحًا تفاعليًا.
// البيانات العلمية منفصلة في curriculum-data.js.
// ================================================================
import { esc, toAr } from './ui.js';
import { SECTIONS, NAHW, BALAGHA, READING, WRITING } from './curriculum-data.js';
import { EXTRA } from './curriculum-extra.js';
import { EXTRA2 } from './curriculum-extra2.js';
import { award as achAward } from './achievements.js';

const app = document.getElementById('app');

// دمج المحتوى الإضافي مع الأدوات (مرة واحدة) لإثراء التمارين دون تعديل الأصل
let merged = false;
function applyExtra(E) {
  if (!E) return;
  if (E.options && E.options.role) NAHW.syntaxTree.options.role = [...new Set([...NAHW.syntaxTree.options.role, ...E.options.role])];
  const add = (arr, items) => { if (arr && items) arr.push(...items); };
  add(NAHW.syntaxTree.sentences, E.nahw?.syntaxTree);
  add(NAHW.sarfFactory.roots, E.nahw?.sarfFactory);
  add(NAHW.grammarDoctor.items, E.nahw?.grammarDoctor);
  add(NAHW.flashcards.cards, E.nahw?.flashcards);
  add(BALAGHA.bayanLab.items, E.balagha?.bayanLab);
  add(BALAGHA.badeeRadar.items, E.balagha?.badeeRadar);
  add(BALAGHA.textAnalyzer.texts, E.balagha?.textAnalyzer);
  add(BALAGHA.aroodMeter.examples, E.balagha?.aroodMeter);
  add(READING.deepReader.texts, E.reading?.deepReader);
  add(READING.vocabWeb.words, E.reading?.vocabWeb);
  add(READING.speedReader.passages, E.reading?.speedReader);
  add(READING.meaningSniper.rounds, E.reading?.meaningSniper);
  add(WRITING.spellChecker.items, E.writing?.spellChecker);
  add(WRITING.punctuationWorkshop.items, E.writing?.punctuationWorkshop);
  if (E.writing?.essayArchitect) {
    add(WRITING.essayArchitect.templates, E.writing.essayArchitect.templates);
    add(WRITING.essayArchitect.connectors, E.writing.essayArchitect.connectors);
    add(WRITING.essayArchitect.evidences, E.writing.essayArchitect.evidences);
  }
}
function mergeExtras() { if (merged) return; merged = true; applyExtra(EXTRA); applyExtra(EXTRA2); }
mergeExtras();
const TOOLSETS = { nahw: NAHW, balagha: BALAGHA, reading: READING, writing: WRITING };
// ترتيب الأدوات داخل كل قسم
const ORDER = {
  nahw: ['syntaxTree', 'sarfFactory', 'grammarDoctor', 'flashcards'],
  balagha: ['bayanLab', 'badeeRadar', 'textAnalyzer', 'aroodMeter'],
  reading: ['deepReader', 'vocabWeb', 'speedReader', 'meaningSniper'],
  writing: ['essayArchitect', 'spellChecker', 'punctuationWorkshop', 'rubricChecklist'],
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
function closeTool() { stopSpeed(); if (S.view && S.view.timer) { clearInterval(S.view.timer); } if (S.ov) { S.ov.remove(); S.ov = null; } S.tool = null; }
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
  else if (key === 'deepReader') S.view = { ti: 0, qi: 0, answered: null, fb: '' };
  else if (key === 'vocabWeb') S.view = { wi: 0, open: null };
  else if (key === 'speedReader') S.view = { pi: 0, speed: 1, phase: 'ready', idx: 0, timer: null, qi: 0, score: 0, answered: null };
  else if (key === 'meaningSniper') S.view = { ri: 0, score: 0, stars: 0, answered: null, fb: '', hi: loadHi('meaning-sniper') };
  else if (key === 'essayArchitect') S.view = { tpl: 0, texts: {}, lastEl: null, preview: '' };
  else if (key === 'spellChecker') S.view = { qi: 0, answered: null, fb: '' };
  else if (key === 'punctuationWorkshop') S.view = { qi: 0, answered: null, fb: '' };
  else if (key === 'rubricChecklist') S.view = { checked: {} };
  if (key === 'grammarDoctor') startTimer();
}
function drawTool() {
  const k = S.tool; const map = { syntaxTree, sarfFactory, grammarDoctor, flashcards, bayanLab, badeeRadar, textAnalyzer, aroodMeter, deepReader, vocabWeb, speedReader, meaningSniper, essayArchitect, spellChecker, punctuationWorkshop, rubricChecklist };
  S.ov.innerHTML = map[k]();
  if (k === 'essayArchitect') restoreEssay();
  if (k === 'badeeRadar' && S.view.solved) requestAnimationFrame(drawRadarLine);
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
  const btns = r.derivations.map((d, i) => `<button class="et-pat${v.found[i] ? ' found' : ''}" draggable="true" data-pat="${i}" data-et="sf-pat:${i}">${esc(d.pattern)}</button>`).join('');
  const p = v.product != null ? r.derivations[v.product] : null;
  const product = p ? `<div class="et-product"><div class="et-pword">${esc(p.word)} <button class="et-say" data-et="say:${encodeURIComponent(p.word)}">🔊</button></div>
    <div class="et-pmeta"><span class="et-ptype">${esc(p.type)}</span> · على وزن <b>${esc(p.pattern)}</b></div><p class="et-pmean">${esc(p.meaning)}</p></div>` : '';
  const found = Object.keys(v.found).length;
  return shell(`<div class="et-drop" id="et-drop"><div class="et-root">${letters}</div><span class="et-drop-hint">⇩ اسحب الوزنَ وأفلِته هنا على الجذرِ لتصنعَ المشتقَّ (أو اضغطه)</span></div>
    <div class="et-sub">الجذر الأصلي: <b>${esc(r.base)}</b></div>${sel}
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
function finishDoctor() { const v = S.view; if (v.timer) clearInterval(v.timer); if (v.score > v.hi) { v.hi = v.score; saveHi('grammar-doctor', v.score); } if (v.score > 0) achAward('tools', 'grammar-doctor', v.score, 'طبيب القواعد'); }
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

// رسم خط الربط الملوّن بين الكلمتين المتصلتين (رادار المحسنات)
function drawRadarLine() {
  if (!S.ov) return; const line = S.ov.querySelector('.et-line'); if (!line) return;
  const linked = [...line.querySelectorAll('.et-word.linked')]; if (linked.length < 2) return;
  const lr = line.getBoundingClientRect();
  const pts = linked.map((el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - lr.left, y: r.top + r.height / 2 - lr.top }; });
  let svg = line.querySelector('.et-radar-svg');
  if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'et-radar-svg'); line.insertBefore(svg, line.firstChild); }
  svg.setAttribute('width', lr.width); svg.setAttribute('height', lr.height);
  svg.innerHTML = `<line x1="${pts[0].x}" y1="${pts[0].y}" x2="${pts[1].x}" y2="${pts[1].y}"/><circle cx="${pts[0].x}" cy="${pts[0].y}" r="5"/><circle cx="${pts[1].x}" cy="${pts[1].y}" r="5"/>`;
}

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

// ====================== القراءة: الفهم العميق ======================
const LEVEL_CLASS = { 'مباشر': 'lv1', 'استنتاجي': 'lv2', 'ناقد': 'lv3' };
function deepReader() {
  const t = S.t, v = S.view, tx = t.texts[v.ti], q = tx.questions[v.qi];
  const sel = `<select class="et-sel" data-et="dr-text">${t.texts.map((x, i) => `<option value="${i}"${i === v.ti ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select>`;
  const opts = q.options.map((o) => `<button class="et-opt" data-et="dr-ans:${encodeURIComponent(o)}" ${v.answered ? 'disabled' : ''}>${esc(o)}</button>`).join('');
  const ev = v.answered ? `<div class="et-evidence">${v.answered === q.answer ? '<b class="ok">إجابة صحيحة ✔</b>' : `<b class="bad">الصواب: ${esc(q.answer)}</b>`}<p>📌 الدليل من النص: ${esc(q.evidence)}</p></div>` : '';
  return shell(`${sel}<div class="et-passage">${esc(tx.passage)}</div>
    <div class="et-qbox"><span class="et-lvl ${LEVEL_CLASS[q.level]}">مستوى: ${esc(q.level)}</span><div class="et-step-q">${esc(q.q)}</div><div class="et-opts">${opts}</div>${ev}</div>`,
    `<button class="et-b" data-et="dr-prev" ${v.qi === 0 ? 'disabled' : ''}>⟶ سؤال سابق</button><span class="et-count">سؤال ${toAr(v.qi + 1)}/${toAr(tx.questions.length)}</span><button class="et-b" data-et="dr-next">سؤال تالٍ ⟵</button>`);
}

// ====================== القراءة: شبكة المفردات ======================
function vocabWeb() {
  const t = S.t, v = S.view, w = t.words[v.wi];
  const sel = `<select class="et-sel" data-et="vw-word">${t.words.map((x, i) => `<option value="${i}"${i === v.wi ? ' selected' : ''}>${esc(x.word)}</option>`).join('')}</select>`;
  const branches = [['مرادف', w.syn], ['مضاد', w.ant], ['الجمع', w.plural], ['الجذر', w.root], ['في سياق', w.contexts.join(' • ')]];
  const nodes = branches.map(([label], i) => `<button class="et-node${v.open === i ? ' on' : ''}" data-et="vw-node:${i}">${esc(label)}</button>`).join('');
  const panel = v.open != null ? `<div class="et-node-panel"><b>${esc(branches[v.open][0])}:</b> ${esc(branches[v.open][1])}</div>` : '<p class="et-hint">اضغط فرعًا لاستكشافِ عائلةِ الكلمة اللغوية.</p>';
  return shell(`${sel}<div class="et-central">${esc(w.word)} <button class="et-say" data-et="say:${encodeURIComponent(w.word)}">🔊</button></div>
    <div class="et-nodes">${nodes}</div>${panel}`, '');
}

// ====================== القراءة: مدرب القراءة السريعة ======================
function stopSpeed() { const v = S.view; if (v.timer) { clearInterval(v.timer); v.timer = null; } }
function speedReader() {
  const t = S.t, v = S.view, pg = t.passages[v.pi]; const wpm = t.speeds[v.speed];
  const sel = `<select class="et-sel" data-et="sr-pass" ${v.phase === 'reading' ? 'disabled' : ''}>${t.passages.map((x, i) => `<option value="${i}"${i === v.pi ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select>`;
  const speedBtns = t.speeds.map((s, i) => `<button class="et-chip-btn${v.speed === i ? ' on' : ''}" data-et="sr-speed:${i}">${toAr(s)} ك/د</button>`).join('');
  if (v.phase === 'ready') return shell(`${sel}<div class="et-sr-speed">السرعة: ${speedBtns}</div><div class="et-sr-window">اضغط «ابدأ» لتُعرَضَ الكلماتُ بسرعةٍ تدرّبُ عينَك.</div>`,
    `<button class="et-b primary" data-et="sr-start">▶ ابدأ</button>`);
  if (v.phase === 'reading') { const words = pg.text.split(/\s+/); const word = words[v.idx] || '';
    return shell(`<div class="et-sr-window live">${esc(word)}</div><div class="et-sr-prog">${toAr(v.idx + 1)}/${toAr(words.length)} · ${toAr(wpm)} ك/د</div>`,
      `<button class="et-b" data-et="sr-stop">⏹ إيقاف</button>`); }
  // quiz
  const q = pg.questions[v.qi];
  if (!q) return shell(`<div class="et-result"><div class="et-big">⚡ النتيجة: ${toAr(v.score)}/${toAr(pg.questions.length)}</div><p class="et-hint">كرّر بسرعةٍ أعلى لتوسيعِ مدى العين.</p></div>`, `<button class="et-b" data-et="sr-again">🔁 إعادة</button>`);
  const opts = q.options.map((o) => `<button class="et-opt" data-et="sr-ans:${encodeURIComponent(o)}" ${v.answered ? 'disabled' : ''}>${esc(o)}</button>`).join('');
  const fb = v.answered ? (v.answered === q.answer ? '<b class="ok">صحيح ✔</b>' : `<b class="bad">الصواب: ${esc(q.answer)}</b>`) : '';
  return shell(`<div class="et-step-q">بعد القراءة — ${esc(q.q)}</div><div class="et-opts">${opts}</div><div class="et-fb">${fb}</div>`,
    `<span class="et-count">سؤال ${toAr(v.qi + 1)}/${toAr(pg.questions.length)}</span>${v.answered ? '<button class="et-b primary" data-et="sr-nextq">التالي ←</button>' : ''}`);
}

// ====================== القراءة: قناص المعاني ======================
function meaningSniper() {
  const t = S.t, v = S.view;
  if (v.ri >= t.rounds.length) { if (v.score > v.hi) { v.hi = v.score; saveHi('meaning-sniper', v.score); } if (v.score > 0) achAward('tools', 'meaning-sniper', v.score, 'قنص المعاني'); return shell(`<div class="et-result"><div class="et-big">🎯 درجتُك: ${toAr(v.score)}</div><div class="et-hi">النجوم: ${'⭐'.repeat(Math.max(1, Math.round(v.stars)))} · أعلى درجة: ${toAr(v.hi)}</div></div>`, `<button class="et-b" data-et="ms-restart">🔁 إعادة</button>`); }
  const r = t.rounds[v.ri];
  const opts = shuffle(r.options).map((o) => `<button class="et-opt big" data-et="ms-ans:${encodeURIComponent(o)}" ${v.answered ? 'disabled' : ''}>${esc(o)}</button>`).join('');
  const fb = v.answered ? (v.answered === r.answer ? '<b class="ok">إصابة! 🎯 +١٠</b>' : `<b class="bad">أخطأتَ — الصواب: ${esc(r.answer)}</b>`) : '';
  return shell(`<div class="et-ms-ask">اقتنِص <b>${esc(r.ask)}</b> كلمةِ:</div><div class="et-central">${esc(r.word)}</div><div class="et-opts">${opts}</div><div class="et-fb">${fb}</div>`,
    `<span class="et-count">مرحلة ${toAr(v.ri + 1)}/${toAr(t.rounds.length)} · النقاط ${toAr(v.score)} · أعلى ${toAr(v.hi)}</span>${v.answered ? '<button class="et-b primary" data-et="ms-next">التالي ←</button>' : ''}`);
}

// ====================== التعبير: المهندس المعماري ======================
function captureEssay() { if (!S.ov) return; S.ov.querySelectorAll('textarea[data-field]').forEach((ta) => { S.view.texts[S.view.tpl + ':' + ta.dataset.field] = ta.value; }); }
function restoreEssay() { if (!S.ov) return; S.ov.querySelectorAll('textarea[data-field]').forEach((ta) => { const val = S.view.texts[S.view.tpl + ':' + ta.dataset.field]; if (val != null) ta.value = val; }); }
function essayArchitect() {
  const t = S.t, v = S.view, tpl = t.templates[v.tpl];
  const tabs = t.templates.map((x, i) => `<button class="et-chip-btn${v.tpl === i ? ' on' : ''}" data-et="ea-tpl:${i}">${esc(x.type)}</button>`).join('');
  const fields = tpl.parts.map((p, i) => `<div class="et-field"><label>${esc(p.label)}</label><textarea class="et-ta" data-field="${i}" placeholder="${esc(p.hint)}" rows="2"></textarea></div>`).join('');
  const conns = t.connectors.map((c) => `<button class="et-ins" data-et="ea-ins:${encodeURIComponent(c + ' ')}">${esc(c)}</button>`).join('');
  const evs = t.evidences.map((e, i) => `<button class="et-ins ev" data-et="ea-ev:${i}" title="${esc(e.source)}">${esc(e.text.slice(0, 22))}…</button>`).join('');
  const preview = v.preview ? `<div class="et-preview"><b>📄 معاينة المقال:</b><p>${esc(v.preview)}</p></div>` : '';
  return shell(`<div class="et-sr-speed">القالب: ${tabs}</div>${fields}
    <div class="et-toolbox"><div class="et-tb-title">🔗 أدوات الربط (اضغط لإدراجها):</div><div class="et-ins-row">${conns}</div>
    <div class="et-tb-title">📜 شواهد:</div><div class="et-ins-row">${evs}</div></div>${preview}`,
    `<button class="et-b primary" data-et="ea-preview">👁️ معاينة المقال</button>`);
}

// ====================== التعبير: المصحح الإملائي ======================
function spellChecker() {
  const t = S.t, v = S.view;
  if (v.qi >= t.items.length) return shell(`<div class="et-result"><div class="et-big">✅ أتممتَ التدريب</div><p class="et-hint">راجِع القواعدَ الإملائيةَ وأعِد المحاولة.</p></div>`, `<button class="et-b" data-et="sc-restart">🔁 إعادة</button>`);
  const q = t.items[v.qi];
  const opts = q.options.map((o) => `<button class="et-opt big${v.answered && o === q.answer ? ' correct' : ''}" data-et="sc-ans:${encodeURIComponent(o)}" ${v.answered ? 'disabled' : ''}>${esc(o)}</button>`).join('');
  const rule = v.answered ? `<div class="et-rx"><b>📘 قانونُ القاعدة</b><p>${esc(q.rule)}</p>${v.answered === q.answer ? '<span class="ok">إجابةٌ صحيحة ✔</span>' : `<span class="bad">الصواب: ${esc(q.answer)}</span>`}<br><button class="et-b primary" data-et="sc-next">التالي ←</button></div>` : '';
  return shell(`<div class="et-step-q">${esc(q.q)}</div><div class="et-opts">${opts}</div>${rule}`,
    `<span class="et-count">${toAr(v.qi + 1)}/${toAr(t.items.length)}</span>`);
}

// ====================== التعبير: ورشة الترقيم ======================
function punctuationWorkshop() {
  const t = S.t, v = S.view;
  if (v.qi >= t.items.length) return shell(`<div class="et-result"><div class="et-big">⁉️ أحسنت!</div><p class="et-hint">لاحظتَ كيف تُغيّرُ العلامةُ المعنى.</p></div>`, `<button class="et-b" data-et="pw-restart">🔁 إعادة</button>`);
  const q = t.items[v.qi];
  const slot = v.answered ? `<span class="et-pmark ${v.answered === q.answer ? 'ok' : 'bad'}">${esc(v.answered)}</span>` : '<span class="et-slot">▢</span>';
  const opts = t.marks.map((m) => `<button class="et-opt big" data-et="pw-ans:${encodeURIComponent(m)}" ${v.answered ? 'disabled' : ''}>${esc(m)}</button>`).join('');
  const note = v.answered ? `<div class="et-rx">${v.answered === q.answer ? '<span class="ok">صحيح ✔</span>' : `<span class="bad">الصواب: ${esc(q.answer)}</span>`}<p>${esc(q.note)}</p><button class="et-b primary" data-et="pw-next">التالي ←</button></div>` : '';
  return shell(`<div class="et-punct">${esc(q.before)} ${slot} ${esc(q.after)}</div><div class="et-opts">${opts}</div>${note}`,
    `<span class="et-count">${toAr(v.qi + 1)}/${toAr(t.items.length)}</span>`);
}

// ====================== التعبير: مقيّم الكتابة الذاتي ======================
function rubricChecklist() {
  const t = S.t, v = S.view;
  const score = t.criteria.reduce((s, c, i) => s + (v.checked[i] ? c.weight : 0), 0);
  const rows = t.criteria.map((c, i) => `<label class="et-rubric${v.checked[i] ? ' on' : ''}"><input type="checkbox" data-et="rb-chk:${i}" ${v.checked[i] ? 'checked' : ''}><span><b>${esc(c.label)}</b> <i>(${toAr(c.weight)})</i><br><small>${esc(c.desc)}</small></span></label>`).join('');
  const recs = t.criteria.filter((c, i) => !v.checked[i]);
  const recHtml = recs.length ? `<div class="et-recs"><b>توصياتٌ للتحسين:</b><ul>${recs.map((c) => `<li>${esc(c.label)}: ${esc(c.tip)}</li>`).join('')}</ul></div>` : '<div class="et-recs ok">🌟 ممتاز! استوفيتَ جميعَ المعايير.</div>';
  const grade = score >= 90 ? 'ممتاز' : score >= 75 ? 'جيد جدًا' : score >= 60 ? 'جيد' : 'يحتاج تحسينًا';
  return shell(`<div class="et-score-ring"><b>${toAr(score)}</b><small>/١٠٠ — ${grade}</small></div><div class="et-rubrics">${rows}</div>${recHtml}`, '');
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
  // الفهم العميق
  if (a.startsWith('dr-ans:')) { v.answered = decodeURIComponent(a.slice(7)); return drawTool(); }
  if (a === 'dr-prev') { if (v.qi > 0) { v.qi--; v.answered = null; } return drawTool(); }
  if (a === 'dr-next') { const tx = t.texts[v.ti]; if (v.qi < tx.questions.length - 1) { v.qi++; v.answered = null; } return drawTool(); }
  // شبكة المفردات
  if (a.startsWith('vw-node:')) { const i = +a.slice(8); v.open = v.open === i ? null : i; return drawTool(); }
  // القراءة السريعة
  if (a.startsWith('sr-speed:')) { v.speed = +a.slice(9); return drawTool(); }
  if (a === 'sr-start') { startSpeed(); return; }
  if (a === 'sr-stop') { stopSpeed(); v.phase = 'quiz'; v.qi = 0; v.score = 0; v.answered = null; return drawTool(); }
  if (a.startsWith('sr-ans:')) { const ans = decodeURIComponent(a.slice(7)); const q = t.passages[v.pi].questions[v.qi]; v.answered = ans; if (ans === q.answer) v.score++; return drawTool(); }
  if (a === 'sr-nextq') { v.qi++; v.answered = null; return drawTool(); }
  if (a === 'sr-again') { stopSpeed(); initTool('speedReader'); return drawTool(); }
  // قناص المعاني
  if (a.startsWith('ms-ans:')) { const ans = decodeURIComponent(a.slice(7)); const r = t.rounds[v.ri]; v.answered = ans; if (ans === r.answer) { v.score += 10; v.stars += 0.5; } return drawTool(); }
  if (a === 'ms-next') { v.ri++; v.answered = null; return drawTool(); }
  if (a === 'ms-restart') { initTool('meaningSniper'); return drawTool(); }
  // المهندس المعماري
  if (a.startsWith('ea-tpl:')) { captureEssay(); v.tpl = +a.slice(7); v.preview = ''; return drawTool(); }
  if (a.startsWith('ea-ins:')) { insertEssay(decodeURIComponent(a.slice(7))); return; }
  if (a.startsWith('ea-ev:')) { const e = t.evidences[+a.slice(6)]; insertEssay(e.text + ' '); return; }
  if (a === 'ea-preview') { captureEssay(); const tpl = t.templates[v.tpl]; v.preview = tpl.parts.map((p, i) => v.texts[v.tpl + ':' + i] || '').filter(Boolean).join('\n'); return drawTool(); }
  // المصحح الإملائي
  if (a.startsWith('sc-ans:')) { v.answered = decodeURIComponent(a.slice(7)); return drawTool(); }
  if (a === 'sc-next') { v.qi++; v.answered = null; return drawTool(); }
  if (a === 'sc-restart') { initTool('spellChecker'); return drawTool(); }
  // ورشة الترقيم
  if (a.startsWith('pw-ans:')) { v.answered = decodeURIComponent(a.slice(7)); return drawTool(); }
  if (a === 'pw-next') { v.qi++; v.answered = null; return drawTool(); }
  if (a === 'pw-restart') { initTool('punctuationWorkshop'); return drawTool(); }
  // المقيّم الذاتي
  if (a.startsWith('rb-chk:')) { const i = +a.slice(7); v.checked[i] = !v.checked[i]; return drawTool(); }
}
function startSpeed() {
  const v = S.view, t = S.t; v.phase = 'reading'; v.idx = 0; drawTool();
  const words = t.passages[v.pi].text.split(/\s+/); const wpm = t.speeds[v.speed]; const ms = Math.round(60000 / wpm);
  stopSpeed();
  v.timer = setInterval(() => {
    if (!S.ov || S.tool !== 'speedReader') { stopSpeed(); return; }
    v.idx++;
    if (v.idx >= words.length) { stopSpeed(); v.phase = 'quiz'; v.qi = 0; v.score = 0; v.answered = null; }
    drawTool();
  }, ms);
}
function insertEssay(text) {
  const v = S.view; let ta = v.lastEl;
  if (!ta || !ta.isConnected) ta = S.ov && S.ov.querySelector('textarea[data-field]');
  if (!ta) return;
  const start = ta.selectionStart != null ? ta.selectionStart : ta.value.length;
  ta.value = ta.value.slice(0, start) + text + ta.value.slice(ta.selectionEnd != null ? ta.selectionEnd : start);
  ta.focus(); const pos = start + text.length; try { ta.setSelectionRange(pos, pos); } catch { /* تجاهل */ }
  captureEssay();
}
function closeOrWrap() { /* نهاية القائمة: نُبقي آخر عنصر */ }

function onChange(e) {
  if (!S || !S.tool) return; const id = e.target.dataset ? e.target.dataset.et : null; if (!id) return; const v = S.view;
  if (id === 'st-sent') { v.si = +e.target.value; Object.assign(v, { wi: null, step: 0, done: {}, fb: '' }); drawTool(); }
  else if (id === 'sf-root') { v.ri = +e.target.value; v.product = null; v.found = {}; drawTool(); }
  else if (id === 'ta-text') { v.ti = +e.target.value; v.tip = null; drawTool(); }
  else if (id === 'ar-ex') { v.ei = +e.target.value; v.shown = false; drawTool(); }
  else if (id === 'dr-text') { v.ti = +e.target.value; v.qi = 0; v.answered = null; drawTool(); }
  else if (id === 'vw-word') { v.wi = +e.target.value; v.open = null; drawTool(); }
  else if (id === 'sr-pass') { v.pi = +e.target.value; drawTool(); }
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
  document.addEventListener('focusin', (e) => { if (S && S.tool === 'essayArchitect' && e.target.matches && e.target.matches('textarea[data-field]')) S.view.lastEl = e.target; });
  // السحب والإفلات للميزان الصرفي
  document.addEventListener('dragstart', (e) => { const c = e.target.closest && e.target.closest('[data-pat]'); if (c && e.dataTransfer) { e.dataTransfer.setData('text/plain', c.dataset.pat); e.dataTransfer.effectAllowed = 'copy'; } });
  document.addEventListener('dragover', (e) => { const z = e.target.closest && e.target.closest('#et-drop'); if (z) { e.preventDefault(); z.classList.add('over'); } });
  document.addEventListener('dragleave', (e) => { const z = e.target.closest && e.target.closest('#et-drop'); if (z) z.classList.remove('over'); });
  document.addEventListener('drop', (e) => { const z = e.target.closest && e.target.closest('#et-drop'); if (z && S && S.tool === 'sarfFactory') { e.preventDefault(); z.classList.remove('over'); const i = e.dataTransfer.getData('text/plain'); if (i !== '') act('sf-pat:' + i); } });
  addEventListener('resize', () => { if (S && S.tool === 'badeeRadar' && S.view.solved) drawRadarLine(); });
  addEventListener('keydown', (e) => { if (S && S.tool && e.key === 'Escape') closeTool(); });
}
