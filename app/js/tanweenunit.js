// ================================================================
// وحدة «التنوين (بالفتح، بالضم، بالكسر)» — تجربة سينمائية متكاملة
// كل شيء داخل الوضع السينمائي: القصة، الأنواع، الأمثلة، القواعد،
// اللعبة، الاختبار، والختام. البيانات من tanween-data.js كما هي.
// قاعدة تلوين إلزامية بالأجزاء (segments):
//   target → أحمر (الحرف المنوّن) · extra → أزرق (ألف التنوين/العلامة)
//   rest → محايد فاتح — مع زر تبديل لإظهار/إخفاء التلوين.
// + وضع المعلّم: إضافة/تعديل/حذف كلمات وأسئلة، حفظ محلي،
//   منشئ segments، تصدير JSON، واستعادة الأصل.
// ================================================================
import { TANWEEN } from './tanween-data.js';
import { TANWEEN_WORDS, TANWEEN_CATS } from './tanween-words.js';
import { guideHTML } from './characters.js';
import { CC } from './cinema-controls.js';
import { award as achAward } from './achievements.js';

const TYPESEL = [['fath', 'تنوين الفتح'], ['damm', 'تنوين الضم'], ['kasr', 'تنوين الكسر']];

const CFG = TANWEEN.module.cinemaDefaults;
const TYPES = TANWEEN.types;
const SKEY = TANWEEN.module.teacherMode.storageKey;
const TYPE_LABEL = { fath: 'تنوين الفتح', damm: 'تنوين الضم', kasr: 'تنوين الكسر' };
const TID_BY_KEY = { fath: 'tanween-fath', damm: 'tanween-damm', kasr: 'tanween-kasr' };
const KEY_BY_TID = { 'tanween-fath': 'fath', 'tanween-damm': 'damm', 'tanween-kasr': 'kasr' };

const $ = (s, r = document) => r.querySelector(s);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function toArNum(n) { return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
function stripT(t) { return String(t).replace(/[\u064B-\u0652\u0670ـ]/g, ''); }
function speak(t) { try { const u = new SpeechSynthesisUtterance(stripT(t)); u.lang = CFG.speechLocale || 'ar-SA'; u.rate = 0.78; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------------- التخزين المحلي لوضع المعلّم ----------------
function loadStore() {
  try { const s = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (s && s.add && s.edit && s.del) return s; } catch { /* تجاهل */ }
  return { add: { ex: [], q: [] }, edit: {}, del: { ex: [], q: [] } };
}
function saveStore() { try { localStorage.setItem(SKEY, JSON.stringify(S.store)); } catch { /* تجاهل */ } }

// الأمثلة الفعّالة لنوع معيّن = الافتراضية (بعد الحذف والتعديل) + المضافة
function getExamples(typeId) {
  const t = TYPES.find((x) => x.id === typeId); if (!t) return [];
  const base = t.examples.filter((e) => !S.store.del.ex.includes(e.id))
    .map((e) => ({ ...e, typeId, ...(S.store.edit[e.id] || {}) }));
  const custom = S.store.add.ex.filter((e) => e.typeId === typeId)
    .map((e) => ({ ...e, ...(S.store.edit[e.id] || {}) }));
  return [...base, ...custom];
}
function allExamples() { return TYPES.flatMap((t) => getExamples(t.id)); }
function getQuiz() {
  const base = TANWEEN.quizBank.filter((q) => !S.store.del.q.includes(q.id))
    .map((q) => ({ ...q, ...(S.store.edit[q.id] || {}) }));
  const custom = S.store.add.q.map((q) => ({ ...q, ...(S.store.edit[q.id] || {}) }));
  return [...base, ...custom];
}

// ---------------- التلوين الإلزامي عبر segments ----------------
function colorWord(ex) {
  if (!S.color) return `<span class="tseg-off">${esc(ex.word)}</span>`;
  const segs = ex.segments && ex.segments.length ? ex.segments : [{ text: ex.word, role: 'rest' }];
  return segs.map((s) => `<span class="tseg-${s.role}">${esc(s.text)}</span>`).join('');
}
// تلوين التقطيع: المقطع الأخير يحمل صوت التنوين (ـنْ) = الحرف المنوّن أحمر + النون زرقاء
function colorSyl(syl, isLast) {
  if (!S.color) return `<span class="tseg-off">${esc(syl)}</span>`;
  if (!isLast) return `<span class="tseg-rest">${esc(syl)}</span>`;
  const i = syl.lastIndexOf('ن');
  if (i > 0) return `<span class="tseg-target">${esc(syl.slice(0, i))}</span><span class="tseg-extra">${esc(syl.slice(i))}</span>`;
  return `<span class="tseg-target">${esc(syl)}</span>`;
}

let S = null;
export function tanweenUnitPage() {
  S = { color: true, cine: null, th: null, teacher: false, store: loadStore(), tform: null, confirm: null, panel: false };
  document.documentElement.classList.add('dashmode', 'immersive');
  $('#app').innerHTML = `<div class="dashpage"><div class="dashin lu">
    <div class="lu-top">
      <a class="lu-x" href="/#learn" data-link title="رجوع">✕</a>
      <h1 class="lu-ttl">🔤 ${esc(TANWEEN.module.title)}</h1>
    </div>
    <div class="lu-card">
      ${guide('greet', 'happy', esc(TANWEEN.storyIntro.narrative))}
      <div class="tw-types">${TYPES.map((t) => `<div class="tw-typec"><span class="tw-typeg">${esc(t.glyph)}</span><b>${esc(t.name)}</b><span class="tw-types-h">${esc(t.soundHint)}</span></div>`).join('')}</div>
      <div class="lu-row">
        <button class="lu-btn" id="tw-play">🎬 الرحلة السينمائية (الدرس الكامل)</button>
        <button class="lu-btn2" id="tw-theater">🎞️ سينما الكلمات (أكثر من ٣٠٠ كلمة)</button>
        <button class="lu-btn2" id="tw-teach">👩‍🏫 وضع المعلّم</button>
      </div>
      <p class="khint">القصة والأنواع والأمثلة الملوّنة والألعاب والاختبار… كلها داخل الوضع السينمائي.</p>
    </div>
  </div></div>`;
  bindOnce();
}
const guide = (state, mood, text) => `<div class="lu-guide">${guideHTML({ who: 'ziko', state, mood, text })}</div>`;

// ===================== الوضع السينمائي =====================
const SCENES = [{ k: 'story', n: 'القصة' }, { k: 'types', n: 'الأنواع' }, { k: 'examples', n: 'الأمثلة' }, { k: 'rules', n: 'القواعد' }, { k: 'game', n: 'اللعبة' }, { k: 'quiz', n: 'الاختبار' }, { k: 'finale', n: 'الختام' }];
function openCine() {
  closeCine();
  const ov = document.createElement('div'); ov.id = 'luc'; document.body.appendChild(ov);
  S.cine = { scene: 0, ti: 0, light: CFG.defaultLighting === 'warm-gold' ? 'gold' : CFG.defaultLighting === 'twilight' ? 'twilight' : 'night',
    gi: 0, gscore: 0, gfb: '', gw: buildGame(), qi: 0, qscore: 0, qfb: '', ov };
  drawCine();
  if (!CC.get().manual) CC.startAuto(sceneNav, 6000);
}
function buildGame() { // هل تُزاد ألف التنوين؟ (من أمثلة تنوين الفتح)
  return shuffle(getExamples('tanween-fath')).slice(0, 6);
}
function drawCine() {
  const c = S.cine; if (!c) return; const sc = SCENES[c.scene];
  c.ov.className = `luc light-${c.light}`;
  c.ov.innerHTML = `
    <button class="luc-close" data-tc="close" title="إغلاق (Esc)">✕</button>
    ${CC.arrowsHTML()}${CC.panelHTML()}
    <div class="luc-dots">${SCENES.map((s, i) => `<span class="luc-dot${i === c.scene ? ' on' : ''}${i < c.scene ? ' done' : ''}"></span>`).join('')}</div>
    <div class="luc-scene">${scene(sc.k)}</div>
    <div class="luc-bar">
      <button class="luc-b" data-tc="sprev" ${c.scene === 0 ? 'disabled' : ''}>⟶ السابق</button>
      <button class="luc-b" data-tc="color">${S.color ? '🎨 إخفاء التلوين' : '🎨 إظهار التلوين'}</button>
      <span class="luc-scenen">🎬 ${sc.n} · ${toArNum(c.scene + 1)}/${toArNum(SCENES.length)}</span>
      ${CC.autoBtn()}
      <button class="luc-b" data-tc="light">💡 ${c.light === 'night' ? 'ليلي' : c.light === 'gold' ? 'ذهبي' : 'شفق'}</button>
      <button class="luc-b" data-tc="snext">${c.scene < SCENES.length - 1 ? 'التالي ⟵' : 'إغلاق ✕'}</button>
    </div>
    ${S.tform ? teachForm() : ''}`;
  CC.applyVars(c.ov);
}
const CCTX = () => ({ overlay: S.cine.ov, onNav: sceneNav, redraw: drawCine, interval: 6000 });
function scene(k) {
  const c = S.cine;
  if (k === 'story') return `<div class="luc-inner">${guide('greet', 'happy', esc(TANWEEN.storyIntro.narrative))}
    <h4 class="lu-h">🏅 القواعد الذهبية</h4><div class="tw-rules">${TANWEEN.goldenRules.map((r) => `<div class="tw-rule"><b>${esc(r.title)}</b><p>${esc(r.summary)}</p></div>`).join('')}</div>
    <p class="luc-hint">اضغط «التالي» لتتعرّف على أنواع التنوين الثلاثة 🎬</p></div>`;
  if (k === 'types') { const t = TYPES[c.ti]; const exs = getExamples(t.id);
    const isFath = t.id === 'tanween-fath';
    return `<div class="luc-inner luc-mid">
      <div class="tw-tag">${esc(t.name)}</div>
      <div class="tw-bigglyph">${esc(t.glyph)}</div>
      <div class="tw-sound"><button class="tw-say" data-say="${esc(exs[0] ? exs[0].word : t.name)}">${esc(t.soundHint)} 🔊</button></div>
      <div class="mad-rulebox">🔊 النون الخفية: التنوين نونٌ ساكنةٌ تُسمَع في آخر الاسم النكرة (${esc(t.soundHint)}) ولا تُكتب، بل تُوضع علامتها (${esc(t.glyph)}).</div>
      ${isFath ? `<div class="mad-rulebox alt">✍️ قاعدة ألف التنوين: في تنوين الفتح نزيد ألفًا بعد الحرف المنوّن (كِتابًا)، إلا في أربع حالات: التاء المربوطة (ةً)، والهمزة بعد ألف (ـاءً)، والهمزة على الألف (ـأً)، والألف المقصورة (ـىً).</div>` : `<div class="mad-compare-mini">لا تُزاد ألفٌ مع تنوين الضم ولا الكسر؛ تُوضع العلامة على آخر الحرف مباشرة.</div>`}
      <div class="mad-mini-ex">${exs.slice(0, 4).map((ex) => `<span class="mad-chip">${colorWord(ex)}</span>`).join('')}</div>
      <div class="luc-simbar"><button class="luc-b" data-tc="tprev">⟶</button><span class="luc-scenen">نوع ${toArNum(c.ti + 1)}/${toArNum(TYPES.length)}</span><button class="luc-b" data-tc="tnext">⟵</button></div></div>`; }
  if (k === 'examples') { const t = TYPES[c.ti]; const exs = getExamples(t.id);
    return `<div class="luc-inner">
      <div class="tw-legend"><span class="tseg-target">الحرف المنوّن</span> <span class="tseg-extra">ألف التنوين</span> <span class="tseg-rest">الباقي</span>
        ${S.teacher ? `<button class="tw-add" data-tc="addex:${esc(t.id)}">+ إضافة كلمة</button>` : ''}</div>
      <div class="tw-exlist">${exs.map((ex) => exCard(ex)).join('') || '<p class="luc-hint">لا أمثلة — أضِف كلمة من وضع المعلّم.</p>'}</div>
      <div class="luc-simbar"><button class="luc-b" data-tc="tprev">⟶ ${esc(TYPES[(c.ti + TYPES.length - 1) % TYPES.length].name)}</button><span class="luc-scenen">${esc(t.name)}</span><button class="luc-b" data-tc="tnext">${esc(TYPES[(c.ti + 1) % TYPES.length].name)} ⟵</button></div></div>`; }
  if (k === 'rules') return `<div class="luc-inner luc-mid">${guide('point', 'happy', 'تنبّه لهذه القواعد الأربع فهي مفتاح الكتابة الصحيحة:')}
    <div class="tw-rules">${TANWEEN.goldenRules.map((r) => `<div class="tw-rule"><b>${esc(r.title)}</b><p>${esc(r.summary)}</p></div>`).join('')}</div></div>`;
  if (k === 'game') { if (c.gi >= c.gw.length) return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', `أحسنت! ${toArNum(c.gscore)}/${toArNum(c.gw.length)} ⭐`)}<p class="luc-hint">اضغط «التالي» للاختبار 📝</p></div>`;
    const ex = c.gw[c.gi]; return `<div class="luc-inner luc-mid">${guide('point', 'happy', 'هل تُزاد ألفُ التنوينِ بعد هذه الكلمة؟')}
      <div class="tw-qword">${colorWord(ex)} <button class="tw-say sm" data-say="${esc(ex.word)}">🔊</button></div>
      <div class="luc-qopts row"><button class="luc-qopt" data-tc="gpick:1">نعم ✅ تُزاد ألف</button><button class="luc-qopt" data-tc="gpick:0">لا ❌ لا تُزاد</button></div>
      <div class="luc-qfb">${c.gfb}</div><p class="luc-hint">${toArNum(c.gi + 1)}/${toArNum(c.gw.length)} · ⭐ ${toArNum(c.gscore)}</p></div>`; }
  if (k === 'quiz') { const Q = getQuiz(); if (c.qi >= Q.length) return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', `تمّ الاختبار! ${toArNum(c.qscore)}/${toArNum(Q.length)} ⭐`)}<p class="luc-hint">اضغط «التالي» للختام 🏅</p></div>`;
    const q = Q[c.qi]; return `<div class="luc-inner luc-mid">${guide('point', 'happy', `ما نوعُ التنوينِ في «${esc(q.word)}»؟`)}
      <div class="tw-qword">${esc(q.word)} <button class="tw-say sm" data-say="${esc(q.word)}">🔊</button></div>
      <div class="luc-qopts">${['fath', 'damm', 'kasr'].map((k2) => `<button class="luc-qopt" data-tc="qans:${k2}">${esc(TYPE_LABEL[k2])}</button>`).join('')}</div>
      <div class="luc-qfb">${c.qfb}</div><p class="luc-hint">سؤال ${toArNum(c.qi + 1)}/${toArNum(Q.length)} · ⭐ ${toArNum(c.qscore)}</p></div>`; }
  const total = c.gw.length + getQuiz().length, score = c.gscore + c.qscore, pct = total ? Math.round((score / total) * 100) : 0;
  return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', 'أتممتَ رحلةَ التنوينِ كاملةً! 🎉')}
    <div class="luc-cert2"><div class="luc-cert-top">🏅 شهادة إتمام — التنوين</div><div class="luc-cert-score">${toArNum(score)} / ${toArNum(total)} — ${toArNum(pct)}٪</div><div class="lu-cert-stars">${'⭐'.repeat(Math.max(1, Math.round(pct / 20)))}</div><p class="luc-hint">${pct >= 60 ? 'رائع! تميّز نوعَ التنوينِ كالخبراء 🌟' : 'أعِد الرحلةَ لتتقنَ التنوينَ أكثر 💪'}</p></div>
    <div class="luc-simbar"><button class="luc-b" data-tc="restart">🔁 إعادة</button></div></div>`;
}
function exCard(ex) {
  const syl = ex.syllables || [];
  return `<div class="tw-exc">
    <div class="tw-exw">${colorWord(ex)} <button class="tw-say sm" data-say="${esc(ex.word)}">🔊</button>${ex.needsAlif ? '<span class="tw-badge add">+ألف</span>' : '<span class="tw-badge no">بلا ألف</span>'}</div>
    <div class="tw-syl">${syl.map((s, i) => `<span class="tw-sylc">${colorSyl(s, i === syl.length - 1)}</span>`).join('<i>·</i>')}</div>
    ${ex.ruleNote ? `<div class="tw-note">${esc(ex.ruleNote)}</div>` : ''}${ex.meaning ? `<div class="tw-note">${esc(ex.meaning)}</div>` : ''}
    ${S.teacher ? teachRow('ex', ex.id, ex.typeId) : ''}</div>`;
}

// ===================== أدوات المعلّم =====================
function teachRow(kind, id, typeId) {
  if (S.confirm === id) return `<div class="tw-ed confirm"><span>تأكيد الحذف؟</span><button class="tw-del" data-tc="delyes:${kind}:${esc(id)}:${esc(typeId || '')}">🗑 حذف</button><button class="tw-edb" data-tc="delno">إلغاء</button></div>`;
  return `<div class="tw-ed"><button class="tw-edb" data-tc="edit:${kind}:${esc(id)}">✏️ تعديل</button><button class="tw-del" data-tc="delask:${esc(id)}">🗑 حذف</button></div>`;
}
function partsFromSegments(segs) {
  const r = { before: '', target: '', extra: '' };
  (segs || []).forEach((s) => { if (s.role === 'target') r.target = s.text; else if (s.role === 'extra') r.extra = s.text; else r.before += s.text; });
  return r;
}
function teachForm() {
  const f = S.tform; const isEx = f.kind === 'ex'; const d = f.data;
  const sel = (v, cur) => v === cur ? ' selected' : '';
  const typeKey = isEx ? (KEY_BY_TID[d.typeId] || 'fath') : (d.type || 'fath');
  const header = (f.id ? '✏️ تعديل ' : '+ إضافة ') + (isEx ? 'كلمة' : 'سؤال');
  const common = `<label>الكلمة مشكّلة<input class="tw-i" id="tf-word" value="${esc(d.word || '')}" placeholder="مثال: كِتَابًا"></label>
    <label>نوع التنوين<select class="tw-i" id="tf-type"><option value="fath"${sel('fath', typeKey)}>فتح</option><option value="damm"${sel('damm', typeKey)}>ضم</option><option value="kasr"${sel('kasr', typeKey)}>كسر</option></select></label>`;
  const exExtra = `<label>هل تحتاج ألفًا مساعدة؟<select class="tw-i" id="tf-alif"><option value="0"${sel(0, d.needsAlif ? 1 : 0)}>لا</option><option value="1"${sel(1, d.needsAlif ? 1 : 0)}>نعم</option></select></label>
    <label>التقطيع الصوتي (افصل بـ «-» أو مسافة)<input class="tw-i" id="tf-syl" value="${esc((d.syllables || []).join(' - '))}" placeholder="كِـ - تَا - بَنْ"></label>
    <label>المعنى / تلميح (اختياري)<input class="tw-i" id="tf-mean" value="${esc(d.meaning || '')}" placeholder="اختياري"></label>
    <fieldset class="tw-segb"><legend>🎨 منشئ التلوين (segments)</legend>
      <label>بقية الكلمة (محايد)<input class="tw-i" id="tf-rest" value="${esc(d._before || '')}" placeholder="كِتَا"></label>
      <label>الحرف المنوّن (أحمر)<input class="tw-i" id="tf-target" value="${esc(d._target || '')}" placeholder="بً"></label>
      <label>ألف التنوين / العلامة (أزرق — اتركه فارغًا إن لم تُزَد)<input class="tw-i" id="tf-extra" value="${esc(d._extra || '')}" placeholder="ا"></label>
      <div class="tw-prev" id="tf-prev"></div></fieldset>`;
  const qExtra = `<label>سبب/تعليل الإجابة<input class="tw-i" id="tf-reason" value="${esc(d.reason || '')}" placeholder="تنوين فتح على الباء مع ألف مساعدة."></label>`;
  return `<div class="tw-modal"><div class="tw-mbox"><h4>${esc(header)}</h4>
    ${common}${isEx ? exExtra : qExtra}
    <div class="tw-mrow"><button class="lu-btn" data-tc="save">💾 ${f.id ? 'حفظ التعديلات' : 'حفظ'}</button><button class="lu-btn2" data-tc="cancelf">إلغاء</button></div>
  </div></div>`;
}
function openForm(kind, id) {
  let data = { typeId: 'tanween-fath', type: 'fath' };
  if (id) {
    if (kind === 'ex') { const ex = allExamples().find((e) => e.id === id); if (ex) { const p = partsFromSegments(ex.segments); data = { ...ex, _before: p.before, _target: p.target, _extra: p.extra }; } }
    else { const q = getQuiz().find((x) => x.id === id); if (q) data = { ...q }; }
  } else if (kind === 'ex' && S._addType) { data.typeId = S._addType; }
  S.tform = { kind, id: id || null, data }; if (S.cine) drawCine(); else drawPanel(); syncPrev();
}
function syncPrev() {
  const prev = $('#tf-prev'); if (!prev) return;
  const g = (sId) => { const el = $('#' + sId); return el ? el.value : ''; };
  const upd = () => { const segs = [{ text: g('tf-rest'), role: 'rest' }, { text: g('tf-target'), role: 'target' }, { text: g('tf-extra'), role: 'extra' }].filter((s) => s.text); prev.innerHTML = 'معاينة: ' + segs.map((s) => `<span class="tseg-${s.role}">${esc(s.text)}</span>`).join(''); };
  ['tf-rest', 'tf-target', 'tf-extra'].forEach((idp) => { const el = $('#' + idp); if (el) el.addEventListener('input', upd); }); upd();
}
function saveForm() {
  const f = S.tform; if (!f) return; const g = (idp) => { const el = $('#' + idp); return el ? el.value.trim() : ''; };
  const word = g('tf-word'); if (!word) { const w = $('#tf-word'); if (w) { w.style.borderColor = '#ff6b6b'; w.focus(); } return; }
  const typeKey = g('tf-type') || 'fath';
  if (f.kind === 'ex') {
    const before = g('tf-rest'), target = g('tf-target'), extra = g('tf-extra');
    let segments; if (target || extra) segments = [{ text: before, role: 'rest' }, { text: target, role: 'target' }, { text: extra, role: 'extra' }].filter((s) => s.text);
    else segments = [{ text: word, role: 'rest' }];
    const rec = { word, typeId: TID_BY_TID(typeKey), needsAlif: g('tf-alif') === '1', syllables: g('tf-syl').split(/[-،,\s]+/).filter(Boolean), meaning: g('tf-mean'), segments };
    if (f.id && isCustom(f.id, 'ex')) { const it = S.store.add.ex.find((e) => e.id === f.id); Object.assign(it, rec); }
    else if (f.id) { S.store.edit[f.id] = rec; }
    else { rec.id = 'cust-ex-' + Date.now(); S.store.add.ex.push(rec); }
  } else {
    const rec = { word, type: typeKey, reason: g('tf-reason') };
    if (f.id && isCustom(f.id, 'q')) { const it = S.store.add.q.find((e) => e.id === f.id); Object.assign(it, rec); }
    else if (f.id) { S.store.edit[f.id] = rec; }
    else { rec.id = 'cust-q-' + Date.now(); S.store.add.q.push(rec); }
  }
  saveStore(); S.tform = null; S._addType = null; if (S.cine) drawCine(); else drawPanel();
}
function TID_BY_TID(k) { return TID_BY_KEY[k] || 'tanween-fath'; }
function isCustom(id, kind) { return (kind === 'ex' ? S.store.add.ex : S.store.add.q).some((e) => e.id === id); }
function doDelete(kind, id, typeId) {
  if (isCustom(id, kind)) { const arr = kind === 'ex' ? S.store.add.ex : S.store.add.q; const i = arr.findIndex((e) => e.id === id); if (i >= 0) arr.splice(i, 1); }
  else { (kind === 'ex' ? S.store.del.ex : S.store.del.q).push(id); }
  delete S.store.edit[id]; saveStore(); S.confirm = null; if (S.cine) drawCine(); else drawPanel();
}
function restoreDefault() { S.store = { add: { ex: [], q: [] }, edit: {}, del: { ex: [], q: [] } }; saveStore(); if (S.cine) drawCine(); else drawPanel(); }
function exportJson() {
  try {
    const out = { exportedAt: new Date().toISOString(), examples: allExamples(), quiz: getQuiz(), teacherStore: S.store };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tanween-teacher-content.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  } catch { /* تجاهل */ }
}

// -------- لوحة إدارة المعلّم (خارج السينما، من الصفحة) --------
function openPanel() { S.teacher = true; S.panel = true; const ov = document.createElement('div'); ov.id = 'twp'; document.body.appendChild(ov); drawPanel(); }
function closePanel() { S.panel = false; const el = $('#twp'); if (el) el.remove(); }
function drawPanel() {
  const el = $('#twp'); if (!el) return;
  el.className = 'twp';
  el.innerHTML = `<div class="twp-box">
    <div class="twp-top"><h3>👩‍🏫 وضع المعلّم — إدارة المحتوى</h3><button class="luc-close" data-tc="pclose">✕</button></div>
    <div class="twp-tools"><button class="lu-btn2" data-tc="export">⬇️ تصدير JSON</button><button class="lu-btn2" data-tc="restore">↩️ استعادة المحتوى الأصلي</button></div>
    <div class="twp-scroll">
      ${TYPES.map((t) => `<section class="twp-sec"><div class="twp-sh"><b>${esc(t.name)} (${esc(t.glyph)})</b><button class="tw-add" data-tc="addex:${esc(t.id)}">+ إضافة كلمة</button></div>
        ${getExamples(t.id).map((ex) => `<div class="twp-item"><span class="tseg-target" style="font-weight:900">${esc(ex.word)}</span>${ex.needsAlif ? '<span class="tw-badge add">+ألف</span>' : '<span class="tw-badge no">بلا ألف</span>'}${isCustom(ex.id, 'ex') ? '<span class="tw-badge mine">مُضاف</span>' : ''}${teachRow('ex', ex.id, t.id)}</div>`).join('')}</section>`).join('')}
      <section class="twp-sec"><div class="twp-sh"><b>📝 الأسئلة</b><button class="tw-add" data-tc="addq">+ إضافة سؤال</button></div>
        ${getQuiz().map((q) => `<div class="twp-item"><span style="font-weight:900">${esc(q.word)}</span><span class="tw-badge no">${esc(TYPE_LABEL[q.type] || q.type)}</span>${isCustom(q.id, 'q') ? '<span class="tw-badge mine">مُضاف</span>' : ''}${teachRow('q', q.id, '')}</div>`).join('')}</section>
    </div>
  </div>${S.tform ? teachForm() : ''}`;
  if (S.tform) syncPrev();
}

// ===================== التنقّل والأحداث =====================
function sceneNav(d) { const c = S.cine; if (!c) return; const n = c.scene + d; if (n >= SCENES.length) { achAward('tanween', 'cinema', 1, 'وحدة التنوين'); return closeCine(); } if (n < 0) return; c.scene = n; c.ti = 0; c.gfb = ''; c.qfb = ''; S.confirm = null; drawCine(); }
function tNav(d) { const c = S.cine; c.ti = (c.ti + d + TYPES.length) % TYPES.length; drawCine(); }
function gPick(ans) { const c = S.cine; const ex = c.gw[c.gi]; const ok = (ans === 1) === !!ex.needsAlif; if (ok) c.gscore++; c.gfb = (ok ? '<span class="ok">أحسنت! ✔️ </span>' : '<span class="bad">تنبّه 🌱 </span>') + esc(ex.ruleNote || (ex.needsAlif ? 'تُزاد ألف التنوين.' : 'لا تُزاد ألف.')); document.querySelectorAll('.luc-qopt').forEach((b) => { b.disabled = true; }); drawCine(); setTimeout(() => { if (S.cine) { S.cine.gi++; S.cine.gfb = ''; drawCine(); } }, 1800); }
function qAns(k) { const c = S.cine; const Q = getQuiz(); const q = Q[c.qi]; const ok = k === q.type; if (ok) c.qscore++; c.qfb = (ok ? '<span class="ok">أحسنت! ✔️ </span>' : '<span class="bad">لا بأس 🌱 </span>') + esc(q.reason || TYPE_LABEL[q.type]); document.querySelectorAll('.luc-qopt').forEach((b) => { b.disabled = true; }); drawCine(); setTimeout(() => { if (S.cine) { S.cine.qi++; S.cine.qfb = ''; drawCine(); } }, 2000); }
function closeCine() { const c = S.cine; if (c) { CC.stopAuto(); c.ov.remove(); S.cine = null; } }

// ===================== مسرح الكلمات السينمائي (بنك ٣٠٠+ كلمة) =====================
function theaterWords() { const list = TANWEEN_WORDS[S.th.type] || []; return S.th.cat === 'الكل' ? list : S.th.cat === 'حالات خاصة' ? list.filter((w) => w.lengthCategory === 'خاصة') : list.filter((w) => w.lengthCategory === S.th.cat); }
function openTheater() {
  closeTheater(); closeCine();
  const ov = document.createElement('div'); ov.id = 'luc'; document.body.appendChild(ov);
  S.th = { type: 'fath', cat: 'الكل', count: 1, page: 0, light: 'night', ov };
  drawTheater();
  if (!CC.get().manual) CC.startAuto(thNav, 6000);
}
function thCard(w) {
  return `<div class="thc-card"><p class="mad-bigword">${colorWord(w)}</p>
    <div class="thc-meta"><span class="thc-tag">${esc(w.lengthCategory === 'خاصة' ? (w.specialCase || 'خاصة') : w.lengthCategory)}</span><button class="tw-say sm" data-say="${esc(w.word)}">🔊</button></div></div>`;
}
function drawTheater() {
  const t = S.th; if (!t) return;
  const words = theaterWords(); const per = t.count; const pages = Math.max(1, Math.ceil(words.length / per));
  if (t.page >= pages) t.page = 0; const slice = words.slice(t.page * per, t.page * per + per);
  t.ov.className = `luc thc light-${t.light}`;
  t.ov.innerHTML = `
    <button class="luc-close" data-th="close" title="إغلاق (Esc)">✕</button>
    ${CC.arrowsHTML()}${CC.panelHTML()}
    <div class="thc-top">
      <div class="thc-seg" role="group" aria-label="نوع التنوين">${TYPESEL.map(([k, nm]) => `<button class="thc-b${t.type === k ? ' on' : ''}" data-th="type:${k}">${esc(nm)}</button>`).join('')}</div>
      <div class="thc-seg" role="group" aria-label="نوع الكلمة">${TANWEEN_CATS.map((cc) => `<button class="thc-b sm${t.cat === cc ? ' on' : ''}" data-th="cat:${esc(cc)}">${esc(cc)}</button>`).join('')}</div>
      <div class="thc-seg" role="group" aria-label="عدد المربعات">${[1, 4, 6].map((n) => `<button class="thc-b sm${per === n ? ' on' : ''}" data-th="count:${n}">${toArNum(n)}▦</button>`).join('')}</div>
    </div>
    <div class="thc-grid g${per}">${slice.map((w) => thCard(w)).join('') || '<p class="luc-hint">لا كلمات في هذه الفئة.</p>'}</div>
    <div class="luc-bar">
      <button class="luc-b" data-th="prev">⟶ السابق</button>
      <button class="luc-b" data-th="color">${S.color ? '🎨 إخفاء التلوين' : '🎨 إظهار التلوين'}</button>
      <span class="luc-scenen">صفحة ${toArNum(t.page + 1)}/${toArNum(pages)} · ${toArNum(words.length)} كلمة</span>
      ${CC.autoBtn()}
      <button class="luc-b" data-th="light">💡 ${t.light === 'night' ? 'ليلي' : t.light === 'gold' ? 'ذهبي' : 'شفق'}</button>
      <button class="luc-b" data-th="full">⛶ ملء الشاشة</button>
      <button class="luc-b" data-th="next">التالي ⟵</button>
    </div>`;
  CC.applyVars(t.ov); CC.immersiveBars(t.ov);
}
function thNav(d) { const t = S.th; if (!t) return; const words = theaterWords(); const pages = Math.max(1, Math.ceil(words.length / t.count)); t.page = (t.page + d + pages) % pages; drawTheater(); }
const THCTX = () => ({ overlay: S.th.ov, onNav: thNav, redraw: drawTheater, interval: 6000 });
function closeTheater() { if (S.th) { CC.stopAuto(); S.th.ov.remove(); S.th = null; } }
function markPlaying(btn) {
  const card = btn.closest('.thc-card'); if (!card) return;
  document.querySelectorAll('.thc-card.playing').forEach((c) => c.classList.remove('playing'));
  card.classList.add('playing'); clearTimeout(markPlaying._t);
  markPlaying._t = setTimeout(() => card.classList.remove('playing'), 1800);
}
function thCtl(a) {
  const t = S.th; if (!t) return;
  if (a === 'close') return closeTheater();
  if (a === 'bars-top') return CC.pinBar(t.ov, 'top');
  if (a === 'bars-bot') return CC.pinBar(t.ov, 'bot');
  if (a === 'prev') return thNav(-1);
  if (a === 'next') return thNav(1);
  if (a === 'color') { S.color = !S.color; return drawTheater(); }
  if (a === 'light') { const ks = ['night', 'gold', 'twilight']; t.light = ks[(ks.indexOf(t.light) + 1) % 3]; return drawTheater(); }
  if (a === 'full') { try { if (!document.fullscreenElement) t.ov.requestFullscreen(); else document.exitFullscreen(); } catch { /* تجاهل */ } return; }
  if (a.startsWith('type:')) { t.type = a.slice(5); t.page = 0; return drawTheater(); }
  if (a.startsWith('cat:')) { t.cat = a.slice(4); t.page = 0; return drawTheater(); }
  if (a.startsWith('count:')) { t.count = +a.slice(6); t.page = 0; return drawTheater(); }
}

function ctl(a) {
  if (a === 'close') return closeCine();
  if (a === 'pclose') { S.teacher = false; return closePanel(); }
  if (a === 'cancelf') { S.tform = null; S._addType = null; return S.cine ? drawCine() : drawPanel(); }
  if (a === 'save') return saveForm();
  if (a === 'export') return exportJson();
  if (a === 'restore') return restoreDefault();
  if (a === 'delno') { S.confirm = null; return S.cine ? drawCine() : drawPanel(); }
  if (a === 'addq') { S._addType = null; return openForm('q', null); }
  if (a.startsWith('addex:')) { S._addType = a.slice(6); return openForm('ex', null); }
  if (a.startsWith('edit:')) { const [, k, id] = a.split(':'); return openForm(k, id); }
  if (a.startsWith('delask:')) { S.confirm = a.slice(7); return S.cine ? drawCine() : drawPanel(); }
  if (a.startsWith('delyes:')) { const [, k, id, tid] = a.split(':'); return doDelete(k, id, tid); }
  // داخل السينما فقط
  const c = S.cine; if (!c) return;
  if (a === 'sprev') return sceneNav(-1);
  if (a === 'snext') return sceneNav(1);
  if (a === 'color') { S.color = !S.color; return drawCine(); }
  if (a === 'light') { const ks = ['night', 'gold', 'twilight']; c.light = ks[(ks.indexOf(c.light) + 1) % 3]; return drawCine(); }
  if (a === 'tprev') return tNav(-1);
  if (a === 'tnext') return tNav(1);
  if (a === 'restart') { Object.assign(c, { scene: 0, ti: 0, gi: 0, gscore: 0, qi: 0, qscore: 0, gfb: '', qfb: '', gw: buildGame() }); return drawCine(); }
  if (a.startsWith('gpick:')) return gPick(+a.slice(6));
  if (a.startsWith('qans:')) return qAns(a.slice(5));
}

let bound = false;
function bindOnce() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!S) return;
    if (e.target.closest('#tw-play')) { openCine(); return; }
    if (e.target.closest('#tw-theater')) { openTheater(); return; }
    if (e.target.closest('#tw-teach')) { S.teacher = true; openPanel(); return; }
    const say = e.target.closest('[data-say]'); if (say && (e.target.closest('#luc') || e.target.closest('#twp'))) { speak(say.dataset.say); markPlaying(say); return; }
    const cc = e.target.closest('[data-cc]'); if (cc && (S.cine || S.th)) { CC.handle(cc.dataset.cc, S.th ? THCTX() : CCTX()); return; }
    const th = e.target.closest('[data-th]'); if (th) { thCtl(th.dataset.th); return; }
    const tc = e.target.closest('[data-tc]'); if (tc) { ctl(tc.dataset.tc); return; }
  });
  addEventListener('keydown', (e) => {
    if (!S) return;
    if (S.tform) { if (e.key === 'Escape') { S.tform = null; S._addType = null; S.cine ? drawCine() : drawPanel(); } return; }
    if (S.th) { if (e.key === 'Escape') closeTheater(); else if (e.key === 'ArrowRight') thNav(-1); else if (e.key === 'ArrowLeft') thNav(1); else if (e.key === ' ') { e.preventDefault(); const w = theaterWords()[S.th.page * S.th.count]; if (w) speak(w.word); } return; }
    if (S.panel && !S.cine) { if (e.key === 'Escape') { S.teacher = false; closePanel(); } return; }
    if (!S.cine) { if (e.key === 'Escape') { const x = $('.lu-x'); if (x) x.click(); } return; }
    if (e.key === 'Escape') closeCine(); else if (e.key === 'ArrowRight') sceneNav(-1); else if (e.key === 'ArrowLeft') sceneNav(1);
    else if (e.key === ' ') { e.preventDefault(); const sc = SCENES[S.cine.scene].k; const t = TYPES[S.cine.ti]; if ((sc === 'types' || sc === 'examples') && t.examples[0]) speak(t.examples[0].word); }
  });
}
