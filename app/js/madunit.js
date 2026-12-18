// ================================================================
// وحدة «حروف المد الطويلة (ا، و، ي)» — تجربة سينمائية متكاملة للأطفال
// كل شيء داخل الوضع السينمائي: القصة، الحروف، الأمثلة، المقارنة،
// اللعبة، الاختبار، والختام. البيانات من mad-data.js كما هي.
// قاعدة تلوين إلزامية: mamdood أحمر، mad أزرق (بشريط امتداد)،
// rest محايد فاتح — مع زر تبديل لإظهار/إخفاء التلوين للاختبار.
// ================================================================
import { MAD } from './mad-data.js';
import { guideHTML } from './characters.js';
import { CC } from './cinema-controls.js';

const CFG = MAD.module.cinemaDefaults;
const V = MAD.vowels;
const $ = (s, r = document) => r.querySelector(s);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function toArNum(n) { return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
function stripT(t) { return String(t).replace(/[\u064B-\u0652\u0670ـ]/g, ''); }
function speak(t) { try { const u = new SpeechSynthesisUtterance(stripT(t)); u.lang = CFG.speechLocale || 'ar-SA'; u.rate = 0.78; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }

// ---- التلوين الإلزامي عبر بناء segments من mamdood + حرف المد ----
function buildSegments(word, mamdood, madGlyph) {
  const i = word.indexOf(mamdood);
  if (i < 0) return [{ t: word, role: 'rest' }];
  const before = word.slice(0, i); let after = word.slice(i + mamdood.length); let mad = '';
  if (after[0] === madGlyph) { mad = madGlyph; after = after.slice(1); }
  return [{ t: before, role: 'rest' }, { t: mamdood, role: 'mamdood' }, { t: mad, role: 'mad' }, { t: after, role: 'rest' }].filter((s) => s.t);
}
function colorWord(word, mamdood, madGlyph) {
  if (!S.color) return `<span class="mseg-off">${esc(word)}</span>`;
  return buildSegments(word, mamdood, madGlyph).map((s) => `<span class="mseg-${s.role}">${esc(s.t)}</span>`).join('');
}
function colorSyl(syl, madGlyph) {
  if (!S.color) return `<span class="mseg-off">${esc(syl)}</span>`;
  const gi = syl.indexOf(madGlyph);
  if (gi > 0 && stripT(syl).includes(madGlyph)) return `<span class="mseg-mamdood">${esc(syl.slice(0, gi))}</span><span class="mseg-mad">${esc(syl.slice(gi))}</span>`;
  return `<span class="mseg-rest">${esc(syl)}</span>`;
}

let S = null;
export function madUnitPage() {
  S = { color: true, cine: null };
  document.documentElement.classList.add('dashmode', 'immersive');
  $('#app').innerHTML = `<div class="dashpage"><div class="dashin lu">
    <div class="lu-top">
      <a class="lu-x" href="/#learn" data-link title="رجوع">✕</a>
      <h1 class="lu-ttl">🎵 ${esc(MAD.module.title)}</h1>
    </div>
    <div class="lu-card">
      ${guide('greet', 'happy', esc(MAD.storyIntro.narrative))}
      <div class="mad-sisters">${V.map((v) => `<div class="mad-sis"><span class="mad-sisg">${esc(v.glyph)}</span><b>${esc(v.name)}</b><span class="mad-sisv">تحبّ ${esc(v.matchingShortVowel.name)}</span></div>`).join('')}</div>
      <div class="lu-row"><button class="lu-btn" id="mad-play">🎬 ابدأ الرحلة السينمائية المتكاملة</button></div>
      <p class="khint">القصة والحروف والأمثلة والألعاب والاختبار… كلها داخل الوضع السينمائي.</p>
    </div>
  </div></div>`;
  bindOnce();
}
const guide = (state, mood, text) => `<div class="lu-guide">${guideHTML({ who: 'ziko', state, mood, text })}</div>`;

// ================= الوضع السينمائي المتكامل =================
const SCENES = [{ k: 'story', n: 'القصة' }, { k: 'letters', n: 'الحروف' }, { k: 'examples', n: 'الأمثلة' }, { k: 'compare', n: 'المقارنة' }, { k: 'game', n: 'اللعبة' }, { k: 'quiz', n: 'الاختبار' }, { k: 'finale', n: 'الختام' }];
function openCine() {
  closeCine();
  const ov = document.createElement('div'); ov.id = 'luc'; document.body.appendChild(ov);
  S.cine = { scene: 0, vi: 0, light: CFG.defaultLighting === 'warm-gold' ? 'gold' : 'night', timer: null, ov,
    gi: 0, gscore: 0, gfb: '', gw: buildGame(), qi: 0, qscore: 0, qfb: '' };
  drawCine();
  if (!CC.get().manual) CC.startAuto(sceneNav, 6000);
}
function buildGame() { // وصّل المد بحركته
  return shuffle(V.map((v) => ({ glyph: v.glyph, name: v.name, correct: v.matchingShortVowel.name })));
}
function drawCine() {
  const c = S.cine; if (!c) return; const sc = SCENES[c.scene];
  c.ov.className = `luc light-${c.light}`;
  c.ov.innerHTML = `
    <button class="luc-close" data-mc="close" title="إغلاق (Esc)">✕</button>
    ${CC.arrowsHTML()}${CC.panelHTML()}
    <div class="luc-dots">${SCENES.map((s, i) => `<span class="luc-dot${i === c.scene ? ' on' : ''}${i < c.scene ? ' done' : ''}"></span>`).join('')}</div>
    <div class="luc-scene">${madScene(sc.k)}</div>
    <div class="luc-bar">
      <button class="luc-b" data-mc="sprev" ${c.scene === 0 ? 'disabled' : ''}>⟶ السابق</button>
      <button class="luc-b" data-mc="color">${S.color ? '🎨 إخفاء التلوين' : '🎨 إظهار التلوين'}</button>
      <span class="luc-scenen">🎬 ${sc.n} · ${toArNum(c.scene + 1)}/${toArNum(SCENES.length)}</span>
      ${CC.autoBtn()}
      <button class="luc-b" data-mc="light">💡 ${c.light === 'night' ? 'ليلي' : c.light === 'gold' ? 'ذهبي' : 'شفق'}</button>
      <button class="luc-b" data-mc="snext">${c.scene < SCENES.length - 1 ? 'التالي ⟵' : 'إغلاق ✕'}</button>
    </div>`;
  CC.applyVars(c.ov);
}
const CCTX = () => ({ overlay: S.cine.ov, onNav: sceneNav, redraw: drawCine, interval: 6000 });
function madScene(k) {
  const c = S.cine;
  if (k === 'story') return `<div class="luc-inner">${guide('greet', 'happy', esc(MAD.storyIntro.narrative))}
    <h4 class="lu-h">🏅 القواعد الذهبية</h4><div class="mad-rules">${MAD.goldenRules.map((r) => `<div class="mad-rule"><b>${esc(r.title)}</b><p>${esc(r.summary)}</p></div>`).join('')}</div>
    <p class="luc-hint">اضغط «التالي» لتتعرّف على الأخوات الثلاث 🎬</p></div>`;
  if (k === 'letters') { const v = V[c.vi], m = v.matchingShortVowel;
    return `<div class="luc-inner luc-mid">
      <div class="mad-tag">${esc(v.name)}</div>
      <div class="mad-bigglyph">${esc(v.glyph)}<span class="mad-bar"></span></div>
      <div class="mad-morph"><button class="mad-say" data-mc="saysh">${esc(m.shortSample)}</button><span class="mad-arrow">⟵ يمتدّ</span><button class="mad-say long" data-mc="saylong">${esc(m.longSample)} 🔊</button></div>
      <div class="mad-hook">🎬 ${esc(v.cinemaScene.hook)}</div>
      <ul class="mad-cond">${v.conditions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="luc-simbar"><button class="luc-b" data-mc="vprev">⟶</button><span class="luc-scenen">${toArNum(c.vi + 1)}/${toArNum(V.length)}</span><button class="luc-b" data-mc="vnext">⟵</button></div></div>`; }
  if (k === 'examples') { const v = V[c.vi];
    return `<div class="luc-inner">
      <div class="mad-legend"><span class="mseg-mamdood">الممدود</span> <span class="mseg-mad">حرف المد</span> <span class="mseg-rest">الباقي</span></div>
      <div class="mad-exlist">${v.examples.map((ex) => `<div class="mad-exc">
        <div class="mad-exw">${colorWord(ex.word, ex.mamdood, v.glyph)} <button class="mad-say sm" data-say="${esc(ex.word)}">🔊</button></div>
        <div class="mad-syl">${ex.syllables.map((s) => `<span class="mad-sylc">${colorSyl(s, v.glyph)}</span>`).join('<i>·</i>')}</div>
        <div class="mad-mean">${esc(ex.meaning)}</div></div>`).join('')}</div>
      <div class="luc-simbar"><button class="luc-b" data-mc="vprev">⟶ ${esc(V[(c.vi + V.length - 1) % V.length].name)}</button><span class="luc-scenen">${esc(v.name)}</span><button class="luc-b" data-mc="vnext">${esc(V[(c.vi + 1) % V.length].name)} ⟵</button></div></div>`; }
  if (k === 'compare') return `<div class="luc-inner luc-mid">${guide('point', 'happy', 'الحركة القصيرة نبضةٌ سريعةٌ، والمدّ امتدادٌ مضاعف! قارِن:')}
    <div class="mad-cmp">${MAD.comparisons.map((cm) => `<div class="mad-cmprow"><button class="mad-say" data-say="${esc(cm.pair[0])}">${esc(cm.pair[0])}</button><span class="mad-arrow">⟵</span><button class="mad-say long" data-say="${esc(cm.pair[1])}">${esc(cm.pair[1])} 🔊</button><p>${esc(cm.tip)}</p></div>`).join('')}</div>
    <h4 class="lu-h">⚠️ انتبه للفخاخ</h4><div class="mad-pits">${MAD.commonPitfalls.map((pp) => `<div class="mad-pit"><b>${esc(pp.title)}</b><span>${pp.examples.map((e) => esc(e)).join('، ')}</span><p>${esc(pp.explanation)}</p></div>`).join('')}</div></div>`;
  if (k === 'game') { if (c.gi >= c.gw.length) return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', `أحسنت! وصّلت ${toArNum(c.gscore)}/${toArNum(c.gw.length)} ⭐`)}<p class="luc-hint">اضغط «التالي» للاختبار 📝</p></div>`;
    const it = c.gw[c.gi]; return `<div class="luc-inner luc-mid">${guide('point', 'happy', 'وصّل حرفَ المدِّ بحركتِه الصديقة:')}
      <div class="mad-bigglyph sm">${esc(it.glyph)}<span class="mad-bar"></span></div>
      <div class="luc-qopts">${shuffle(['الفتحة', 'الضمة', 'الكسرة']).map((o) => `<button class="luc-qopt" data-mc="gpick:${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="luc-qfb">${c.gfb}</div><p class="luc-hint">${toArNum(c.gi + 1)}/${toArNum(c.gw.length)} · ⭐ ${toArNum(c.gscore)}</p></div>`; }
  if (k === 'quiz') { const Q = MAD.quizBank; if (c.qi >= Q.length) return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', `تمّ الاختبار! ${toArNum(c.qscore)}/${toArNum(Q.length)} ⭐`)}<p class="luc-hint">اضغط «التالي» للختام 🏅</p></div>`;
    const q = Q[c.qi]; return `<div class="luc-inner luc-mid">${guide('point', 'happy', `هل في كلمة «${esc(q.word)}» مدٌّ طويل؟`)}
      <div class="mad-qword">${esc(q.word)} <button class="mad-say sm" data-say="${esc(q.word)}">🔊</button></div>
      <div class="luc-qopts row"><button class="luc-qopt" data-mc="qans:1">نعم ✅ مدّ طويل</button><button class="luc-qopt" data-mc="qans:0">لا ❌ ليس مدًّا</button></div>
      <div class="luc-qfb">${c.qfb}</div><p class="luc-hint">سؤال ${toArNum(c.qi + 1)}/${toArNum(Q.length)} · ⭐ ${toArNum(c.qscore)}</p></div>`; }
  const total = c.gw.length + MAD.quizBank.length, score = c.gscore + c.qscore, pct = Math.round((score / total) * 100);
  return `<div class="luc-inner luc-mid">${guide('celebrate', 'love', 'أتممتَ رحلةَ المدودِ كاملةً! 🎉')}
    <div class="luc-cert2"><div class="luc-cert-top">🏅 شهادة إتمام — حروف المد الطويلة</div><div class="luc-cert-score">${toArNum(score)} / ${toArNum(total)} — ${toArNum(pct)}٪</div><div class="lu-cert-stars">${'⭐'.repeat(Math.max(1, Math.round(pct / 20)))}</div><p class="luc-hint">${pct >= 60 ? 'رائع! تمدّ الصوتَ كالمحترفين 🌟' : 'أعِد الرحلةَ لتتقنَ المدَّ أكثر 💪'}</p></div>
    <div class="luc-simbar"><button class="luc-b" data-mc="restart">🔁 إعادة</button></div></div>`;
}
function sceneNav(d) { const c = S.cine; if (!c) return; if (c.timer) { clearTimeout(c.timer); c.timer = null; } const n = c.scene + d; if (n >= SCENES.length) return closeCine(); if (n < 0) return; c.scene = n; c.vi = 0; c.gfb = ''; c.qfb = ''; drawCine(); }
function vNav(d) { const c = S.cine; c.vi = (c.vi + d + V.length) % V.length; drawCine(); speak(V[c.vi].matchingShortVowel.longSample); }
function gPick(ans) { const c = S.cine; const it = c.gw[c.gi]; const ok = ans === it.correct; if (ok) c.gscore++; speak(it.matchingShortVowel ? it.matchingShortVowel.longSample : it.glyph); c.gfb = ok ? '<span class="ok">أحسنت! ✔️</span>' : `<span class="bad">الصوابُ: ${esc(it.correct)}</span>`; drawCine(); setTimeout(() => { if (S.cine) { S.cine.gi++; S.cine.gfb = ''; drawCine(); } }, ok ? 1000 : 1600); }
function qAns(ans) { const c = S.cine; const q = MAD.quizBank[c.qi]; const ok = (ans === 1) === q.hasMad; if (ok) c.qscore++; c.qfb = (ok ? '<span class="ok">أحسنت! ✔️ </span>' : '<span class="bad">لا بأس 🌱 </span>') + esc(q.reason); document.querySelectorAll('.luc-qopt').forEach((b) => { b.disabled = true; }); drawCine(); setTimeout(() => { if (S.cine) { S.cine.qi++; S.cine.qfb = ''; drawCine(); } }, 2000); }
function closeCine() { const c = S.cine; if (c) { if (c.timer) clearTimeout(c.timer); CC.stopAuto(); c.ov.remove(); S.cine = null; } }

function madCtl(a) {
  const c = S.cine; if (!c) return;
  if (a === 'close') return closeCine();
  if (a === 'sprev') return sceneNav(-1);
  if (a === 'snext') return sceneNav(1);
  if (a === 'color') { S.color = !S.color; return drawCine(); }
  if (a === 'light') { const ks = ['night', 'gold', 'twilight']; c.light = ks[(ks.indexOf(c.light) + 1) % 3]; return drawCine(); }
  if (a === 'vprev') return vNav(-1);
  if (a === 'vnext') return vNav(1);
  if (a === 'saysh') return speak(V[c.vi].matchingShortVowel.shortSample);
  if (a === 'saylong') return speak(V[c.vi].matchingShortVowel.longSample);
  if (a === 'restart') { Object.assign(c, { scene: 0, vi: 0, gi: 0, gscore: 0, qi: 0, qscore: 0, gfb: '', qfb: '', gw: buildGame() }); return drawCine(); }
  if (a.startsWith('gpick:')) return gPick(a.slice(6));
  if (a.startsWith('qans:')) return qAns(+a.slice(5));
}

function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
let bound = false;
function bindOnce() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!S) return;
    if (e.target.closest('#mad-play')) { openCine(); return; }
    const say = e.target.closest('.luc [data-say]'); if (say) { speak(say.dataset.say); return; }
    const cc = e.target.closest('[data-cc]'); if (cc && S.cine) { CC.handle(cc.dataset.cc, CCTX()); return; }
    const mc = e.target.closest('[data-mc]'); if (mc) { madCtl(mc.dataset.mc); return; }
  });
  addEventListener('keydown', (e) => {
    if (!S || !S.cine) { if (e.key === 'Escape' && S) { const x = $('.lu-x'); if (x) x.click(); } return; }
    if (e.key === 'Escape') closeCine(); else if (e.key === 'ArrowRight') sceneNav(-1); else if (e.key === 'ArrowLeft') sceneNav(1);
    else if (e.key === ' ') { e.preventDefault(); const k = SCENES[S.cine.scene].k; if (k === 'letters' || k === 'examples') speak(V[S.cine.vi].matchingShortVowel.longSample); }
  });
}
