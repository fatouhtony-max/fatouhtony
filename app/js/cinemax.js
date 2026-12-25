// ================================================================
// النظام السينمائي الجديد: بوابة الدرس (Hub) + المشغّل بالأنماط الأربعة
// مسار: /cinemax (معرض القصص) · /cinemax/:id (بوابة الدرس ثم المشغّل)
// وحدةٌ مستقلة تُضاف دون حذفِ العرض القديم (التزامًا بقواعد المشروع).
// RTL · داكن مريح للعين · تنقّل بالكيبورد واللمس · متجاوب.
// ================================================================
import { esc, toAr } from './ui.js';
import { CINEMA_MODES, STORIES, storyById, modeForCategory } from './cinema-data.js';

const app = document.getElementById('app');
const LS = 'cinemax_v1';

let CX = null;

// ---------- حفظ التفضيلات والتقدّم ----------
function load() { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } }
function save(p) { try { localStorage.setItem(LS, JSON.stringify(p)); } catch { /* تجاهل */ } }
function getProgress(id) { const p = load(); return (p.progress && p.progress[id]) || { done: [] }; }
function markChapter(id, idx) { const p = load(); p.progress = p.progress || {}; const g = p.progress[id] || { done: [] }; if (!g.done.includes(idx)) g.done.push(idx); p.progress[id] = g; save(p); }
function prefMode() { return load().mode || null; }
function setPrefMode(m) { const p = load(); p.mode = m; save(p); }

// ---------- أدوات ----------
function speak(t) {
  try { const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'ar-SA'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ }
}
function estMin(story) { return Math.max(2, story.chapters.length * 2); } // تقديرُ المدّة
function badgeFor(pct) { return pct >= 100 ? '🏆 مكتمل' : pct >= 60 ? '🌟 متقدّم' : pct > 0 ? '✨ بدأت' : '— جديد'; }

// ================================================================
// نقطة الدخول
// ================================================================
export function cinemaxPage(id) {
  document.documentElement.classList.add('dashmode', 'immersive');
  if (!id) { CX = null; return renderGallery(); }
  const story = storyById(id);
  if (!story) { CX = null; return renderGallery(); }
  CX = { story, view: 'hub', chapter: 0, mode: prefMode() || modeForCategory(story.category), showTashkeel: true, quizShown: false };
  renderHub();
}

// ================================================================
// معرض القصص (Landing)
// ================================================================
function renderGallery() {
  const cards = STORIES.map((s) => {
    const g = getProgress(s.id); const pct = Math.round((g.done.length / s.chapters.length) * 100);
    return `<button class="cx-gcard" data-cx="open:${s.id}">
      <div class="cx-gcover">${coverInner(s)}<span class="cx-gpct">${toAr(pct)}٪</span></div>
      <div class="cx-gbody"><b>${esc(s.title)}</b><small>${toAr(s.chapters.length)} فصول · ${toAr(estMin(s))} دقيقة</small></div>
    </button>`;
  }).join('');
  app.innerHTML = `<div class="cx-screen">
    <div class="cx-top">
      <a class="cx-back" href="/#learn" data-link>⟵ الرئيسية</a>
      <div class="cx-crumb">🎬 المكتبة السينمائية · القصص التفاعلية</div>
      <input class="cx-search" id="cx-search" type="search" placeholder="ابحث عن قصة…" aria-label="بحث">
    </div>
    <div class="cx-gallery" id="cx-gallery">${cards}</div>
  </div>`;
}

function coverInner(s) {
  // لو الصورة غير موجودة تُعرض بديلةٌ أنيقة بالحرف الأول
  const first = (s.title || '؟').trim().charAt(0);
  return `<img class="cx-cimg" src="${esc(s.coverImage)}" alt="" loading="lazy"
    onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
    <span class="cx-cfallback" style="display:none">${esc(first)}</span>`;
}

// ================================================================
// بوابة الدرس (Entry Gate / Hub)
// ================================================================
function renderHub() {
  const s = CX.story; const g = getProgress(s.id);
  const pct = Math.round((g.done.length / s.chapters.length) * 100);
  const mode = CINEMA_MODES[CX.mode];

  const timeline = s.chapters.map((c, i) => {
    const st = g.done.includes(i) ? 'done' : (i === g.done.length ? 'cur' : (i <= g.done.length ? 'cur' : 'lock'));
    const icon = st === 'done' ? '✓' : st === 'cur' ? '▶' : '🔒';
    return `<button class="cx-tl ${st}" data-cx="enter:${i}"><span class="d">${icon}</span><b>${esc(c.title)}</b><small>${toAr(2)} دقيقة</small></button>`;
  }).join('');

  const vocab = s.vocabulary.map((v) => `<button class="cx-vchip" data-cx="say:${encodeURIComponent(v.word)}" title="${esc(v.mean)}">🔊 ${esc(v.word)}</button>`).join('');

  app.innerHTML = `<div class="cx-screen">
    <div class="cx-top">
      <a class="cx-back" href="/#cinemax" data-link>⟵ المكتبة</a>
      <div class="cx-crumb">القصص التفاعلية › ${esc(s.title)}</div>
      <span class="cx-acc" title="حساب الطالب">👦 الطالب</span>
    </div>

    <div class="cx-hub">
      <main class="cx-hero">
        <div class="cx-herocover">${coverInner(s)}<span class="cx-ready">${mode.icon} جاهزٌ للوضع السينمائي</span></div>
        <h1>${esc(s.title)}</h1>
        <p class="cx-meta">⏱️ ${toAr(estMin(s))} دقيقة · ${toAr(s.chapters.length)} فصول · ${badgeFor(pct)}</p>
        <p class="cx-modeline">النمط الافتراضي: <b>${mode.icon} ${esc(mode.name)}</b></p>
        <div class="cx-actions">
          <button class="cx-btn primary" data-cx="enter:${g.done.length < s.chapters.length ? g.done.length : 0}">🎬 دخول الوضع السينمائي</button>
          <button class="cx-btn" data-cx="normal">📄 العرض العادي</button>
          <button class="cx-btn" data-cx="listen">🔊 استماع صوتي</button>
          <button class="cx-btn" data-cx="pdf">⬇️ تنزيل النص</button>
        </div>
        <div class="cx-modepick">
          <span>جرّب نمطًا:</span>
          ${Object.values(CINEMA_MODES).map((m) => `<button class="cx-mp${m.key === CX.mode ? ' on' : ''}" data-cx="mode:${m.key}">${m.icon} ${esc(m.name.split(' ')[0])}</button>`).join('')}
        </div>
        <h3 class="cx-h3">فصول الدرس</h3>
        <div class="cx-timeline">${timeline}</div>
      </main>

      <aside class="cx-side">
        <div class="cx-panel"><h4>👨‍🏫 المعلّم</h4><p>أ. السيد عبد الخالق أحمد بطخ</p><small>منصّة الامتياز لتعليم اللغة العربية</small></div>
        <div class="cx-panel"><h4>📚 المفردات المكتسبة</h4><div class="cx-vwrap">${vocab}</div></div>
        <div class="cx-panel"><h4>🏅 الإنجاز</h4>
          <div class="cx-prog"><span style="width:${pct}%"></span></div>
          <small>${toAr(g.done.length)} من ${toAr(s.chapters.length)} فصول · ${toAr(pct)}٪</small>
        </div>
        <div class="cx-panel"><h4>❓ سؤال الفهم</h4><p class="cx-qprev">${esc(s.question)}</p></div>
      </aside>
    </div>
  </div>`;
}

// ================================================================
// المشغّل السينمائي
// ================================================================
function renderPlayer() {
  const s = CX.story; const mode = CINEMA_MODES[CX.mode];
  const body = CX.mode === 'story' ? storyStage() : genericStage(mode);
  app.innerHTML = `<div class="cx-player cx-mode-${CX.mode}" style="--acc:${mode.accent}">
    <div class="cx-pbar cx-top-bar">
      <button class="cx-ic" data-cx="exit" title="خروج (Esc)">✕</button>
      <div class="cx-ptitle">${mode.icon} ${esc(s.title)}</div>
      <div class="cx-pright">
        <button class="cx-ic" data-cx="tashkeel" title="إظهار/إخفاء التشكيل">ً* </button>
        <button class="cx-ic" data-cx="toggle-mode" title="عادي/سينمائي">🔁</button>
      </div>
    </div>
    <div class="cx-stage" id="cx-stage">${body}</div>
    <div class="cx-pbar cx-bot-bar">
      <button class="cx-ic" data-cx="prev" title="السابق (→)">⟶</button>
      <div class="cx-chips">${s.chapters.map((c, i) => `<button class="cx-dot${i === CX.chapter ? ' on' : ''}" data-cx="go:${i}" title="${esc(c.title)}"></button>`).join('')}</div>
      <button class="cx-ic" data-cx="next" title="التالي (←)">⟵</button>
    </div>
  </div>`;
}

// --- نمط السرد القصصي (كامل التفاعل) ---
function storyStage() {
  const s = CX.story;
  if (CX.quizShown) return quizStage();
  const c = s.chapters[CX.chapter];
  const scene = CX.showTashkeel ? c.scene : c.scene.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  const vocab = s.vocabulary.map((v) => `<button class="cx-word" data-cx="word:${encodeURIComponent(v.word)}">${esc(CX.showTashkeel ? v.word : v.word.replace(/[\u064B-\u0652\u0670]/g, ''))}</button>`).join('');
  const last = CX.chapter === s.chapters.length - 1;
  return `<div class="cx-16x9">
    <div class="cx-scene">
      <span class="cx-chidx">الفصل ${toAr(CX.chapter + 1)} / ${toAr(s.chapters.length)}</span>
      <h2 class="cx-chtitle">${esc(c.title)}</h2>
      <p class="cx-scenetext">${esc(scene)} <button class="cx-ic sm" data-cx="say-scene" title="استمع">🔊</button></p>
      <div class="cx-wordrow"><span class="cx-lbl">كلماتٌ للنقر:</span>${vocab}</div>
      <div class="cx-meaning" id="cx-meaning"></div>
      ${last ? `<button class="cx-btn primary cx-nextq" data-cx="quiz">إنهاء القصة وسؤال الفهم ❓</button>` : ''}
    </div>
  </div>`;
}

function quizStage() {
  const s = CX.story;
  return `<div class="cx-16x9"><div class="cx-scene cx-quiz">
    <span class="cx-chidx">سؤال الفهم</span>
    <h2 class="cx-chtitle">❓ ${esc(s.question)}</h2>
    <textarea class="cx-answer" id="cx-answer" rows="4" placeholder="اكتب إجابتك هنا بأسلوبك…"></textarea>
    <div class="cx-qactions">
      <button class="cx-btn primary" data-cx="finish">تمّ ✓ أنهيتُ القصة</button>
      <button class="cx-btn" data-cx="replay">↻ إعادة القصة</button>
    </div>
  </div></div>`;
}

// --- الأنماط الثلاثة الأخرى (تخطيطٌ بنيويّ يُغذّى بالبيانات/الـCMS لاحقًا) ---
function genericStage(mode) {
  const s = CX.story; const c = s.chapters[CX.chapter];
  const scene = CX.showTashkeel ? c.scene : c.scene.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  const vocab = s.vocabulary.map((v) => `<li><button class="cx-vchip" data-cx="say:${encodeURIComponent(v.word)}">🔊 ${esc(v.word)}</button><span>${esc(v.mean)}</span></li>`).join('');

  if (mode.key === 'grammar') {
    return `<div class="cx-split grammar">
      <section class="cx-main-pane"><span class="cx-chidx">${esc(c.title)}</span><p class="cx-scenetext">${esc(scene)}</p></section>
      <aside class="cx-board"><h4>🧩 لوحُ الإعراب المتزامن</h4><div class="cx-boardbox">يُملأ لوحُ الإعرابِ هنا متزامنًا مع الشرح (جاهزٌ للربط بمحتوى الدرس).</div>
        <h4>📝 مفكّرة سريعة</h4><textarea class="cx-note" placeholder="دوّن ملاحظةً سريعة…"></textarea></aside>
    </div>`;
  }
  if (mode.key === 'poetry') {
    return `<div class="cx-split poetry">
      <section class="cx-visual"><span class="cx-chidx">${esc(c.title)}</span><p class="cx-scenetext">${esc(scene)}</p></section>
      <aside class="cx-board"><h4>🎥 كاميرا المعلّم والسبورة</h4><div class="cx-boardbox">مساحةُ تقطيعِ الأبياتِ وشرحِ الصورِ البلاغية.</div></aside>
    </div>`;
  }
  // lexicon
  return `<div class="cx-lexicon">
    <section class="cx-dim"><span class="cx-chidx">${esc(c.title)}</span><p class="cx-scenetext">${esc(scene)}</p></section>
    <aside class="cx-glass"><h4>💎 درجُ المفردات</h4><ul class="cx-lexlist">${vocab}</ul></aside>
  </div>`;
}

// ================================================================
// الأحداث
// ================================================================
function showMeaning(word) {
  const v = CX.story.vocabulary.find((x) => x.word === word); if (!v) return;
  speak(v.word);
  const box = document.getElementById('cx-meaning');
  if (box) box.innerHTML = `<b>${esc(v.word)}</b> — ${esc(v.mean)}`;
}

function act(a) {
  const s = CX && CX.story;
  if (a.startsWith('open:')) { location.hash = '#cinemax/' + a.slice(5); return; }
  if (!CX) return;
  if (a.startsWith('mode:')) { CX.mode = a.slice(5); setPrefMode(CX.mode); return renderHub(); }
  if (a.startsWith('say:')) { return speak(decodeURIComponent(a.slice(4))); }
  if (a.startsWith('word:')) { return showMeaning(decodeURIComponent(a.slice(5))); }
  if (a === 'say-scene') { return speak(s.chapters[CX.chapter].scene); }

  if (a.startsWith('enter:')) { CX.view = 'player'; CX.chapter = Math.min(+a.slice(6) || 0, s.chapters.length - 1); CX.quizShown = false; return renderPlayer(); }
  if (a === 'normal') { CX.view = 'player'; CX.mode = 'story'; CX.chapter = 0; return renderPlayer(); }
  if (a === 'listen') { return speak(s.chapters.map((c) => c.scene).join(' ')); }
  if (a === 'pdf') { return downloadText(); }

  if (a === 'exit') { CX.view = 'hub'; speechSynthesis && speechSynthesis.cancel(); return renderHub(); }
  if (a === 'tashkeel') { CX.showTashkeel = !CX.showTashkeel; return renderPlayer(); }
  if (a === 'toggle-mode') { CX.mode = CX.mode === 'story' ? modeForCategory(s.category) : 'story'; if (CX.mode === s.category) CX.mode = 'story'; setPrefMode(CX.mode); return renderPlayer(); }
  if (a === 'prev') { if (CX.quizShown) { CX.quizShown = false; return renderPlayer(); } CX.chapter = Math.max(0, CX.chapter - 1); return renderPlayer(); }
  if (a === 'next') { return nextChapter(); }
  if (a.startsWith('go:')) { CX.quizShown = false; CX.chapter = +a.slice(3); return renderPlayer(); }
  if (a === 'quiz') { markChapter(s.id, CX.chapter); CX.quizShown = true; return renderPlayer(); }
  if (a === 'replay') { CX.quizShown = false; CX.chapter = 0; return renderPlayer(); }
  if (a === 'finish') { markChapter(s.id, CX.chapter); CX.view = 'hub'; return renderHub(); }
}

function nextChapter() {
  const s = CX.story;
  markChapter(s.id, CX.chapter);
  if (CX.chapter < s.chapters.length - 1) { CX.chapter++; renderPlayer(); }
  else if (!CX.quizShown) { CX.quizShown = true; renderPlayer(); }
}

function downloadText() {
  const s = CX.story;
  const txt = `${s.title}\n\n` + s.chapters.map((c, i) => `${i + 1}) ${c.title}\n${c.scene}`).join('\n\n')
    + `\n\nالمفردات:\n` + s.vocabulary.map((v) => `- ${v.word}: ${v.mean}`).join('\n')
    + `\n\nسؤال الفهم: ${s.question}\n`;
  try {
    const a = document.createElement('a'); a.download = `${s.title}.txt`;
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } catch { /* تجاهل */ }
}

// ربط الأحداث مرةً واحدة
let bound = false;
export function _bindCinemax() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!document.querySelector('.cx-screen,.cx-player')) return;
    const el = e.target.closest('[data-cx]'); if (!el) return;
    e.preventDefault(); act(el.dataset.cx);
  });
  document.addEventListener('input', (e) => {
    const sr = e.target.closest('#cx-search'); if (!sr) return;
    const q = sr.value.trim();
    document.querySelectorAll('#cx-gallery .cx-gcard').forEach((card) => {
      card.style.display = !q || card.textContent.includes(q) ? '' : 'none';
    });
  });
  document.addEventListener('keydown', (e) => {
    if (!CX || CX.view !== 'player' || !document.querySelector('.cx-player')) return;
    if (e.key === 'Escape') { act('exit'); }
    else if (e.key === 'ArrowLeft') { act('next'); }   // RTL: يسار = التالي
    else if (e.key === 'ArrowRight') { act('prev'); }  // RTL: يمين = السابق
    else if (e.key === ' ') { e.preventDefault(); act('next'); }
  });
}
_bindCinemax();
