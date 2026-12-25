// ================================================================
// محرك الدرس التفاعلي بملء الشاشة (٤ مراحل)
// 🎬 العرض السينمائي · 🌳 شجرة العائلة · 🎮 الألعاب · 📚 بنك الكلمات
// data-driven من lessons-data.js — مسار /lesson/:id
// ================================================================
import { esc, toAr } from './ui.js';
import { LESSONS } from './lessons-data.js';
import { award as achAward } from './achievements.js';
import { openStudio } from './cinemax.js';

const app = document.getElementById('app');
const STAGES = [['cinema', '🎬', 'العرض السينمائي'], ['tree', '🌳', 'شجرة العائلة'], ['games', '🎮', 'الألعاب'], ['cards', '📚', 'بنك الكلمات']];
let S = null;

function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function speak(t) { try { const u = new SpeechSynthesisUtterance(String(t).replace(/[\u064B-\u0652\u0670]/g, '')); u.lang = 'ar-SA'; u.rate = 0.82; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }

export function lessonPage(id) {
  const L = LESSONS[id]; if (!L) { app.innerHTML = '<div class="dashpage"><div class="dashin"><p>الدرس غير موجود.</p></div></div>'; return; }
  document.documentElement.classList.add('dashmode', 'immersive');
  S = { L, stage: 'cinema', sc: 0, node: 0, gi: 0, gv: null, flip: {} };
  initGame(); render(); bindOnce();
}

function render() {
  const L = S.L;
  const nav = STAGES.map(([k, e, n]) => `<button class="lf-tab${S.stage === k ? ' on' : ''}" data-lf="stage:${k}"><span>${e}</span>${esc(n)}</button>`).join('');
  app.innerHTML = `<div class="dashpage"><div class="dashin lf" style="--c:${L.color};--c2:${L.color2}">
    <div class="lf-top"><a class="lf-x" href="/#learn" data-link title="رجوع">✕</a>
      <div class="lf-title"><span class="lf-ic">${L.icon}</span><div><h1>${esc(L.title)}</h1><p>${esc(L.subtitle)}</p></div></div>
      <button class="lf-teacher" data-lf="studio" title="تعديلات المعلّم">✏️ تعديلات المعلّم</button></div>
    <div class="lf-tabs">${nav}</div>
    <div class="lf-stage" id="lf-stage">${stageHTML()}</div>
  </div></div>`;
}
function draw() { const el = document.getElementById('lf-stage'); if (el) el.innerHTML = stageHTML(); document.querySelectorAll('.lf-tab').forEach((b) => b.classList.toggle('on', b.dataset.lf === 'stage:' + S.stage)); }

function stageHTML() {
  if (S.stage === 'cinema') return cinema();
  if (S.stage === 'tree') return tree();
  if (S.stage === 'games') return games();
  return cards();
}

// ------------------------- 🎬 العرض السينمائي -------------------------
function cinema() {
  const L = S.L, sc = L.scenes[S.sc], n = L.scenes.length;
  const dots = L.scenes.map((_, i) => `<span class="lf-dot${i === S.sc ? ' on' : ''}${i < S.sc ? ' done' : ''}"></span>`).join('');
  return `<div class="lf-cinema">
    <div class="lf-progress"><div class="lf-progress-fill" style="width:${Math.round(((S.sc + 1) / n) * 100)}%"></div></div>
    <div class="lf-scene" key="${S.sc}">
      <div class="lf-scene-num">${toAr(S.sc + 1)} / ${toAr(n)}</div>
      <h2 class="lf-scene-t">${esc(sc.t)}</h2>
      <p class="lf-scene-text">${esc(sc.text)}</p>
      ${sc.ex ? `<div class="lf-scene-ex">${esc(sc.ex)} <button class="lf-say" data-lf="say:${encodeURIComponent(sc.ex)}">🔊</button></div>` : ''}
    </div>
    <div class="lf-dots">${dots}</div>
    <div class="lf-cine-nav">
      <button class="lf-b" data-lf="sc-prev" ${S.sc === 0 ? 'disabled' : ''}>⟶ السابق</button>
      ${S.sc < n - 1 ? `<button class="lf-b primary" data-lf="sc-next">التالي ⟵</button>` : `<button class="lf-b primary" data-lf="stage:tree">إلى شجرة العائلة 🌳</button>`}
    </div>
  </div>`;
}

// ------------------------- 🌳 شجرة العائلة -------------------------
function tree() {
  const L = S.L, tr = L.tree, node = tr.nodes[S.node];
  const nodes = tr.nodes.map((nd, i) => `<button class="lf-node${i === S.node ? ' on' : ''}" data-lf="node:${i}">${esc(nd.label)}</button>`).join('');
  return `<div class="lf-tree">
    <div class="lf-root">${esc(tr.root)}</div>
    <div class="lf-branches-line"></div>
    <div class="lf-nodes">${nodes}</div>
    <p class="lf-hint">${esc(tr.hint)}</p>
    <div class="lf-node-detail">
      <div class="lf-nd-label">${esc(node.label)} <button class="lf-say" data-lf="say:${encodeURIComponent(node.example)}">🔊</button></div>
      <p class="lf-nd-mean">${esc(node.meaning)}</p>
      <div class="lf-nd-ex">${esc(node.example)}</div>
    </div>
  </div>`;
}

// ------------------------- 🎮 الألعاب -------------------------
function initGame() {
  const g = S.L.games[S.gi];
  if (g.kind === 'mcq' || g.kind === 'whoami') S.gv = { i: 0, score: 0, answered: null };
  else if (g.kind === 'sort') S.gv = { i: 0, score: 0, pool: shuffle(g.items.map((_, i) => i)), fb: '' };
  else if (g.kind === 'transform') S.gv = { i: 0, score: 0, step: 'present', answered: null };
}
function games() {
  const L = S.L, g = L.games[S.gi];
  const tabs = L.games.map((x, i) => `<button class="lf-gtab${i === S.gi ? ' on' : ''}" data-lf="game:${i}">${x.icon} ${esc(x.title)}</button>`).join('');
  return `<div class="lf-games"><div class="lf-gtabs">${tabs}</div>
    <p class="lf-gintro">${esc(g.intro)}</p>${gameBody(g)}</div>`;
}
function gameBody(g) {
  const v = S.gv;
  if (g.kind === 'mcq' || g.kind === 'whoami') {
    if (v.i >= g.items.length) return `<div class="lf-result"><div class="lf-big">🏆 نتيجتُك: ${toAr(v.score)}/${toAr(g.items.length)}</div><button class="lf-b" data-lf="g-restart">🔁 إعادة</button></div>`;
    const it = g.items[v.i]; const q = g.kind === 'mcq' ? it.prompt : it.clue;
    const opts = it.options.map((o, i) => `<button class="lf-opt${v.answered != null ? (i === it.answer ? ' correct' : (i === v.answered ? ' wrong' : '')) : ''}" data-lf="g-ans:${i}" ${v.answered != null ? 'disabled' : ''}>${esc(o)}</button>`).join('');
    const fb = v.answered != null ? `<div class="lf-fb ${v.answered === it.answer ? 'ok' : 'bad'}">${v.answered === it.answer ? 'أحسنت! ✔' : 'حاوِل التذكّر 🌱'} ${esc(it.why)}</div><button class="lf-b primary" data-lf="g-next">التالي ←</button>` : '';
    return `<div class="lf-q">${esc(q)}</div><div class="lf-opts">${opts}</div>${fb}<div class="lf-gcount">سؤال ${toAr(v.i + 1)}/${toAr(g.items.length)} · ⭐ ${toAr(v.score)}</div>`;
  }
  if (g.kind === 'sort') {
    if (v.pool.length === 0) return `<div class="lf-result"><div class="lf-big">🚂 أحسنت! صنّفتَ الجميع · ⭐ ${toAr(v.score)}</div><button class="lf-b" data-lf="g-restart">🔁 إعادة</button></div>`;
    const it = g.items[v.pool[0]];
    const bins = g.bins.map((b, i) => `<button class="lf-bin" data-lf="g-bin:${i}">${esc(b)}</button>`).join('');
    return `<div class="lf-sortword">${esc(it.word)} <button class="lf-say" data-lf="say:${encodeURIComponent(it.word)}">🔊</button></div>
      <div class="lf-bins">${bins}</div><div class="lf-fb" id="lf-sortfb">${v.fb}</div>
      <div class="lf-gcount">باقٍ ${toAr(v.pool.length)} · ⭐ ${toAr(v.score)}</div>`;
  }
  // transform
  if (v.i >= g.items.length) return `<div class="lf-result"><div class="lf-big">🪄 رائع! ⭐ ${toAr(v.score)}</div><button class="lf-b" data-lf="g-restart">🔁 إعادة</button></div>`;
  const it = g.items[v.i]; const part = it[v.step]; const label = v.step === 'present' ? 'المضارع' : 'الأمر';
  const opts = shuffle(part.options).map((o) => `<button class="lf-opt" data-lf="g-tr:${encodeURIComponent(o)}" ${v.answered ? 'disabled' : ''}>${esc(o)}</button>`).join('');
  const fb = v.answered ? `<div class="lf-fb ${v.answered === part.answer ? 'ok' : 'bad'}">${v.answered === part.answer ? 'صحيح ✔' : 'الصواب: ' + esc(part.answer)}</div><button class="lf-b primary" data-lf="g-trnext">التالي ←</button>` : '';
  return `<div class="lf-q">الماضي: <b>${esc(it.past)}</b> — اختر <b>${label}</b> منه:</div><div class="lf-opts">${opts}</div>${fb}
    <div class="lf-gcount">${toAr(v.i + 1)}/${toAr(g.items.length)} · ⭐ ${toAr(v.score)}</div>`;
}

// ------------------------- 📚 بنك الكلمات -------------------------
function cards() {
  const L = S.L;
  return `<div class="lf-cards">${L.cards.map((c, i) => `<button class="lf-card${S.flip[i] ? ' flipped' : ''}" data-lf="flip:${i}">
    <div class="lf-card-in"><div class="lf-card-front">${esc(c.front)}</div><div class="lf-card-back">${esc(c.back)}</div></div></button>`).join('')}</div>
    <p class="lf-hint">اضغط البطاقةَ لقلبِها وكشفِ الإعرابِ المبسّط.</p>`;
}

// ------------------------- الأحداث -------------------------
function act(a) {
  const v = S.gv, g = S.L.games[S.gi];
  if (a.startsWith('stage:')) { S.stage = a.slice(6); return draw(); }
  if (a.startsWith('say:')) return speak(decodeURIComponent(a.slice(4)));
  if (a === 'sc-prev') { if (S.sc > 0) S.sc--; return draw(); }
  if (a === 'sc-next') { if (S.sc < S.L.scenes.length - 1) S.sc++; return draw(); }
  if (a.startsWith('node:')) { S.node = +a.slice(5); return draw(); }
  if (a.startsWith('game:')) { S.gi = +a.slice(5); initGame(); return draw(); }
  if (a === 'g-restart') { initGame(); return draw(); }
  if (a.startsWith('g-ans:')) { const i = +a.slice(6); const it = g.items[v.i]; v.answered = i; if (i === it.answer) { v.score++; achAward('flesson', S.L.id + ':' + S.gi + ':mcq:' + v.i, 1, S.L.title); } return draw(); }
  if (a === 'g-next') { v.i++; v.answered = null; return draw(); }
  if (a.startsWith('g-bin:')) {
    const i = +a.slice(6); const it = g.items[v.pool[0]];
    if (i === it.bin) { v.score++; achAward('flesson', S.L.id + ':' + S.gi + ':sort:' + v.pool[0], 1, S.L.title); v.fb = ''; v.pool.shift(); } else { v.fb = '<span class="bad">ليست هذه المحطة — ' + esc(it.why) + '</span>'; }
    return draw();
  }
  if (a.startsWith('g-tr:')) { const ans = decodeURIComponent(a.slice(5)); const part = g.items[v.i][v.step]; v.answered = ans; if (ans === part.answer) { v.score++; achAward('flesson', S.L.id + ':' + S.gi + ':tr:' + v.i + ':' + v.step, 1, S.L.title); } return draw(); }
  if (a === 'g-trnext') { if (v.step === 'present') { v.step = 'amr'; v.answered = null; } else { v.i++; v.step = 'present'; v.answered = null; } return draw(); }
  if (a === 'studio') { openStudio(); return; }
  if (a.startsWith('flip:')) { const i = +a.slice(5); S.flip[i] = !S.flip[i]; return draw(); }
}

let bound = false;
function bindOnce() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => { if (!S) return; const el = e.target.closest('[data-lf]'); if (!el) return; act(el.dataset.lf); });
  addEventListener('keydown', (e) => {
    if (!S || S.stage !== 'cinema') return;
    if (e.key === 'ArrowRight') { if (S.sc > 0) { S.sc--; draw(); } }
    else if (e.key === 'ArrowLeft') { if (S.sc < S.L.scenes.length - 1) { S.sc++; draw(); } }
    else if (e.key === ' ') { const ex = S.L.scenes[S.sc].ex; if (ex) { e.preventDefault(); speak(ex); } }
  });
}
