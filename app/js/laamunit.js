// ================================================================
// وحدة «اللام القمرية واللام الشمسية» التفاعلية المتكاملة (للأطفال)
// تبويبات: القصة · القاعدة والحروف · بنك الأمثلة · المعمل والألعاب ·
//          الاختبار التقييمي · الملخص وورقة العمل.
// ترميز لوني (قمري/شمسي) + نطق صوتي (ar-SA) + تقطيع بصري + وضع معلّم +
// تغذية راجعة لطيفة + شهادة إتمام. RTL، داكن، متجاوب، Esc للإغلاق.
// المادة العلمية مدمجة كما هي في LAAM (مصدر بيانات محلي).
// ================================================================
import { guideHTML } from './characters.js';
import { CC } from './cinema-controls.js';
import { award as achAward } from './achievements.js';

const QC = '#60a5fa', SC = '#f59e0b'; // لون القمرية (أزرق ثابت) · لون الشمسية (برتقالي)

export const LAAM = {
  objectives: [
    'أن يميّز الطفلُ بصريًّا وسمعيًّا بين (الـ) القمرية و(الـ) الشمسية.',
    'أن يقرأ الكلماتِ المبدوءةَ بـ (الـ) قراءةً صحيحةً مع مراعاة السكونِ والشدّة.',
    'أن يصنّف الحروفَ الهجائيةَ (٢٨ حرفًا) إلى قمرية (١٤) وشمسية (١٤).',
    'أن يكتشف الكلماتِ الشاذةَ (مثل: اللَّيْل، اللُّعْبَة) التي تبدأ أصلًا بحرف اللام.',
  ],
  story: 'في مدينةِ الحروفِ يعيشُ توأمانِ: <b>قمرٌ هادئٌ</b> يجلسُ في السماءِ ويحبُّ أن يظهرَ بوضوحٍ فلا يختبئُ أبدًا؛ لذلك إذا جاءت (الـ) قبلَه نضعُ فوقَها <b>سكونًا (الْـ)</b> وننطقُها بوضوحٍ. أمّا <b>شمسٌ نشيطةٌ</b> فإذا مرّت أمامَ الحرفِ الذي بعدَها أخذَت طاقتَه وجعلَته يلبسُ <b>شدّةً ( ّ )</b>، فتختفي صوتيًّا (تُكتبُ ولا تُنطقُ) بينما يبقى الحرفُ التالي قويًّا مسموعًا مرّتين.',
  compare: [
    ['وجه المقارنة', 'اللام القمرية', 'اللام الشمسية'],
    ['الكتابة', 'تُكتب', 'تُكتب'],
    ['النطق', 'تُنطق بوضوح', 'لا تُنطق (تُدغم)'],
    ['حركة اللام', 'سكون (الْـ)', 'مجرّدة من الحركة (الـ)'],
    ['حركة الحرف التالي', 'حركات عادية', 'شدّة ( ّ ) غالبًا'],
    ['عدد الحروف', '١٤ حرفًا', '١٤ حرفًا'],
    ['مثال', 'الْقَمَر، الْبَيْت', 'الشَّمْس، التُّفّاح'],
  ],
  qamari: { letters: ['ا', 'ب', 'غ', 'ح', 'ج', 'ك', 'و', 'خ', 'ف', 'ع', 'ق', 'ي', 'م', 'هـ'], mnemonic: 'ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ', hint: 'وجودُ السكونِ على اللامِ ووضوحُ صوتِها عند الوقفِ أو الوصلِ.' },
  shamsi: { letters: ['ت', 'ث', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ل', 'ن'], mnemonic: 'طِبْ ثُمَّ صِلْ رَحِمًا تَفُزْ ضِفْ ذَا نِعَمْ دَعْ سُوءَ ظَنٍّ زُرْ شَرِيفًا لِلْكَرَمِ', hint: 'غيابُ السكونِ عن اللامِ ووجودُ الشدّةِ على الحرفِ التالي غالبًا.' },
  examplesQ: [
    ['الْأَسَد', 'ألْـ / أَ / سَـ / دُ'], ['الْبَاب', 'ألْـ / بَا / بُ'], ['الْغَيْمَة', 'ألْـ / غَيْـ / مَـ / ةُ'], ['الْحَدِيقَة', 'ألْـ / حَـ / دِيـ / قَـ / ةُ'],
    ['الْجَبَل', 'ألْـ / جَـ / بَـ / لُ'], ['الْكِتَاب', 'ألْـ / كِـ / تَا / بُ'], ['الْوَرْدَة', 'ألْـ / وَرْ / دَ / ةُ'], ['الْخُبْز', 'ألْـ / خُبْـ / زُ'],
    ['الْفِيل', 'ألْـ / فِـ / يلُ'], ['الْعَصْفُور', 'ألْـ / عَصْـ / فُو / رُ'], ['الْقَلَم', 'ألْـ / قَـ / لَـ / مُ'], ['الْيَد', 'ألْـ / يَـ / دُ'],
    ['الْمَدْرَسَة', 'ألْـ / مَدْ / رَ / سَـ / ةُ'], ['الْهَوَاء', 'ألْـ / هَـ / وَا / ءُ'],
  ],
  examplesS: [
    ['التُّفَّاح', 'أتْـ / تُفْـ / فَا / حُ'], ['الثَّعْلَب', 'أثْـ / ثَعْـ / لَـ / بُ'], ['الدَّفْتَر', 'أدْـ / دَفْـ / تَـ / رُ'], ['الذَّهَب', 'أذْـ / ذَ / هَـ / بُ'],
    ['الرُّمَّان', 'أرْـ / رُمْـ / مَا / نُ'], ['الزَّهْرَة', 'أزْـ / زَهْـ / رَ / ةُ'], ['السَّمَك', 'أسْـ / سَـ / مَـ / كُ'], ['الشَّمْس', 'أشْـ / شَمْـ / سُ'],
    ['الصَّبَاح', 'أصْـ / صَـ / بَا / حُ'], ['الضَّوء', 'أضْـ / ضَوْ / ءُ'], ['الطَّائِرَة', 'أطْـ / طَا / ئِـ / رَ / ةُ'], ['الظَّبْي', 'أظْـ / ظَبْـ / يُ'],
    ['اللَّيْمُون', 'ألْـ / لَيْـ / مُو / نُ'], ['النَّجْم', 'أنْـ / نَجْـ / مُ'],
  ],
  mistakes: [
    '<b>اللام الأصلية:</b> كلماتٌ مثل (اللَّوْن، اللُّعْبَة، اللِّسَان) يظنُّ الطفلُ أن اللامَ حُذِفت؛ والصوابُ أن «الـ» دخلَت على لامٍ أصليةٍ فأصبحَتا لامينِ: الأولى شمسيةٌ لا تُنطقُ والثانيةُ متحركةٌ تُنطقُ.',
    '<b>الاعتماد على النطق وحدَه:</b> قد ينطقُ الطفلُ «الشَّمْس» دونَ لامٍ فيظنُّ أنها لا تُكتبُ؛ لذلك نربطُ دائمًا بين «العينِ تكتبُ» و«الأذنِ تحكمُ».',
    '<b>الأسماء الموصولة وأسماء الإشارة:</b> ليست من باب (الـ) القمرية أو الشمسية بالمعنى الإملائي نفسِه (مثل: الذي، التي).',
  ],
  assessment: [
    ['كلمة «الْبَحْر» لامها…', ['قمرية', 'شمسية'], 0, 'الباءُ من حروفِ «ابغِ حجّك…» واللامُ ساكنةٌ منطوقةٌ.'],
    ['كلمة «الشَّجَرَة» لامها…', ['قمرية', 'شمسية'], 1, 'الشينُ مشدّدةٌ واللامُ لا تُنطقُ (تُدغَم).'],
    ['كلمة «الْقِطَار» لامها…', ['قمرية', 'شمسية'], 0, 'القافُ من حروفِ اللامِ القمرية.'],
    ['كلمة «الطَّعَام» لامها…', ['قمرية', 'شمسية'], 1, 'الطاءُ حرفٌ شمسيٌّ واللامُ مدغمةٌ.'],
    ['كلمة «الْهَاتِف» لامها…', ['قمرية', 'شمسية'], 0, 'الهاءُ من حروفِ اللامِ القمرية.'],
    ['كلمة «النُّور» لامها…', ['قمرية', 'شمسية'], 1, 'النونُ من حروفِ اللامِ الشمسية.'],
    ['كلمة «الْعِنَب» لامها…', ['قمرية', 'شمسية'], 0, 'العينُ قمريةٌ واللامُ منطوقةٌ.'],
    ['أيُّ كلمةٍ لا تحتوي لامًا شمسية؟', ['الْكَوْكَب', 'السُّحُب', 'الرِّيَاح'], 0, 'الكافُ حرفٌ قمريٌّ، أمّا السين والراء فشمسيّان.'],
    ['ما الكلمةُ التي تبدأُ بلامينِ عند دخول «الـ»؟', ['اللَّبَن', 'الْقَمَر'], 0, 'لامُ التعريفِ + لامُ الكلمةِ الأصلية.'],
  ],
};

const TABS = [
  ['story', '📖 القصة والتمهيد'], ['rule', '🧭 القاعدة والحروف'], ['ex', '🗂️ بنك الأمثلة'],
  ['lab', '🎮 المعمل والألعاب'], ['test', '📝 الاختبار'], ['sum', '📄 الملخص وورقة العمل'],
];

let S = null;
const $ = (s, r = document) => r.querySelector(s);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function toArNum(n) { return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
function stripTashkeel(t) { return t.replace(/[\u064B-\u0652\u0670]/g, ''); }
function speak(t) { try { const u = new SpeechSynthesisUtterance(stripTashkeel(t).replace(/[ـ]/g, '')); u.lang = 'ar-SA'; u.rate = 0.8; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }

export function laamUnitPage() {
  S = { tab: 'story', teacher: false, testIdx: 0, testScore: 0, done: new Set() };
  document.documentElement.classList.add('dashmode', 'immersive');
  $('#app').innerHTML = `<div class="dashpage"><div class="dashin lu">
    <div class="lu-top">
      <a class="lu-x" href="/#learn" data-link title="رجوع (Esc)">✕</a>
      <h1 class="lu-ttl">🌙 اللام القمرية ☀️ واللام الشمسية</h1>
      <button class="lu-teach" id="lu-teach" title="إظهار/إخفاء التشكيل لاختبار القراءة">👨‍🏫 وضع المعلّم</button>
    </div>
    <div class="lu-tabs" id="lu-tabs">${TABS.map(([k, n]) => `<button class="lu-tab${k === 'story' ? ' on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>
    <div class="lu-stage" id="lu-stage"></div>
  </div></div>`;
  renderTab();
  bindOnce();
}

function renderTab() {
  document.querySelectorAll('#lu-tabs .lu-tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === S.tab));
  const st = $('#lu-stage'); if (!st) return;
  st.innerHTML = { story: tStory, rule: tRule, ex: tEx, lab: tLab, test: tTest, sum: tSum }[S.tab]();
  if (S.tab === 'test') renderTestQ();
}

const guide = (state, mood, text) => `<div class="lu-guide">${guideHTML({ who: 'ziko', state, mood, text })}</div>`;

// كلمة ملوّنة حسب النوع (مع إخفاء التشكيل في وضع المعلّم)
function word(w, type) { const t = S.teacher ? stripTashkeel(w) : w; return `<button class="lu-w lu-${type}" data-say="${esc(w)}" title="استمع">${esc(t)} 🔊</button>`; }

// 1) القصة
function tStory() {
  return `<div class="lu-card">
    ${guide('greet', 'happy', LAAM.story)}
    <div class="lu-twins">
      <div class="lu-twin" style="--c:${QC}"><span class="lu-twin-ic">🌙</span><b>القمر القمرية</b><p>ثباتٌ ووضوحٌ — تُكتبُ وتُنطقُ، وفوقَ اللامِ سكونٌ (الْـ).</p></div>
      <div class="lu-twin" style="--c:${SC}"><span class="lu-twin-ic">☀️</span><b>الشمس الشمسية</b><p>حرارةٌ وحركةٌ — تُكتبُ ولا تُنطقُ، والحرفُ التالي يلبسُ شدّةً ( ّ ).</p></div>
    </div>
    <h4 class="lu-h">🎯 أهدافُ الدرسِ</h4>
    <ul class="lu-obj">${LAAM.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
    <div class="lu-row"><button class="lu-btn" id="lu-cine">🎬 الوضع السينمائي</button><button class="lu-btn ghost" data-go="rule">لنتعرّف على القاعدة ‹</button></div>
  </div>`;
}

// ===== الوضع السينمائي: محاكاة تحوّل «الـ» قمرية/شمسية =====
const PAIRS = [
  { q: { parts: 'الْ + قَمَر', full: 'الْقَمَر', emo: '🌙' }, s: { parts: 'الـ + شَمْس', full: 'الشَّمْس', emo: '☀️' } },
  { q: { parts: 'الْ + بَيْت', full: 'الْبَيْت', emo: '🏠' }, s: { parts: 'الـ + تُفّاح', full: 'التُّفّاح', emo: '🍎' } },
  { q: { parts: 'الْ + كِتاب', full: 'الْكِتاب', emo: '📖' }, s: { parts: 'الـ + رُمّان', full: 'الرُّمّان', emo: '🍈' } },
  { q: { parts: 'الْ + وَرْدَة', full: 'الْوَرْدَة', emo: '🌹' }, s: { parts: 'الـ + نَجْم', full: 'النَّجْم', emo: '⭐' } },
];
// مشغّل مشاهد سينمائي متكامل: الدرس والألعاب والأسئلة كلها داخل المسرح
const SCENES = [{ k: 'story', n: 'القصة' }, { k: 'sim', n: 'المحاكاة' }, { k: 'examples', n: 'الأمثلة' }, { k: 'game', n: 'اللعبة' }, { k: 'quiz', n: 'الاختبار' }, { k: 'finale', n: 'الختام' }];
function openCine() {
  closeCine();
  const ov = document.createElement('div'); ov.id = 'luc'; document.body.appendChild(ov);
  S.cine = { scene: 0, pair: 0, phase: 'parts', light: 'night', auto: false, timer: null, ov,
    gw: shuffle([...LAAM.examplesQ.map(([w]) => ({ w, t: 'q' })), ...LAAM.examplesS.map(([w]) => ({ w, t: 's' }))]).slice(0, 6), gi: 0, gscore: 0, gfb: '',
    qi: 0, qscore: 0, qfb: '', qdone: false };
  drawCine();
  if (!CC.get().manual) CC.startAuto(sceneNav, 6000);
}
function drawCine() {
  const c = S.cine; if (!c) return; const sc = SCENES[c.scene];
  c.ov.className = `luc light-${c.light}`;
  c.ov.innerHTML = `
    <button class="luc-close" data-lc="close" title="إغلاق (Esc)">✕</button>
    ${CC.arrowsHTML()}${CC.panelHTML()}
    <div class="luc-dots">${SCENES.map((s, i) => `<span class="luc-dot${i === c.scene ? ' on' : ''}${i < c.scene ? ' done' : ''}" title="${s.n}"></span>`).join('')}</div>
    <div class="luc-scene">${sceneHTML(sc.k)}</div>
    <div class="luc-bar">
      <button class="luc-b" data-lc="sprev" ${c.scene === 0 ? 'disabled' : ''}>⟶ السابق</button>
      <span class="luc-scenen">🎬 ${sc.n} · ${toArNum(c.scene + 1)}/${toArNum(SCENES.length)}</span>
      ${CC.autoBtn()}
      <button class="luc-b" data-lc="light">🎨 ${c.light === 'night' ? 'ليلي 🌙' : c.light === 'gold' ? 'ذهبي 🌅' : 'شفق 🌆'}</button>
      <button class="luc-b" data-lc="snext">${c.scene < SCENES.length - 1 ? 'التالي ⟵' : 'إغلاق ✕'}</button>
    </div>`;
  CC.applyVars(c.ov);
}
const CCTX = () => ({ overlay: S.cine.ov, onNav: sceneNav, redraw: drawCine, interval: 6000 });
function sceneHTML(k) {
  const c = S.cine;
  if (k === 'story') return `<div class="luc-inner">${guide('greet', 'happy', LAAM.story)}
    <div class="luc-twins2"><div class="luc-tw q"><span>🌙</span><b>القمرية</b><i>ثباتٌ ووضوحٌ — سكونٌ (الْـ)</i></div><div class="luc-tw s"><span>☀️</span><b>الشمسية</b><i>حركةٌ وحرارةٌ — شدّةٌ ( ّ )</i></div></div>
    <p class="luc-hint">اضغط «التالي» لتبدأ المحاكاة 🎬</p></div>`;
  if (k === 'sim') { const P = PAIRS[c.pair], full = c.phase === 'full'; return `<div class="luc-inner">
    <div class="luc-stage">
      <div class="luc-card q${full ? ' done' : ''}"><div class="luc-emo">${P.q.emo}</div><div class="luc-tag">اللام القمرية</div><div class="luc-word">${esc(full ? P.q.full : P.q.parts)}</div><div class="luc-chip ${full ? 'show' : ''}">تُنطق بوضوح • سكون (الْـ) 🌙</div><button class="luc-say" data-lc="sayq">🔊 استمع</button></div>
      <div class="luc-vs">↔</div>
      <div class="luc-card s${full ? ' done' : ''}"><div class="luc-emo">${P.s.emo}</div><div class="luc-tag">اللام الشمسية</div><div class="luc-word">${esc(full ? P.s.full : P.s.parts)}</div><div class="luc-chip ${full ? 'show' : ''}">تختفي وتُدغم • شدّة ( ّ ) ☀️</div><button class="luc-say" data-lc="says">🔊 استمع</button></div>
    </div>
    <div class="luc-simbar"><button class="luc-b" data-lc="simprev">⟶</button><button class="luc-b" data-lc="simplay">${c.auto ? '⏸ إيقاف' : '▶ شغّل المحاكاة'}</button><button class="luc-b" data-lc="simnext">⟵</button></div>
    <div class="luc-cmp-wrap">${smoothCompare()}</div></div>`; }
  if (k === 'examples') { const ex = [...LAAM.examplesQ.slice(0, 5).map(([w]) => ({ w, t: 'q' })), ...LAAM.examplesS.slice(0, 5).map(([w]) => ({ w, t: 's' }))];
    return `<div class="luc-inner">${guide('point', 'happy', 'اضغط أيَّ كلمةٍ لتسمعَها 🔊 — الأزرقُ قمريّ، والبرتقاليُّ شمسيّ.')}
    <div class="luc-exwrap">${ex.map((e) => `<button class="luc-exw ${e.t}" data-say="${esc(e.w)}">${esc(S.teacher ? stripTashkeel(e.w) : e.w)} 🔊</button>`).join('')}</div></div>`; }
  if (k === 'game') { if (c.gi >= c.gw.length) return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', `أنهيتَ الفرز! نتيجتُك ${toArNum(c.gscore)}/${toArNum(c.gw.length)} ⭐`)}<p class="luc-hint">اضغط «التالي» للاختبار 📝</p></div>`;
    const it = c.gw[c.gi]; return `<div class="luc-inner luc-mid">${guide('point', 'happy', 'صنّف الكلمةَ: قمرية 🌙 أم شمسية ☀️؟')}
    <div class="luc-gword">${esc(S.teacher ? stripTashkeel(it.w) : it.w)}</div>
    <div class="luc-bins"><button class="luc-bin q" data-lc="gbin:q">🌙 قمرية</button><button class="luc-bin s" data-lc="gbin:s">☀️ شمسية</button></div>
    <div class="luc-gfb">${c.gfb}</div><p class="luc-hint">${toArNum(c.gi + 1)}/${toArNum(c.gw.length)} · ⭐ ${toArNum(c.gscore)}</p></div>`; }
  if (k === 'quiz') { const A = LAAM.assessment; if (c.qi >= A.length) return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', `تمّ الاختبار! ${toArNum(c.qscore)}/${toArNum(A.length)} ⭐`)}<p class="luc-hint">اضغط «التالي» للختام 🏅</p></div>`;
    const [q, opts] = A[c.qi]; return `<div class="luc-inner luc-mid">${guide('point', 'happy', esc(q))}
    <div class="luc-qopts">${opts.map((o, i) => `<button class="luc-qopt" data-lc="qopt:${i}">${esc(o)}</button>`).join('')}</div>
    <div class="luc-qfb">${c.qfb}</div><p class="luc-hint">سؤال ${toArNum(c.qi + 1)}/${toArNum(A.length)} · ⭐ ${toArNum(c.qscore)}</p></div>`; }
  // finale
  const total = c.gw.length + LAAM.assessment.length, score = c.gscore + c.qscore, pct = Math.round((score / total) * 100);
  return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', 'أتممتَ الرحلةَ السينمائيةَ كاملةً! 🎉')}
    <div class="luc-cert2"><div class="luc-cert-top">🏅 شهادة إتمام — اللام القمرية والشمسية</div>
    <div class="luc-cert-score">${toArNum(score)} / ${toArNum(total)} — ${toArNum(pct)}٪</div>
    <div class="lu-cert-stars">${'⭐'.repeat(Math.max(1, Math.round(pct / 20)))}</div>
    <p class="luc-hint">${pct >= 60 ? 'عملٌ رائعٌ! 🌟' : 'بدايةٌ طيبةٌ، أعِد الرحلةَ لتتقنَ أكثر 💪'}</p></div>
    <div class="luc-simbar"><button class="luc-b" data-lc="restart">🔁 إعادة الرحلة</button></div></div>`;
}
function smoothCompare() {
  return `<table class="luc-cmp">${LAAM.compare.map((row, i) => `<tr style="--d:${i * 70}ms" class="${i === 0 ? 'h' : ''}">${row.map((cel, j) => `<${i === 0 ? 'th' : 'td'} class="${j === 1 ? 'q' : j === 2 ? 's' : ''}">${esc(cel)}</${i === 0 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</table>`;
}
function sceneNav(d) {
  const c = S.cine; if (!c) return; if (c.timer) { clearTimeout(c.timer); c.timer = null; c.auto = false; }
  const n = c.scene + d; if (n >= SCENES.length) { achAward('laam', 'cinema', 1, 'وحدة اللام الشمسية والقمرية'); return closeCine(); } if (n < 0) return;
  c.scene = n; c.phase = 'parts'; c.gfb = ''; c.qfb = ''; drawCine();
}
function stepSim() {
  const c = S.cine; if (!c || SCENES[c.scene].k !== 'sim') return;
  if (c.phase === 'parts') { c.phase = 'full'; drawCine(); speak(PAIRS[c.pair].q.full); setTimeout(() => { if (S.cine) speak(PAIRS[S.cine.pair].s.full); }, 1300); if (c.auto) c.timer = setTimeout(stepSim, 3400); }
  else { c.phase = 'parts'; c.pair = (c.pair + 1) % PAIRS.length; drawCine(); if (c.auto) c.timer = setTimeout(stepSim, 1700); }
}
function simOnce(d) { const c = S.cine; if (c.timer) { clearTimeout(c.timer); c.timer = null; c.auto = false; } c.pair = (c.pair + d + PAIRS.length) % PAIRS.length; c.phase = 'parts'; drawCine(); setTimeout(() => { if (S.cine) { S.cine.phase = 'full'; drawCine(); speak(PAIRS[S.cine.pair].q.full); setTimeout(() => { if (S.cine) speak(PAIRS[S.cine.pair].s.full); }, 1200); } }, 650); }
function gBin(bin) { const c = S.cine; const it = c.gw[c.gi]; const ok = it.t === bin; if (ok) c.gscore++; speak(it.w); c.gfb = ok ? '<span class="ok">أحسنت! ✔️</span>' : `<span class="bad">الصوابُ: ${it.t === 'q' ? 'قمرية 🌙' : 'شمسية ☀️'}</span>`; drawCine(); setTimeout(() => { if (S.cine) { S.cine.gi++; S.cine.gfb = ''; drawCine(); } }, ok ? 900 : 1500); }
function qAns(i) { const c = S.cine; const [, opts, a, why] = LAAM.assessment[c.qi]; const ok = i === a; if (ok) c.qscore++; c.qfb = (ok ? '<span class="ok">أحسنت! ✔️ </span>' : `<span class="bad">الصوابُ: «${esc(opts[a])}» — </span>`) + esc(why); drawCine(); document.querySelectorAll('.luc-qopt').forEach((b) => { b.disabled = true; }); setTimeout(() => { if (S.cine) { S.cine.qi++; S.cine.qfb = ''; drawCine(); } }, 1700); }
function closeCine() { const c = S.cine; if (c) { if (c.timer) clearTimeout(c.timer); CC.stopAuto(); c.ov.remove(); S.cine = null; } }

// 2) القاعدة والحروف + فلاش كاردز للـ28 حرفًا
function tRule() {
  const letters = buildLetters();
  return `<div class="lu-card">
    ${guide('point', 'happy', 'قارِن بين التوأمين، ثم اقلبْ بطاقاتِ الحروفِ الـ٢٨ لتعرفَ نوعَ كلِّ حرفٍ! 🃏')}
    <table class="lu-cmp">${LAAM.compare.map((row, i) => `<tr class="${i === 0 ? 'h' : ''}">${row.map((c, j) => `<${i === 0 ? 'th' : 'td'} class="${j === 1 ? 'q' : j === 2 ? 's' : ''}">${esc(c)}</${i === 0 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</table>
    <div class="lu-mn">
      <div class="lu-mn-c" style="--c:${QC}"><b>🌙 حروف القمرية (١٤)</b><p class="lu-mnem">${esc(LAAM.qamari.mnemonic)}</p><span>${esc(LAAM.qamari.hint)}</span></div>
      <div class="lu-mn-c" style="--c:${SC}"><b>☀️ حروف الشمسية (١٤)</b><p class="lu-mnem">${esc(LAAM.shamsi.mnemonic)}</p><span>${esc(LAAM.shamsi.hint)}</span></div>
    </div>
    <h4 class="lu-h">🃏 بطاقاتُ الحروفِ (اقلبها)</h4>
    <div class="lu-flips">${letters.map((L, i) => `<button class="lu-flip" data-flip="${i}"><span class="lu-flip-in"><span class="lu-flip-f">${esc(L.ch)}</span><span class="lu-flip-b lu-${L.type}">${L.type === 'q' ? 'قمري 🌙' : 'شمسي ☀️'}</span></span></button>`).join('')}</div>
    <div class="lu-row"><button class="lu-btn" data-go="ex">إلى بنك الأمثلة ‹</button></div>
  </div>`;
}
function buildLetters() {
  const ALPHA = ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'];
  const QS = new Set(['ا', 'ب', 'ج', 'ح', 'خ', 'ع', 'غ', 'ف', 'ق', 'ك', 'م', 'ه', 'و', 'ي']);
  return ALPHA.map((ch) => ({ ch, type: QS.has(ch) ? 'q' : 's' }));
}

// 3) بنك الأمثلة المصنفة مع التقطيع
function tEx() {
  const col = (list, type, title, c) => `<div class="lu-excol" style="--c:${c}"><h4>${title}</h4>${list.map(([w, syl]) => `<div class="lu-exrow">${word(w, type)}<span class="lu-syl">${esc(syl)}</span></div>`).join('')}</div>`;
  return `<div class="lu-card">
    ${guide('point', 'happy', 'اضغط أيَّ كلمةٍ لتستمعَ لنطقِها، وانظرْ تقطيعَها الصوتي تحتها. 🔊 اللونُ الأزرقُ قمريّ، والبرتقاليُّ شمسيّ.')}
    <div class="lu-ex2">${col(LAAM.examplesQ, 'q', '🌙 أمثلة اللام القمرية', QC)}${col(LAAM.examplesS, 's', '☀️ أمثلة اللام الشمسية', SC)}</div>
    <h4 class="lu-h">⚠️ تنبيهات وأخطاء شائعة</h4>
    <ul class="lu-mis">${LAAM.mistakes.map((m) => `<li>${m}</li>`).join('')}</ul>
    <div class="lu-row"><button class="lu-btn" data-go="lab">إلى المعمل والألعاب ‹</button></div>
  </div>`;
}

// 4) المعمل والألعاب: فرز سريع + اسمع واختر
function tLab() {
  return `<div class="lu-card">
    ${guide('point', 'happy', 'جرّب لعبتين: الفرزُ السريع، و«اسمعْ ثم اختر»! 🎮')}
    <div class="lu-games">
      <div class="lu-game"><h4>🗃️ الفرز السريع</h4><p class="khint">صنّف الكلمةَ إلى صندوقِ القمرِ أو الشمسِ.</p><div id="lu-sort"></div></div>
      <div class="lu-game"><h4>👂 اسمعْ ثم اختر</h4><p class="khint">استمعْ للكلمةِ ثم اختر نوعَ لامِها قبل رؤيةِ التشكيل.</p><div id="lu-listen"></div></div>
    </div>
    <div class="lu-row"><button class="lu-btn" data-go="test">إلى الاختبار التقييمي ‹</button></div>
  </div>`;
}

// 5) الاختبار التقييمي بتغذية راجعة لطيفة + شهادة
function tTest() {
  return `<div class="lu-card"><div class="lu-testbar"><span>📝 الاختبار</span><span class="lu-prog" id="lu-prog"></span><span>⭐ <b id="lu-score">٠</b></span></div><div id="lu-testbody"></div></div>`;
}

// 6) الملخص وورقة العمل
function tSum() {
  return `<div class="lu-card">
    ${guide('celebrate', 'love', 'ملخّصٌ سريعٌ تقدرُ تطبعُه كورقةِ عملٍ! 🖨️')}
    <div class="lu-sum">
      <div class="lu-sum-c" style="--c:${QC}"><b>🌙 القمرية</b><ul><li>تُكتبُ وتُنطقُ.</li><li>سكونٌ على اللامِ (الْـ).</li><li>حروفُها: «ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ».</li><li>مثل: الْقَمَر، الْبَيْت.</li></ul></div>
      <div class="lu-sum-c" style="--c:${SC}"><b>☀️ الشمسية</b><ul><li>تُكتبُ ولا تُنطقُ (تُدغَم).</li><li>شدّةٌ على الحرفِ التالي.</li><li>حروفُها: «طِبْ ثُمَّ صِلْ…».</li><li>مثل: الشَّمْس، التُّفّاح.</li></ul></div>
    </div>
    <h4 class="lu-h">✍️ ورقة عمل سريعة</h4>
    <ol class="lu-wk">
      <li>ضع ( 🌙 ) أو ( ☀️ ) أمام: الْمَطَر ( ) — السَّحَاب ( ) — الْوَلَد ( ) — الرَّمْل ( ).</li>
      <li>استخرج اللامَ القمريةَ والشمسيةَ من: «ذَهَبَ الْوَلَدُ إِلَى الْمَدْرَسَةِ صَبَاحًا».</li>
      <li>اكتب كلمتينِ بلامٍ قمريةٍ وكلمتينِ بلامٍ شمسيةٍ من عندك.</li>
    </ol>
    <div class="lu-row"><button class="lu-btn" id="lu-print">🖨️ طباعة ورقة العمل</button></div>
  </div>`;
}

// ---------------- التفاعل ----------------
let bound = false;
function bindOnce() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!S) return;
    const tab = e.target.closest('#lu-tabs .lu-tab'); if (tab) { S.tab = tab.dataset.tab; renderTab(); if (S.tab === 'lab') initGames(); return; }
    const go = e.target.closest('[data-go]'); if (go) { S.tab = go.dataset.go; renderTab(); if (S.tab === 'lab') initGames(); return; }
    if (e.target.closest('#lu-teach')) { S.teacher = !S.teacher; $('#lu-teach').classList.toggle('on', S.teacher); renderTab(); return; }
    const say = e.target.closest('[data-say]'); if (say) { speak(say.dataset.say); return; }
    const cc = e.target.closest('[data-cc]'); if (cc && S.cine) { CC.handle(cc.dataset.cc, CCTX()); return; }
    const fl = e.target.closest('[data-flip]'); if (fl) { fl.classList.toggle('flip'); return; }
    if (e.target.closest('#lu-print')) { window.print(); return; }
    const opt = e.target.closest('.lu-topt'); if (opt) { answerTest(+opt.dataset.o, opt); return; }
    if (e.target.closest('#lu-again')) { S.testIdx = 0; S.testScore = 0; renderTestQ(); return; }
    if (e.target.closest('#lu-cine')) { openCine(); return; }
    const lc = e.target.closest('[data-lc]'); if (lc) { cineCtl(lc.dataset.lc); return; }
  });
  addEventListener('keydown', (e) => {
    if (!S) return;
    if (S.cine) { if (e.key === 'Escape') closeCine(); else if (e.key === 'ArrowRight') sceneNav(-1); else if (e.key === 'ArrowLeft') sceneNav(1); else if (e.key === ' ') { e.preventDefault(); if (SCENES[S.cine.scene].k === 'sim') speak(PAIRS[S.cine.pair].q.full); } return; }
    if (e.key === 'Escape') { const x = $('.lu-x'); if (x) x.click(); }
  });
}
function cineCtl(a) {
  const c = S.cine; if (!c) return;
  if (a === 'close') return closeCine();
  if (a === 'sprev') return sceneNav(-1);
  if (a === 'snext') return sceneNav(1);
  if (a === 'light') { const ks = ['night', 'gold', 'twilight']; c.light = ks[(ks.indexOf(c.light) + 1) % 3]; return drawCine(); }
  if (a === 'simplay') { c.auto = !c.auto; if (c.timer) { clearTimeout(c.timer); c.timer = null; } if (c.auto) stepSim(); else drawCine(); return; }
  if (a === 'simprev') return simOnce(-1);
  if (a === 'simnext') return simOnce(1);
  if (a === 'sayq') return speak(PAIRS[c.pair].q.full);
  if (a === 'says') return speak(PAIRS[c.pair].s.full);
  if (a === 'restart') { c.scene = 0; c.gi = 0; c.gscore = 0; c.qi = 0; c.qscore = 0; c.pair = 0; c.phase = 'parts'; return drawCine(); }
  if (a.startsWith('gbin:')) return gBin(a.slice(5));
  if (a.startsWith('qopt:')) return qAns(+a.slice(5));
}

// ألعاب المعمل
function initGames() {
  const all = [...LAAM.examplesQ.map(([w]) => ({ w, t: 'q' })), ...LAAM.examplesS.map(([w]) => ({ w, t: 's' }))];
  mountSort($('#lu-sort'), shuffle(all).slice(0, 10));
  mountListen($('#lu-listen'), shuffle(all).slice(0, 8));
}
function mountSort(host, items) {
  if (!host) return; let i = 0, score = 0;
  const draw = () => {
    if (i >= items.length) { host.innerHTML = `<div class="lu-win">🎉 أنهيتَ الفرز! نتيجتُك ${toArNum(score)}/${toArNum(items.length)} ⭐</div>`; return; }
    const it = items[i];
    host.innerHTML = `<div class="lu-sortw">${esc(S.teacher ? stripTashkeel(it.w) : it.w)}</div>
      <div class="lu-bins"><button class="lu-bin lu-q" data-b="q">🌙 قمرية</button><button class="lu-bin lu-s" data-b="s">☀️ شمسية</button></div>
      <div class="lu-fb" id="lu-sfb"></div><div class="khint">${toArNum(i + 1)}/${toArNum(items.length)}</div>`;
    host.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => {
      const ok = b.dataset.b === it.t; const fb = $('#lu-sfb', host);
      if (ok) { score++; fb.className = 'lu-fb ok'; fb.textContent = 'أحسنت! ✔️'; } else { fb.className = 'lu-fb bad'; fb.innerHTML = `تأمّل الحرفَ بعد اللامِ 🤔 — الصوابُ: ${it.t === 'q' ? 'قمرية 🌙' : 'شمسية ☀️'}`; }
      speak(it.w); setTimeout(() => { i++; draw(); }, ok ? 650 : 1500);
    });
  };
  draw();
}
function mountListen(host, items) {
  if (!host) return; let i = 0, score = 0;
  const draw = () => {
    if (i >= items.length) { host.innerHTML = `<div class="lu-win">🎧 رائع! ${toArNum(score)}/${toArNum(items.length)} ⭐</div>`; return; }
    const it = items[i];
    host.innerHTML = `<div class="lu-row"><button class="lu-btn" id="lu-lplay">🔊 استمع للكلمة</button></div>
      <div class="lu-bins"><button class="lu-bin lu-q" data-b="q">🌙 قمرية</button><button class="lu-bin lu-s" data-b="s">☀️ شمسية</button></div>
      <div class="lu-fb" id="lu-lfb"></div><div class="khint">${toArNum(i + 1)}/${toArNum(items.length)}</div>`;
    speak(it.w);
    $('#lu-lplay', host).onclick = () => speak(it.w);
    host.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => {
      const ok = b.dataset.b === it.t; const fb = $('#lu-lfb', host);
      if (ok) { score++; fb.className = 'lu-fb ok'; fb.innerHTML = `صحيح! الكلمةُ: <b>${esc(it.w)}</b> ✔️`; } else { fb.className = 'lu-fb bad'; fb.innerHTML = `قريب! الكلمةُ: <b>${esc(it.w)}</b> — لامُها ${it.t === 'q' ? 'قمرية 🌙' : 'شمسية ☀️'}`; }
      setTimeout(() => { i++; draw(); }, ok ? 800 : 1600);
    });
  };
  draw();
}

// الاختبار التقييمي
function renderTestQ() {
  const body = $('#lu-testbody'); if (!body) return;
  const qs = LAAM.assessment;
  $('#lu-prog').textContent = `سؤال ${toArNum(Math.min(S.testIdx + 1, qs.length))}/${toArNum(qs.length)}`;
  $('#lu-score').textContent = toArNum(S.testScore);
  if (S.testIdx >= qs.length) { finishTest(body); return; }
  const [q, opts, , ] = qs[S.testIdx];
  body.innerHTML = `${guide('point', 'happy', esc(q))}<div class="lu-topts">${opts.map((o, i) => `<button class="lu-topt" data-o="${i}">${esc(o)}</button>`).join('')}</div><div class="lu-fb" id="lu-tfb"></div>`;
}
function answerTest(i, btn) {
  const [, , a, why] = LAAM.assessment[S.testIdx];
  document.querySelectorAll('.lu-topt').forEach((b) => { b.disabled = true; });
  const fb = $('#lu-tfb');
  if (i === a) { btn.classList.add('ok'); S.testScore++; fb.className = 'lu-fb ok'; fb.innerHTML = `أحسنت! ✔️ ${esc(why)}`; } else { btn.classList.add('bad'); const r = document.querySelector(`.lu-topt[data-o="${a}"]`); if (r) r.classList.add('ok'); fb.className = 'lu-fb bad'; fb.innerHTML = `لا بأس 🌱 الصوابُ: <b>${esc(LAAM.assessment[S.testIdx][1][a])}</b> — ${esc(why)}`; }
  $('#lu-score').textContent = toArNum(S.testScore);
  const nx = document.createElement('button'); nx.className = 'lu-btn'; nx.textContent = S.testIdx < LAAM.assessment.length - 1 ? 'السؤال التالي ‹' : 'إنهاء الاختبار ✓';
  nx.onclick = () => { S.testIdx++; renderTestQ(); };
  fb.appendChild(document.createElement('br')); fb.appendChild(nx);
}
function finishTest(body) {
  const total = LAAM.assessment.length, pct = Math.round((S.testScore / total) * 100);
  body.innerHTML = `<div class="lu-cert">
    <div class="lu-cert-card">
      <div class="lu-cert-top">🏅 شهادة إتمام</div>
      <p>أتمَّ المتعلّمُ وحدةَ <b>اللام القمرية والشمسية</b></p>
      <div class="lu-cert-score">${toArNum(S.testScore)} / ${toArNum(total)} — ${toArNum(pct)}٪</div>
      <div class="lu-cert-stars">${'⭐'.repeat(Math.max(1, Math.round(pct / 20)))}</div>
      <p class="khint">${pct >= 60 ? 'عملٌ رائعٌ! أنت تُتقنُ الفرقَ بين القمرية والشمسية 🌟' : 'بدايةٌ طيبةٌ! راجِع البطاقاتِ وجرّب مرّةً أخرى 💪'}</p>
    </div>
    <div class="lu-row"><button class="lu-btn" id="lu-again">🔁 إعادة الاختبار</button><button class="lu-btn ghost" data-go="sum">الملخّص وورقة العمل ‹</button></div>
  </div>`;
}

function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
