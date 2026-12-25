// ================================================================
// وحدة «الحروف الهجائية العربية (٢٨ حرفًا)» — تجربة سينمائية للأطفال
// تعتمد على بيانات huruf-data.js كما هي (مشاهد، أشكال، حركات، مدود، مجموعات تشابه).
// الوضع السينمائي: مسرح معتم + إضاءات + شريط تحكم + تنقّل بلوحة المفاتيح.
// تعلّم متعدد الحواس (نطق ar-SA + تتبّع كتابة)، قصّة لكل حرف، حركات ومدود،
// أشكال الحرف، ألعاب، ووضع معلّم. RTL، داكن، متجاوب، Esc للإغلاق.
// ================================================================
import { HURUF } from './huruf-data.js';
import { guideHTML } from './characters.js';
import { CC } from './cinema-controls.js';
import { award as achAward } from './achievements.js';

const CFG = HURUF.module.cinemaDefaults;
const L = HURUF.letters;
const LIGHTS = { 'night-calm': 'ليلي هادئ 🌙', 'warm-gold': 'ذهبي دافئ 🌅', 'twilight': 'شفق 🌆' };
const $ = (s, r = document) => r.querySelector(s);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function toArNum(n) { return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
function stripT(t) { return String(t).replace(/[\u064B-\u0652\u0670ـ]/g, ''); }
function speak(t) { try { const u = new SpeechSynthesisUtterance(stripT(t)); u.lang = CFG.speechLocale || 'ar-SA'; u.rate = 0.8; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }

let S = null;
export function hurufUnitPage() {
  S = { tab: 'stage', teacher: false, cinema: null };
  document.documentElement.classList.add('dashmode', 'immersive');
  $('#app').innerHTML = `<div class="dashpage"><div class="dashin hz">
    <div class="lu-top">
      <a class="lu-x" href="/#learn" data-link title="رجوع (Esc)">✕</a>
      <h1 class="lu-ttl">🔡 ${esc(HURUF.module.title)}</h1>
      <button class="lu-teach" id="hz-teach" title="إخفاء كلمة المثال لاختبار النطق">👨‍🏫 وضع المعلّم</button>
    </div>
    <div class="lu-tabs" id="hz-tabs">
      <button class="lu-tab on" data-tab="stage">🎬 المسرح والحروف</button>
      <button class="lu-tab" data-tab="rules">🧭 القواعد والمجموعات</button>
      <button class="lu-tab" data-tab="games">🎮 الألعاب</button>
    </div>
    <div class="lu-stage" id="hz-body"></div>
  </div></div>`;
  renderTab();
  bindOnce();
}

function renderTab() {
  document.querySelectorAll('#hz-tabs .lu-tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === S.tab));
  const b = $('#hz-body');
  if (S.tab === 'stage') b.innerHTML = tStage();
  else if (S.tab === 'rules') b.innerHTML = tRules();
  else { b.innerHTML = tGames(); initGames(); }
}

// ---------- المسرح: شبكة الحروف ----------
function tStage() {
  return `<div class="lu-card">
    <div class="hz-introrow">${guideHTML({ who: 'ziko', state: 'point', mood: 'happy', text: 'اضغط أيَّ حرفٍ لتدخلَ <b>الوضعَ السينمائي</b> 🎬 وتسمعَه وتراه يُكتب! أو ابدأ العرضَ من أوّلِ حرفٍ.' })}
      <button class="lu-btn hz-cine-all" id="hz-play">🎬 ابدأ العرض السينمائي</button></div>
    <div class="hz-grid">${L.map((x, i) => `<button class="hz-cell" data-cine="${i}" style="--c:${x.lamType === 'moon' ? '#60a5fa' : '#f59e0b'}">
      <span class="hz-g">${esc(x.glyph)}</span><span class="hz-n">${esc(x.name)}</span>${S.teacher ? '' : `<span class="hz-ex">${esc(stripT(x.vowels.fatha.example))}</span>`}</button>`).join('')}</div>
  </div>`;
}

// ---------- القواعد والمجموعات ----------
function tRules() {
  return `<div class="lu-card">
    <h4 class="lu-h">🏅 القواعد الذهبية</h4>
    <div class="hz-rules">${HURUF.goldenRules.map((r) => `<div class="hz-rule"><b>${esc(r.title)}</b><p>${esc(r.summary)}</p></div>`).join('')}</div>
    <h4 class="lu-h">👬 مجموعات الحروف المتشابهة</h4>
    <div class="hz-groups">${HURUF.similarityGroups.map((g) => `<div class="hz-group"><b>${esc(g.title)}</b><div class="hz-glets">${g.letters.map((c) => `<span class="hz-glet">${esc(c)}</span>`).join('')}</div><p>${esc(g.rule)}</p></div>`).join('')}</div>
  </div>`;
}

// ---------- الوضع السينمائي ----------
function openCinema(idx, auto) {
  closeCinema();
  const ov = document.createElement('div'); ov.id = 'hz-cine'; ov.className = 'hzc';
  document.body.appendChild(ov);
  S.cinema = { idx, light: null, show: { vowels: false, forms: false }, zoom: false, auto: false, timer: null, ov };
  drawCinema();
  if (!CC.get().manual) toggleAuto(); // يحترم اختيار المستخدم المحفوظ (يدوي افتراضيًا)
  // أثر إضاءة يتبع المؤشر (يحترم تقليل الحركة)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ov.addEventListener('pointermove', (e) => { const r = ov.getBoundingClientRect(); ov.style.setProperty('--mx', (e.clientX - r.left) + 'px'); ov.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  }
}
function drawCinema() {
  const c = S.cinema; if (!c) return;
  const x = L[c.idx];
  const light = c.light || x.cinemaScene.lightingHint || CFG.defaultLighting;
  const ex = x.vowels.fatha.example;
  c.ov.className = `hzc light-${light}${c.zoom ? ' zoom' : ''}`;
  c.ov.innerHTML = `
    ${CC.arrowsHTML()}${CC.panelHTML()}
    <div class="hzc-scene">
      <button class="hzc-close" data-cc="close" title="إغلاق (Esc)">✕</button>
      <div class="hzc-count">${toArNum(x.order)} / ${toArNum(L.length)}</div>
      <div class="hzc-card" style="--c:${x.lamType === 'moon' ? '#7cc0ff' : '#ffc46b'}">
        <button class="hzc-glyph" data-cc="sayname" title="انطق اسم الحرف">${esc(x.glyph)}<span class="hzc-trace">${esc(x.glyph)}</span></button>
        <div class="hzc-name">${esc(x.name)}</div>
        <div class="hzc-hook">🎬 ${esc(x.cinemaScene.hook)}</div>
        ${S.teacher ? '<div class="hzc-ex hidden">✦ (مخفية للاختبار)</div>' : `<button class="hzc-ex" data-cc="sayex" title="انطق الكلمة">${esc(ex)} 🔊</button>`}
        ${c.show.vowels ? vowelsHTML(x) : ''}
        ${c.show.forms ? formsHTML(x) : ''}
      </div>
      <div class="hzc-cue">${esc(x.cinemaScene.stageCue)}</div>
    </div>
    <div class="hzc-bar">
      <button class="hzc-b" data-cc="prev" title="السابق (→)">⟶</button>
      <button class="hzc-b" data-cc="auto">${c.auto ? '⏸ إيقاف' : '▶ تشغيل تلقائي'}</button>
      <button class="hzc-b" data-cc="sayex2">🔊 نطق</button>
      <button class="hzc-b${c.show.vowels ? ' on' : ''}" data-cc="vowels">◌َ الحركات والمدود</button>
      <button class="hzc-b${c.show.forms ? ' on' : ''}" data-cc="forms">🔠 الأشكال</button>
      <button class="hzc-b${c.zoom ? ' on' : ''}" data-cc="zoom">🔍 تكبير</button>
      <button class="hzc-b" data-cc="light">🎨 ${LIGHTS[light]}</button>
      <button class="hzc-b" data-cc="next" title="التالي (←)">⟵</button>
    </div>`;
  CC.applyVars(c.ov);
}
function vowelsHTML(x) {
  const v = x.vowels, lv = x.longVowels;
  const cell = (label, o) => `<button class="hzc-vc" data-say="${esc(o.example)}"><span class="hzc-vm">${esc(o.mark)}</span><span class="hzc-vl">${label}</span><span class="hzc-ve">${S.teacher ? '—' : esc(o.example)}</span></button>`;
  return `<div class="hzc-vowels"><div class="hzc-vrow"><b>الحركات:</b>${cell('فتحة', v.fatha)}${cell('ضمة', v.damma)}${cell('كسرة', v.kasra)}${cell('سكون', v.sukoon)}</div>
    <div class="hzc-vrow"><b>المدود:</b>${cell('مدّ بالألف', lv.alif)}${cell('مدّ بالواو', lv.waw)}${cell('مدّ بالياء', lv.ya)}</div></div>`;
}
function formsHTML(x) {
  const f = x.forms;
  const cell = (label, g) => `<div class="hzc-fc"><span class="hzc-fg">${esc(g)}</span><span class="hzc-fl">${label}</span></div>`;
  return `<div class="hzc-forms">${cell('منفصل', f.isolated)}${cell('أول الكلمة', f.initial)}${cell('وسط الكلمة', f.medial)}${cell('آخر الكلمة', f.final)}</div>
    ${x.isConnector ? '' : '<p class="hzc-note">⚠️ هذا الحرف لا يتّصل بما بعده.</p>'}`;
}
function cinemaGo(d) { const c = S.cinema; if (!c) return; c.idx = (c.idx + d + L.length) % L.length; if (c.idx === L.length - 1) achAward('huruf', 'cinema', 1, 'وحدة الحروف الهجائية'); drawCinema(); speak(L[c.idx].name); }
function toggleAuto() {
  const c = S.cinema; if (!c) return; c.auto = !c.auto;
  if (c.timer) { clearInterval(c.timer); c.timer = null; }
  if (c.auto) { speak(L[c.idx].vowels.fatha.example); c.timer = setInterval(() => cinemaGo(1), CFG.autoPlayIntervalMs || 4500); }
  CC.get().manual = !c.auto; CC.save(); // مزامنة وضع التقليب المحفوظ
  drawCinema();
}
function closeCinema() { const c = S.cinema; if (c) { if (c.timer) clearInterval(c.timer); CC.stopAuto(); c.ov.remove(); S.cinema = null; } }

// ---------- الألعاب ----------
function tGames() {
  return `<div class="lu-card">
    ${guideHTML({ who: 'ziko', state: 'point', mood: 'happy', text: 'جرّب الألعابَ الثلاثة! 🎮' })}
    <div class="lu-games">
      <div class="lu-game"><h4>🎯 اصطد الحرف بصوته</h4><p class="khint">استمع لاسم الحرف واضغطه.</p><div id="hz-g1"></div></div>
      <div class="lu-game"><h4>🔍 أين يختبئ الحرف؟</h4><p class="khint">أول الكلمة أم وسطها أم آخرها؟</p><div id="hz-g2"></div></div>
      <div class="lu-game"><h4>👬 فرّق بين التوأمين</h4><p class="khint">استمع واختر الحرفَ الصحيحَ من المجموعة.</p><div id="hz-g3"></div></div>
    </div>
  </div>`;
}
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sample(a, n) { return shuffle(a).slice(0, n); }
function fb(host, ok, msg) { const el = $('.lu-fb', host) || Object.assign(document.createElement('div'), { className: 'lu-fb' }); el.className = 'lu-fb ' + (ok ? 'ok' : 'bad'); el.innerHTML = msg; if (!el.parentNode) host.appendChild(el); }

function initGames() { g1(); g2(); g3(); }
function g1() {
  const host = $('#hz-g1'); if (!host) return; const target = L[Math.floor(Math.random() * L.length)];
  const opts = shuffle([target, ...sample(L.filter((x) => x !== target), 3)]);
  host.innerHTML = `<div class="lu-row"><button class="lu-btn" id="hz-g1p">🔊 استمع</button></div><div class="hz-opts">${opts.map((o) => `<button class="hz-opt" data-g="${o.glyph === target.glyph}">${esc(o.glyph)}</button>`).join('')}</div><div class="lu-fb"></div>`;
  speak(target.name); $('#hz-g1p', host).onclick = () => speak(target.name);
  host.querySelectorAll('.hz-opt').forEach((b) => b.onclick = () => { const ok = b.dataset.g === 'true'; fb(host, ok, ok ? `أحسنت! هذا حرفُ «${esc(target.name)}» ✔️` : `قريب! الصوابُ «${esc(target.glyph)} ${esc(target.name)}» 🌱`); if (ok) setTimeout(g1, 1100); });
}
function g2() {
  const host = $('#hz-g2'); if (!host) return;
  const cands = L.filter((x) => x.isConnector); const t = cands[Math.floor(Math.random() * cands.length)];
  const word = stripT(t.vowels.fatha.example); const base = stripT(t.glyph); const idx = word.indexOf(base);
  const pos = idx <= 0 ? 'أول' : idx >= word.length - 1 ? 'آخر' : 'وسط';
  host.innerHTML = `<div class="hz-word">${esc(word)}</div><div class="khint">أين حرفُ «${esc(t.glyph)}»؟</div><div class="hz-opts">${['أول', 'وسط', 'آخر'].map((p) => `<button class="hz-opt sm" data-p="${p}">${p} الكلمة</button>`).join('')}</div><div class="lu-fb"></div>`;
  speak(t.vowels.fatha.example);
  host.querySelectorAll('.hz-opt').forEach((b) => b.onclick = () => { const ok = b.dataset.p === pos; fb(host, ok, ok ? 'صحيح! ✔️' : `الصوابُ: ${pos} الكلمة 🌱`); if (ok) setTimeout(g2, 1100); });
}
function g3() {
  const host = $('#hz-g3'); if (!host) return;
  const groups = HURUF.similarityGroups.filter((g) => g.letters.length >= 2 && g.id !== 'disconnected');
  const grp = groups[Math.floor(Math.random() * groups.length)];
  const target = grp.letters[Math.floor(Math.random() * grp.letters.length)];
  const name = (L.find((x) => x.glyph === target) || {}).name || target;
  host.innerHTML = `<div class="khint">${esc(grp.title)}</div><div class="lu-row"><button class="lu-btn" id="hz-g3p">🔊 استمع</button></div><div class="hz-opts">${shuffle(grp.letters).map((c) => `<button class="hz-opt" data-g="${c === target}">${esc(c)}</button>`).join('')}</div><div class="lu-fb"></div>`;
  speak(name); $('#hz-g3p', host).onclick = () => speak(name);
  host.querySelectorAll('.hz-opt').forEach((b) => b.onclick = () => { const ok = b.dataset.g === 'true'; fb(host, ok, ok ? `أحسنت! «${esc(target)} = ${esc(name)}» ✔️ — ${esc(grp.rule)}` : `قريب! الصوابُ «${esc(target)}» 🌱 — ${esc(grp.rule)}`); if (ok) setTimeout(g3, 1400); });
}

// ---------- أحداث ----------
let bound = false;
function bindOnce() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    if (!S) return;
    const tab = e.target.closest('#hz-tabs .lu-tab'); if (tab) { S.tab = tab.dataset.tab; renderTab(); return; }
    if (e.target.closest('#hz-teach')) { S.teacher = !S.teacher; $('#hz-teach').classList.toggle('on', S.teacher); renderTab(); if (S.cinema) drawCinema(); return; }
    const cell = e.target.closest('[data-cine]'); if (cell) { openCinema(+cell.dataset.cine); speak(L[+cell.dataset.cine].name); return; }
    if (e.target.closest('#hz-play')) { openCinema(0, true); return; }
    const cc = e.target.closest('[data-cc]'); if (cc) { cineAction(cc.dataset.cc); return; }
    const sv = e.target.closest('.hzc [data-say]'); if (sv) { speak(sv.dataset.say); return; }
  });
  addEventListener('keydown', (e) => {
    if (!S) return;
    if (S.cinema) {
      if (e.key === 'Escape') { closeCinema(); }
      else if (e.key === 'ArrowRight') { cinemaGo(-1); } // السابق
      else if (e.key === 'ArrowLeft') { cinemaGo(1); } // التالي
      else if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); speak(L[S.cinema.idx].vowels.fatha.example); }
    } else if (e.key === 'Escape') { const x = $('.lu-x'); if (x) x.click(); }
  });
}
function cineAction(a) {
  const c = S.cinema; if (!c) return;
  if (a === 'automode') return toggleAuto();
  if (CC.handle(a, { overlay: c.ov, onNav: (d) => cinemaGo(d), redraw: drawCinema, interval: CFG.autoPlayIntervalMs })) return;
  if (a === 'close') return closeCinema();
  if (a === 'prev') return cinemaGo(-1);
  if (a === 'next') return cinemaGo(1);
  if (a === 'auto') return toggleAuto();
  if (a === 'sayex' || a === 'sayex2') return speak(L[c.idx].vowels.fatha.example);
  if (a === 'sayname') return speak(L[c.idx].name);
  if (a === 'vowels') { c.show.vowels = !c.show.vowels; return drawCinema(); }
  if (a === 'forms') { c.show.forms = !c.show.forms; return drawCinema(); }
  if (a === 'zoom') { c.zoom = !c.zoom; return drawCinema(); }
  if (a === 'light') { const ks = Object.keys(LIGHTS); const cur = c.light || L[c.idx].cinemaScene.lightingHint || CFG.defaultLighting; c.light = ks[(ks.indexOf(cur) + 1) % ks.length]; return drawCinema(); }
}
