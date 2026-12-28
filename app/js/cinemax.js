// ================================================================
// النظام السينمائي الجديد: بوابة الدرس (Hub) + المشغّل بالأنماط الأربعة
// مسار: /cinemax (معرض القصص) · /cinemax/:id (بوابة الدرس ثم المشغّل)
// وحدةٌ مستقلة تُضاف دون حذفِ العرض القديم (التزامًا بقواعد المشروع).
// RTL · داكن مريح للعين · تنقّل بالكيبورد واللمس · متجاوب.
// ================================================================
import { esc, toAr } from './ui.js';
import { CINEMA_MODES, STORIES, storyById, modeForCategory } from './cinema-data.js';
import { CINE_LESSONS, lessonById } from './cinema-lessons.js';
import { award as achAward, summary as achSummary, tier as achTier } from './achievements.js';

const app = document.getElementById('app');
const LS = 'cinemax_v1';

let CX = null;

// ---------- حفظ التفضيلات والتقدّم ----------
function load() { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } }
function save(p) { try { localStorage.setItem(LS, JSON.stringify(p)); } catch { /* تجاهل */ } }
function getProgress(id) { const p = load(); return (p.progress && p.progress[id]) || { done: [] }; }
function markChapter(id, idx) {
  const p = load(); p.progress = p.progress || {}; const g = p.progress[id] || { done: [] };
  const isNew = !g.done.includes(idx);
  if (isNew) g.done.push(idx); p.progress[id] = g; save(p);
  if (isNew) { const st = findStory(id); achAward('cinemax', id + '#' + idx, 1, st ? st.title : ''); }
}
function prefMode() { return load().mode || null; }
function setPrefMode(m) { const p = load(); p.mode = m; save(p); }

// وضع القراءة المريح (نصٌّ أكبر وتباعدٌ أوسع وهدوءٌ بصري)
function comfortOn() { return !!load().comfort; }
function toggleComfort() { const p = load(); p.comfort = !p.comfort; save(p); applyComfort(); }
function applyComfort() { document.documentElement.classList.toggle('cx-comfort', comfortOn()); }

// ---------- القصص المخصّصة (استوديو المعلّم) ----------
function getCustom() { const c = load().custom; return Array.isArray(c) ? c : []; }
function setCustom(list) { const p = load(); p.custom = list; save(p); }
function allStories() { const cust = getCustom(); return [...STORIES, ...cust]; }
function findStory(id) { return getCustom().find((s) => s.id === id) || storyById(id) || lessonById(id); }
function isCustom(id) { return getCustom().some((s) => s.id === id); }

// ---------- السمة والخطوط (استوديو المعلّم) ----------
const THEME_DEFAULTS = { bg: '#0A0E17', accent: '#D4AF37', cyan: '#00D2FF', dim: 0, font: 'Cairo', size: 100, line: 2.1, tashkeel: true };
const FONTS = ['Cairo', 'Tajawal', 'Amiri', 'Noto Naskh Arabic'];
function getTheme() { return { ...THEME_DEFAULTS, ...(load().theme || {}) }; }
function setTheme(t) { const p = load(); p.theme = t; save(p); }
function resetTheme() { const p = load(); delete p.theme; save(p); }
function applyTheme() {
  const t = getTheme();
  if (t.font && t.font !== 'Cairo' && !document.getElementById('cx-font-' + t.font.replace(/\s/g, ''))) {
    const l = document.createElement('link'); l.id = 'cx-font-' + t.font.replace(/\s/g, ''); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(t.font) + ':wght@400;700;800&display=swap';
    document.head.appendChild(l);
  }
  let st = document.getElementById('cx-theme'); if (!st) { st = document.createElement('style'); st.id = 'cx-theme'; document.head.appendChild(st); }
  // لم يخصّص المعلّم ألوانًا من الاستوديو: نتبع ثيم المنصة
  const own = !!load().theme;
  st.textContent = `.cx-screen,.cx-player{${own ? `background:${t.bg} !important;` : ''}font-family:"${t.font}","Cairo","Tahoma",sans-serif !important;${own ? `--gold:${t.accent};--cyan:${t.cyan};--acc:${t.accent}` : ''}}
    .cx-scenetext{font-size:calc(${t.size}% * 1.2) !important;line-height:${t.line} !important}
    .cx-stage::before{content:'';position:absolute;inset:0;background:#000;opacity:${(+t.dim) / 100};pointer-events:none;z-index:0}
    .cx-stage{position:relative}.cx-16x9,.cx-split,.cx-lexicon{position:relative;z-index:1}`;
}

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
  applyTheme(); applyComfort();
  if (!id) { CX = null; return renderGallery(); }
  const story = findStory(id);
  if (!story) { CX = null; return renderGallery(); }
  CX = { story, view: 'hub', chapter: 0, mode: prefMode() || modeForCategory(story.category), showTashkeel: getTheme().tashkeel, quizShown: false };
  renderHub();
}

// ================================================================
// معرض القصص (Landing)
// ================================================================
function cardHTML(s) {
  const g = getProgress(s.id); const pct = Math.round((g.done.length / s.chapters.length) * 100);
  const m = CINEMA_MODES[modeForCategory(s.category)];
  return `<button class="cx-gcard" data-cx="open:${s.id}">
    <div class="cx-gcover">${coverInner(s)}<span class="cx-gpct">${toAr(pct)}٪</span>${isCustom(s.id) ? '<span class="cx-gtag">خاص</span>' : ''}<span class="cx-gmode">${m.icon}</span></div>
    <div class="cx-gbody"><b>${esc(s.title)}</b><small>${toAr(s.chapters.length)} فصول · ${toAr(estMin(s))} دقيقة</small></div>
  </button>`;
}
function groupHTML(title, icon, items) {
  if (!items.length) return '';
  return `<h3 class="cx-group">${icon} ${esc(title)} <span>(${toAr(items.length)})</span></h3>
    <div class="cx-gallery">${items.map(cardHTML).join('')}</div>`;
}
function renderGallery() {
  const stories = allStories();
  const gram = CINE_LESSONS.filter((l) => modeForCategory(l.category) === 'grammar');
  const poet = CINE_LESSONS.filter((l) => modeForCategory(l.category) === 'poetry');
  const lex = CINE_LESSONS.filter((l) => modeForCategory(l.category) === 'lexicon');
  app.innerHTML = `<div class="cx-screen">
    <div class="cx-top">
      <a class="cx-back" href="/#learn" data-link>⟵ الرئيسية</a>
      <div class="cx-crumb">🎬 المكتبة السينمائية</div>
      <input class="cx-search" id="cx-search" type="search" placeholder="ابحث…" aria-label="بحث">
      <a class="cx-studio-btn" href="/#achievements" data-link style="background:rgba(0,210,255,.14);border-color:rgba(0,210,255,.4);color:#bfe9ff">🎒 ⭐ ${toAr(achSummary().total)}</a>
      <button class="cx-studio-btn" data-cx="studio">⚙️ استوديو المعلّم</button>
    </div>
    <div id="cx-gallery">
      ${groupHTML('القصص التفاعلية', '🎬', stories)}
      ${groupHTML('النحو والصرف', '📝', gram)}
      ${groupHTML('الأدب والبلاغة', '🎭', poet)}
      ${groupHTML('المفردات والمعاجم', '💎', lex)}
    </div>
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
const MODE_GROUP = { grammar: 'مسار النحو والصرف', poetry: 'مسار الأدب والبلاغة', lexicon: 'مسار المفردات والمعاجم', story: 'مسار القصص التفاعلية' };

function renderHub() {
  const s = CX.story; const g = getProgress(s.id);
  const pct = Math.round((g.done.length / s.chapters.length) * 100);
  const mode = CINEMA_MODES[CX.mode];
  const t = achTier(achSummary().total);
  const medals = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];

  // خطُّ الفصولِ ببطاقاتٍ وأوسمةٍ وحالات
  const timeline = s.chapters.map((c, i) => {
    const st = g.done.includes(i) ? 'done' : (i === g.done.length ? 'cur' : 'lock');
    const pill = st === 'done' ? '<span class="cx-pill done">تمّت المشاهدة ✓</span>' : st === 'cur' ? '<span class="cx-pill cur">الحالي ▶</span>' : '<span class="cx-pill lock">جاهزٌ للدراسة 🔒</span>';
    return `<button class="cx-ch ${st}" data-cx="enter:${i}">
      <span class="cx-ch-medal">${medals[i] || (i + 1)}</span>
      <span class="cx-ch-body"><b>الجزء ${toAr(i + 1)}: ${esc(c.title)}</b>${pill}</span>
      <span class="cx-ch-time">⏱ ${toAr(2)} د</span>
    </button>`;
  }).join('');

  const vocab = s.vocabulary.map((v) => `<button class="cx-vchip" data-cx="say:${encodeURIComponent(v.word)}" title="${esc(v.mean)}">🔊 ${esc(v.word)}</button>`).join('');
  const entryIdx = g.done.length < s.chapters.length ? g.done.length : 0;
  const ringStyle = `background:conic-gradient(var(--cyan) ${pct * 3.6}deg, rgba(255,255,255,.08) 0)`;

  app.innerHTML = `<div class="cx-screen">
    <div class="cx-top">
      <a class="cx-back" href="/#cinemax" data-link>⟵ المكتبة</a>
      <div class="cx-crumb">الرئيسية › ${esc(MODE_GROUP[mode.key] || 'المكتبة')} › ${esc(s.title)}</div>
      <a class="cx-acc" href="/#achievements" data-link>🎒 ⭐ ${toAr(achSummary().total)}</a>
    </div>

    <div class="cx-hub3">
      <!-- العمود الأيسر: المعلّم والملحقات -->
      <aside class="cx-col">
        <div class="cx-panel cx-teacher">
          <div class="cx-tavatar">${mode.icon}</div>
          <b>أ. السيد عبد الخالق أحمد بطخ</b>
          <small>معلّم اللغة العربية والتأسيس</small>
          <div class="cx-tstats"><span>⭐ ٤٫٩</span><span>👥 ١٢٫٥ ألف</span></div>
        </div>
        <div class="cx-panel"><h4>📎 ملحقات الدرس</h4>
          <button class="cx-att" data-cx="pdf">⬇️ تنزيل نصّ الدرس</button>
          <button class="cx-att" data-cx="soon">📝 ورقة عمل تفاعلية</button>
          <button class="cx-att" data-cx="soon">🗺️ خريطة المفاهيم</button>
        </div>
      </aside>

      <!-- الوسط: المعاينة والإجراءات والفصول -->
      <main class="cx-center">
        <div class="cx-bigcover">
          ${coverInner(s)}
          <button class="cx-play" data-cx="enter:${entryIdx}" aria-label="تشغيل">▶</button>
          <span class="cx-ready">${mode.icon} الوضع السينمائي متوفّر · ⏱ ${toAr(estMin(s))} دقيقة</span>
        </div>
        <h1 class="cx-htitle">${esc(s.title)}</h1>
        <p class="cx-modeline">${esc(MODE_GROUP[mode.key])} — النمط: <b>${mode.icon} ${esc(mode.name)}</b></p>

        <div class="cx-actions">
          <button class="cx-btn primary" data-cx="enter:${entryIdx}">🎬 دخول الدرس بالوضع السينمائي</button>
          <button class="cx-btn" data-cx="normal">🖥️ العرض العادي</button>
          <button class="cx-btn" data-cx="pdf">⬇️ تنزيل المواد</button>
        </div>

        <div class="cx-stats">
          <div class="cx-stat"><span class="cx-ring" style="${ringStyle}"><b>${toAr(pct)}٪</b></span><small>نسبة الإنجاز</small></div>
          <div class="cx-stat"><b class="cx-statn">${toAr(s.chapters.length)}</b><small>📚 فصول الدرس</small></div>
          <div class="cx-stat"><b class="cx-statn">${toAr(estMin(s))}</b><small>⏱ دقيقة</small></div>
          <div class="cx-stat"><b class="cx-statn">🏅</b><small>وسامٌ عند الإتمام</small></div>
        </div>

        <div class="cx-modepick">
          <span>جرّب نمطًا:</span>
          ${Object.values(CINEMA_MODES).map((m) => `<button class="cx-mp${m.key === CX.mode ? ' on' : ''}" data-cx="mode:${m.key}">${m.icon} ${esc(m.name.split(' ')[0])}</button>`).join('')}
        </div>

        <h3 class="cx-h3">🎞️ أجزاء الدرس</h3>
        <div class="cx-chapters">${timeline}</div>
      </main>

      <!-- العمود الأيمن: المكافآت والسؤال والمفردات -->
      <aside class="cx-col">
        <div class="cx-panel cx-reward">
          <h4>🏆 المكافآت والوسام</h4>
          <div class="cx-medalbox"><span class="cx-rmedal">${t.cur.icon}</span>
            <div><b>${esc(t.cur.name)}</b><small>مرتبتُك الحالية في الحقيبة</small></div></div>
          <a class="cx-bag" href="/#achievements" data-link>🎒 حقيبتي: ⭐ ${toAr(achSummary().total)} نجمة</a>
        </div>
        <div class="cx-panel"><h4>❓ اختبر معلوماتك</h4><p class="cx-qprev">${esc(s.question)}</p>
          <small class="cx-hintlabel">ستجيب عنه في نهاية الدرس.</small></div>
        <div class="cx-panel"><h4>📚 المفردات المكتسبة</h4><div class="cx-vwrap">${vocab}</div></div>
        <div class="cx-panel"><h4>💬 مناقشات الدرس</h4>
          <div class="cx-qa" id="cx-qa">${qaListHTML(s.id)}</div>
          <div class="cx-qaform">
            <input type="text" id="cx-qa-in" placeholder="اكتب سؤالك أو ملاحظتك…" maxlength="200">
            <button class="cx-btn primary" data-cx="qa-add">إرسال</button>
          </div>
        </div>
      </aside>
    </div>
  </div>`;
}

// مناقشات الدرس (محلية في المتصفّح)
function qaKey(id) { return 'cinemax_qa_' + id; }
function getQA(id) { try { return JSON.parse(localStorage.getItem(qaKey(id)) || '[]'); } catch { return []; } }
function qaListHTML(id) {
  const list = getQA(id);
  if (!list.length) return '<p class="cx-qa-empty">كن أول من يشارك سؤالًا حول الدرس ✍️</p>';
  return list.slice().reverse().map((q) => `<div class="cx-qa-item"><span class="cx-qa-who">👦 ${esc(q.who || 'طالب')}</span><p>${esc(q.text)}</p></div>`).join('');
}
function addQA() {
  const inp = document.getElementById('cx-qa-in'); if (!inp) return;
  const text = inp.value.trim(); if (!text) return;
  const list = getQA(CX.story.id); list.push({ who: 'طالب', text, ts: Date.now() });
  try { localStorage.setItem(qaKey(CX.story.id), JSON.stringify(list.slice(-50))); } catch { /* تجاهل */ }
  const box = document.getElementById('cx-qa'); if (box) box.innerHTML = qaListHTML(CX.story.id);
  inp.value = '';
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
        <button class="cx-ic${comfortOn() ? ' on' : ''}" data-cx="comfort" title="وضع القراءة المريح">📖</button>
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

  const boardText = c.board ? esc(c.board).replace(/\n/g, '<br>') : '';
  if (mode.key === 'grammar') {
    return `<div class="cx-split grammar">
      <section class="cx-main-pane"><span class="cx-chidx">${esc(c.title)}</span><p class="cx-scenetext">${esc(scene)} <button class="cx-ic sm" data-cx="say-scene" title="استمع">🔊</button></p></section>
      <aside class="cx-board"><h4>🧩 لوحُ الإعراب المتزامن</h4><div class="cx-boardbox cx-mono">${boardText || 'يُربَطُ لوحُ الإعرابِ بمحتوى الدرس.'}</div>
        <h4>📝 مفكّرة سريعة</h4><textarea class="cx-note" placeholder="دوّن ملاحظةً سريعة…"></textarea></aside>
    </div>`;
  }
  if (mode.key === 'poetry') {
    return `<div class="cx-split poetry">
      <section class="cx-visual"><span class="cx-chidx">${esc(c.title)}</span><p class="cx-scenetext">${esc(scene)} <button class="cx-ic sm" data-cx="say-scene" title="استمع">🔊</button></p></section>
      <aside class="cx-board"><h4>🎭 التحليلُ البلاغيُّ والتقطيع</h4><div class="cx-boardbox cx-mono">${boardText || 'مساحةُ التحليلِ البلاغيّ.'}</div></aside>
    </div>`;
  }
  // lexicon
  return `<div class="cx-lexicon">
    <section class="cx-dim"><span class="cx-chidx">${esc(c.title)}</span><p class="cx-scenetext">${esc(scene)}</p></section>
    <aside class="cx-glass"><h4>💎 درجُ المفردات</h4><ul class="cx-lexlist">${vocab}</ul></aside>
  </div>`;
}

// ================================================================
// استوديو المعلّم (CMS) — المظهر والخطوط + إدارة القصص
// ================================================================
let STU = { tab: 'look', editId: null };

export function openStudio() { STU = { tab: 'look', editId: null }; applyTheme(); renderStudio(); }
function closeStudio() { const o = document.getElementById('cx-studio'); if (o) o.remove(); }

function renderStudio() {
  let o = document.getElementById('cx-studio');
  if (!o) { o = document.createElement('div'); o.id = 'cx-studio'; o.className = 'cx-studio-overlay'; document.body.appendChild(o); }
  o.innerHTML = `<div class="cx-studio-box">
    <div class="cx-studio-head">
      <b>⚙️ استوديو المعلّم</b>
      <div class="cx-studio-tabs">
        <button class="cx-stab${STU.tab === 'look' ? ' on' : ''}" data-cx="st:tab:look">🎨 المظهر والخطوط</button>
        <button class="cx-stab${STU.tab === 'content' ? ' on' : ''}" data-cx="st:tab:content">📚 الدروس والقصص</button>
      </div>
      <button class="cx-ic" data-cx="st:close" title="إغلاق">✕</button>
    </div>
    <div class="cx-studio-body">${STU.tab === 'look' ? studioLook() : (STU.editId !== null ? studioForm() : studioList())}</div>
  </div>`;
}

function studioLook() {
  const t = getTheme();
  const fonts = FONTS.map((f) => `<option value="${f}"${t.font === f ? ' selected' : ''}>${f}</option>`).join('');
  return `<div class="cx-form">
    <label>الخطّ العربي<select data-st-k="font">${fonts}</select></label>
    <label>حجم النصّ: <span id="st-size">${toAr(t.size)}٪</span>
      <input type="range" min="70" max="160" step="5" value="${t.size}" data-st-k="size"></label>
    <label>تباعد الأسطر: <span id="st-line">${t.line}</span>
      <input type="range" min="1.4" max="3" step="0.1" value="${t.line}" data-st-k="line"></label>
    <label>شدّة الإعتام المحيطي: <span id="st-dim">${toAr(t.dim)}٪</span>
      <input type="range" min="0" max="70" step="5" value="${t.dim}" data-st-k="dim"></label>
    <div class="cx-colors">
      <label>لون الخلفية<input type="color" value="${t.bg}" data-st-k="bg"></label>
      <label>لون التمييز<input type="color" value="${t.accent}" data-st-k="accent"></label>
      <label>اللون السماوي<input type="color" value="${t.cyan}" data-st-k="cyan"></label>
    </div>
    <label class="cx-check"><input type="checkbox" data-st-k="tashkeel"${t.tashkeel ? ' checked' : ''}> إظهار التشكيل افتراضيًا</label>
    <div class="cx-form-actions">
      <button class="cx-btn primary" data-cx="st:save-look">💾 حفظ كافتراضي</button>
      <button class="cx-btn" data-cx="st:reset-look">↺ استعادة الافتراضي</button>
    </div>
    <p class="cx-hint">التغييرات تُطبَّق فورًا على المعاينة؛ «حفظ كافتراضي» يثبّتها لكل الجلسات.</p>
  </div>`;
}

function studioList() {
  const builtin = STORIES.map((s) => rowHTML(s, false)).join('');
  const custom = getCustom().map((s) => rowHTML(s, true)).join('') || '<p class="cx-hint">لا توجد قصص مخصّصة بعد.</p>';
  return `<div class="cx-list">
    <div class="cx-form-actions">
      <button class="cx-btn primary" data-cx="st:new">➕ قصة جديدة</button>
      <button class="cx-btn" data-cx="st:export">⬇️ تصدير JSON</button>
      <label class="cx-btn" style="cursor:pointer">⬆️ استيراد JSON<input type="file" id="cx-import" accept="application/json,.json" hidden></label>
    </div>
    <h4 class="cx-h3">قصصي المخصّصة</h4>${custom}
    <h4 class="cx-h3">القصص المدمجة (${toAr(STORIES.length)})</h4>
    <div class="cx-muted">${builtin}</div>
  </div>`;
}
function rowHTML(s, editable) {
  return `<div class="cx-lrow"><b>${esc(s.title)}</b><small>${toAr(s.chapters.length)} فصول · ${toAr(s.vocabulary.length)} مفردات</small>
    ${editable ? `<span class="cx-lrow-act"><button class="cx-ic sm" data-cx="st:edit:${s.id}" title="تعديل">✎</button><button class="cx-ic sm" data-cx="st:del:${s.id}" title="حذف">🗑</button></span>`
      : '<span class="cx-btag">مدمجة</span>'}</div>`;
}

function studioForm() {
  const ed = STU.editId === 'new' ? null : getCustom().find((s) => s.id === STU.editId);
  const chText = ed ? ed.chapters.map((c) => `${c.title} | ${c.scene}`).join('\n') : '';
  const voText = ed ? ed.vocabulary.map((v) => `${v.word} | ${v.mean}`).join('\n') : '';
  return `<div class="cx-form">
    <label>عنوان القصة<input type="text" id="sf-title" value="${ed ? esc(ed.title) : ''}" placeholder="مثال: رحلةٌ في الصحراء"></label>
    <label>مسار الصورة (اختياري)<input type="text" id="sf-cover" value="${ed ? esc(ed.coverImage || '') : ''}" placeholder="assets/stories/mystory.jpg"></label>
    <label>الفصول — سطرٌ لكل فصل بالصيغة: <code>العنوان | المشهد المشكّل</code>
      <textarea id="sf-chapters" rows="5" placeholder="بوابةُ المدينة | عندَ البوابةِ وقفَ الحارسُ...">${esc(chText)}</textarea></label>
    <label>المفردات — سطرٌ لكل كلمة بالصيغة: <code>الكلمة | المعنى</code>
      <textarea id="sf-vocab" rows="4" placeholder="الحارس | مَن يحرسُ المكانَ ويحميه">${esc(voText)}</textarea></label>
    <label>سؤال الفهم<input type="text" id="sf-question" value="${ed ? esc(ed.question) : ''}" placeholder="ما الدرسُ المستفادُ من القصة؟"></label>
    <div class="cx-form-actions">
      <button class="cx-btn primary" data-cx="st:save-story">💾 حفظ القصة</button>
      <button class="cx-btn" data-cx="st:cancel">إلغاء</button>
    </div>
    <p class="cx-hint">تُحفظ القصص المخصّصة محليًا في المتصفّح، ويمكن تصديرها كملف JSON لمشاركتها أو نسخها احتياطيًا.</p>
  </div>`;
}

function studioAct(a) {
  if (a === 'close') return closeStudio();
  if (a.startsWith('tab:')) { STU.tab = a.slice(4); STU.editId = null; return renderStudio(); }
  // المظهر
  if (a === 'save-look') { collectLook(); return (applyTheme(), flash('تم حفظ المظهر ✓')); }
  if (a === 'reset-look') { resetTheme(); applyTheme(); return renderStudio(); }
  // القصص
  if (a === 'new') { STU.editId = 'new'; return renderStudio(); }
  if (a.startsWith('edit:')) { STU.editId = a.slice(5); return renderStudio(); }
  if (a.startsWith('del:')) { const id = a.slice(4); if (confirm('حذفُ هذه القصة نهائيًا؟')) { setCustom(getCustom().filter((s) => s.id !== id)); renderStudio(); if (document.querySelector('.cx-gallery')) renderGallery(); } return; }
  if (a === 'cancel') { STU.editId = null; return renderStudio(); }
  if (a === 'save-story') return saveStory();
  if (a === 'export') return exportJSON();
}

function collectLook() {
  const box = document.getElementById('cx-studio'); if (!box) return;
  const t = getTheme();
  box.querySelectorAll('[data-st-k]').forEach((el) => {
    const k = el.dataset.stK;
    t[k] = el.type === 'checkbox' ? el.checked : (['size', 'dim'].includes(k) ? +el.value : (k === 'line' ? +el.value : el.value));
  });
  setTheme(t);
}
function liveLook() { collectLook(); applyTheme(); const t = getTheme();
  const q = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  q('st-size', toAr(t.size) + '٪'); q('st-line', t.line); q('st-dim', toAr(t.dim) + '٪'); }

function parseLines(txt, keys) {
  return String(txt || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const parts = l.split('|').map((x) => x.trim());
    return { [keys[0]]: parts[0] || '', [keys[1]]: parts[1] || '' };
  }).filter((o) => o[keys[0]]);
}
function saveStory() {
  const g = (id) => (document.getElementById(id) || {}).value || '';
  const title = g('sf-title').trim();
  const chapters = parseLines(g('sf-chapters'), ['title', 'scene']);
  const vocabulary = parseLines(g('sf-vocab'), ['word', 'mean']);
  const question = g('sf-question').trim();
  if (!title || !chapters.length) { return flash('العنوان والفصول مطلوبة', true); }
  const list = getCustom();
  let id = STU.editId;
  if (id === 'new' || !id) { id = 'c' + Date.now().toString(36); list.push({ id, title, category: 'story', coverImage: g('sf-cover').trim(), chapters, vocabulary, question }); }
  else { const i = list.findIndex((s) => s.id === id); if (i >= 0) list[i] = { ...list[i], title, coverImage: g('sf-cover').trim(), chapters, vocabulary, question }; }
  setCustom(list); STU.editId = null; renderStudio();
  if (document.querySelector('.cx-gallery')) renderGallery();
  flash('تم حفظ القصة ✓');
}
function exportJSON() {
  try {
    const data = JSON.stringify({ custom: getCustom(), theme: getTheme() }, null, 2);
    const a = document.createElement('a'); a.download = 'cinemax-export.json';
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); flash('تم التصدير ✓');
  } catch { flash('تعذّر التصدير', true); }
}
function importJSON(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (Array.isArray(d.custom)) setCustom([...getCustom(), ...d.custom.filter((s) => s && s.id && s.chapters)]);
      if (d.theme) setTheme({ ...getTheme(), ...d.theme });
      applyTheme(); renderStudio(); if (document.querySelector('.cx-gallery')) renderGallery();
      flash('تم الاستيراد ✓');
    } catch { flash('ملفٌ غير صالح', true); }
  };
  r.readAsText(file);
}
function flash(msg, bad) {
  let t = document.getElementById('cx-flash');
  if (!t) { t = document.createElement('div'); t.id = 'cx-flash'; t.className = 'cx-flash'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('show');
  clearTimeout(flash._t); flash._t = setTimeout(() => t.classList.remove('show'), 1800);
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
  if (a === 'studio') return openStudio();
  if (a.startsWith('st:')) return studioAct(a.slice(3));
  if (!CX) return;
  if (a.startsWith('mode:')) { CX.mode = a.slice(5); setPrefMode(CX.mode); return renderHub(); }
  if (a.startsWith('say:')) { return speak(decodeURIComponent(a.slice(4))); }
  if (a.startsWith('word:')) { return showMeaning(decodeURIComponent(a.slice(5))); }
  if (a === 'say-scene') { return speak(s.chapters[CX.chapter].scene); }

  if (a === 'soon') return flash('هذا الملحق قريبًا بإذن الله ✨');
  if (a === 'qa-add') return addQA();
  if (a === 'comfort') { toggleComfort(); return CX.view === 'player' ? renderPlayer() : renderHub(); }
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
    // النقر خارج صندوق الاستوديو (على الخلفية) يُغلقه
    if (e.target.id === 'cx-studio') { closeStudio(); return; }
    if (!document.querySelector('.cx-screen,.cx-player,#cx-studio')) return;
    const el = e.target.closest('[data-cx]'); if (!el) return;
    e.preventDefault(); act(el.dataset.cx);
  });
  document.addEventListener('input', (e) => {
    if (e.target.closest('[data-st-k]')) { liveLook(); return; }
    const sr = e.target.closest('#cx-search'); if (!sr) return;
    const q = sr.value.trim();
    document.querySelectorAll('#cx-gallery .cx-gcard').forEach((card) => {
      card.style.display = !q || card.textContent.includes(q) ? '' : 'none';
    });
  });
  document.addEventListener('change', (e) => {
    const imp = e.target.closest('#cx-import'); if (imp && imp.files && imp.files[0]) { importJSON(imp.files[0]); return; }
    if (e.target.closest('[data-st-k]')) liveLook();
  });
  document.addEventListener('keydown', (e) => {
    if (document.getElementById('cx-studio') && e.key === 'Escape') { closeStudio(); return; }
    if (e.target && e.target.id === 'cx-qa-in' && e.key === 'Enter') { addQA(); return; }
    if (!CX || CX.view !== 'player' || !document.querySelector('.cx-player')) return;
    if (e.key === 'Escape') { act('exit'); }
    else if (e.key === 'ArrowLeft') { act('next'); }   // RTL: يسار = التالي
    else if (e.key === 'ArrowRight') { act('prev'); }  // RTL: يمين = السابق
    else if (e.key === ' ') { e.preventDefault(); act('next'); }
  });
}
_bindCinemax();
