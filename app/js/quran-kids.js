// ================================================================
// واجهة «تحفيظ القرآن الكريم» التفاعلية للأطفال
// أربعة أنماط: مسار الخطوات 🗺️ · الستار السحري 🪄 · ورشة الأجزاء 🧩 · الورد اليومي 📅
// + عرض سينمائي 🎬 بلوحة التحكم المشتركة · وضع المعلّم 🎓 · دليل الطرق 🎓
// الوضع الداكن محفوظ، متجاوب، وكل اختيارات المستخدم والمعلّم تُحفظ في localStorage.
// النصوص تُجلب من alquran.cloud (تُعاد من quran.js).
// ================================================================
import { esc, toAr } from './ui.js';
import { guideHTML } from './characters.js';
import { CC } from './cinema-controls.js';
import { fetchSurah, QURAN_SURAHS, QURAN_METHODS, quranLegacyPage } from './quran.js';

const app = document.getElementById('app');
const PKEY = 'imt_quran_prog_v1';   // تقدّم الطفل: النجوم والحالة لكل آية
const TKEY = 'imt_quran_teacher_v1'; // محتوى المعلّم المخصّص لكل سورة
const MODES = [['path', '🗺️', 'مسار الخطوات'], ['curtain', '🪄', 'الستار السحري'], ['puzzle', '🧩', 'ورشة الأجزاء'], ['daily', '📅', 'الورد اليومي']];

let S = null;
let curAudio = null;

// ---------- التخزين المحلي ----------
function loadJSON(k, def) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : def; } catch { return def; } }
function saveProg() { try { localStorage.setItem(PKEY, JSON.stringify(S.prog)); } catch { /* تجاهل */ } }
function saveTeacher() { try { localStorage.setItem(TKEY, JSON.stringify(S.tstore)); } catch { /* تجاهل */ } }
function addStars(n) { S.prog.stars = (S.prog.stars || 0) + n; saveProg(); }

// ---------- دمج آيات المعلّم ----------
function teacherFor(sn) { return (S.tstore[sn] = S.tstore[sn] || { add: [], edit: {}, del: [] }); }
function getAyat(sn) {
  const t = teacherFor(sn);
  const base = (S.raw || []).filter((a) => !t.del.includes(a.num)).map((a) => ({ ...a, ...(t.edit[a.num] || {}) }));
  const custom = t.add.map((a) => ({ ...a }));
  return [...base, ...custom].sort((x, y) => x.num - y.num);
}
// تقطيع الآية إلى قطع بازل (كلمتان لكل قطعة) ما لم يحدّدها المعلّم
function chunksOf(ay) {
  if (ay.chunks && ay.chunks.length) return ay.chunks;
  const w = String(ay.text).split(/\s+/).filter(Boolean); const out = [];
  for (let i = 0; i < w.length; i += 2) out.push(w.slice(i, i + 2).join(' '));
  return out;
}
function stripTashkeel(t) { return String(t).replace(/[\u064B-\u0652\u0670]/g, ''); }

// ---------- الصوت ----------
function stopAudio() { if (curAudio) { try { curAudio.pause(); } catch { /* تجاهل */ } curAudio = null; } }
function playSrc(src, onEnd) { stopAudio(); if (!src) { if (onEnd) onEnd(); return null; } const a = new Audio(src); curAudio = a; if (onEnd) a.onended = onEnd; a.play().catch(() => { if (onEnd) onEnd(); }); return a; }
function speakText(t) { try { const u = new SpeechSynthesisUtterance(stripTashkeel(t)); u.lang = 'ar-SA'; u.rate = 0.8; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }
// استماع لآية: التلاوة إن وُجدت، وإلا نطق آلي
function listen(ay, onEnd) { if (ay.audio) playSrc(ay.audio, onEnd); else { speakText(ay.text); if (onEnd) setTimeout(onEnd, 1500); } }

// ================= الصفحة =================
export function quranPage() {
  if (!document.getElementById('amiriq')) { const l = document.createElement('link'); l.id = 'amiriq'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap'; document.head.appendChild(l); }
  document.documentElement.classList.add('dashmode', 'immersive');
  S = { sn: QURAN_SURAHS[0][0], ai: 0, mode: 'path', raw: [], prog: loadJSON(PKEY, { stars: 0, status: {}, listen: {} }), tstore: loadJSON(TKEY, {}), teacher: false, cine: null, station: 0 };
  render();
  loadSurah(S.sn);
  bindOnce();
}
function surahName(sn) { const s = QURAN_SURAHS.find((x) => x[0] === sn); return s ? s[1] : ''; }
const guide = (state, mood, text) => `<div class="qk-guide">${guideHTML({ who: 'ziko', state, mood, text })}</div>`;

function render() {
  const opts = QURAN_SURAHS.map(([n, nm, c]) => `<option value="${n}"${n === S.sn ? ' selected' : ''}>${esc(nm)} — ${toAr(c)} آيات</option>`).join('');
  app.innerHTML = `<div class="dashpage"><div class="dashin qk">
    <div class="qk-top">
      <a class="qk-x" href="/#learn" data-link title="رجوع">✕</a>
      <h1 class="qk-ttl">🕌 تحفيظ القرآن الكريم</h1>
      <div class="qk-topbtns">
        <button class="qk-mini" id="qk-guideb" title="دليل المعلّم والطرق">🎓 الطرق</button>
        <button class="qk-mini" id="qk-legacy" title="العرض النصي الأصلي">📖 النصي</button>
      </div>
    </div>
    <div class="qk-pick">
      <label>السورة <select id="qk-surah" class="qk-sel">${opts}</select></label>
      <label>الآية <select id="qk-aya" class="qk-sel"></select></label>
      <button class="qk-cineb" id="qk-cine">🎬 العرض السينمائي</button>
    </div>
    <div class="qk-tabs">${MODES.map(([k, e, n]) => `<button class="qk-tab${k === S.mode ? ' on' : ''}" data-mode="${k}"><span>${e}</span>${esc(n)}</button>`).join('')}</div>
    <div class="qk-stage" id="qk-stage"><div class="qk-load">جارٍ تحميل الآيات…</div></div>
    <button class="qk-fab" id="qk-teachfab" title="وضع المعلّم">🎓 وضع المعلّم</button>
  </div></div>`;
}

async function loadSurah(sn) {
  const stage = document.getElementById('qk-stage'); if (stage) stage.innerHTML = '<div class="qk-load">جارٍ تحميل الآيات…</div>';
  try { S.raw = await fetchSurah(sn); S.sn = sn; S.ai = 0; fillAyaSel(); drawStage(); }
  catch { if (stage) stage.innerHTML = `<div class="qk-err">تعذّر تحميل الآيات الآن — تأكّد من الاتصال.<br><button class="qk-mini" id="qk-retry">إعادة المحاولة</button></div>`; const r = document.getElementById('qk-retry'); if (r) r.onclick = () => loadSurah(sn); }
}
function fillAyaSel() {
  const sel = document.getElementById('qk-aya'); if (!sel) return;
  sel.innerHTML = getAyat(S.sn).map((a, i) => `<option value="${i}"${i === S.ai ? ' selected' : ''}>${toAr(a.num)}</option>`).join('');
}
function curAya() { const a = getAyat(S.sn); return a[Math.min(S.ai, a.length - 1)] || a[0]; }

// ================= توزيع رسم الأنماط =================
function drawStage() {
  const stage = document.getElementById('qk-stage'); if (!stage) return;
  document.querySelectorAll('.qk-tab').forEach((b) => b.classList.toggle('on', b.dataset.mode === S.mode));
  if (S.mode === 'path') stage.innerHTML = viewPath();
  else if (S.mode === 'curtain') stage.innerHTML = viewCurtain();
  else if (S.mode === 'puzzle') stage.innerHTML = viewPuzzle();
  else stage.innerHTML = viewDaily();
}

// ---------- 1) مسار الخطوات ----------
const STATIONS = [['🎧', 'اسمع الآية'], ['🗣️', 'كرّر الآية'], ['💡', 'افهم الآية'], ['🙈', 'اخفِ الكلمات'], ['⭐', 'سمّع واجمع النجوم']];
function viewPath() {
  const ay = curAya(); const done = (S.prog.status[S.sn] || {})[ay.num] || 0;
  const st = S.station;
  const dots = STATIONS.map((s, i) => `<button class="qk-station${i === st ? ' on' : ''}${i < st ? ' done' : ''}" data-st="${i}"><span class="qk-stnum">${toAr(i + 1)}</span><span class="qk-stic">${s[0]}</span><span class="qk-stname">${esc(s[1])}</span></button>`).join('<i class="qk-stline"></i>');
  return `${guide('greet', 'happy', `أنت بطل! لنحفظ آية ${toAr(ay.num)} من سورة ${esc(surahName(S.sn))} خطوة خطوة 🌟`)}
    <div class="qk-path">${dots}</div>
    <div class="qk-stbody">${stationBody(st, ay)}</div>`;
}
function stationBody(st, ay) {
  const listenN = (S.prog.listen[S.sn] || {})[ay.num] || 0;
  if (st === 0) return `<div class="qk-card"><p class="qkc-aya">${esc(ay.text)} <span class="qk-num">${toAr(ay.num)}</span></p>
    <div class="qk-row"><button class="qk-big" data-act="listen">🎧 اسمع الآية</button></div>
    <p class="qk-hint">عدد مرّات الاستماع: <b>${toAr(listenN)}</b> — كرّر السماع جيدًا 👂</p></div>`;
  if (st === 1) return `<div class="qk-card"><p class="qkc-aya">${esc(ay.text)} <span class="qk-num">${toAr(ay.num)}</span></p>
    <div class="qk-row">${[3, 5, 10].map((n) => `<button class="qk-big rep" data-rep="${n}">🔁 ${toAr(n)} مرّات</button>`).join('')}</div>
    <div class="qk-repbar" id="qk-repbar"></div></div>`;
  if (st === 2) return `<div class="qk-card"><p class="qkc-aya">${esc(ay.text)} <span class="qk-num">${toAr(ay.num)}</span></p>
    <div class="qk-understand"><span class="qk-bigemoji">💡</span><p class="qk-taf">${esc(ay.tafsir || 'تأمّل معاني الآية وما ترشد إليه.')}</p></div></div>`;
  if (st === 3) return `<div class="qk-card"><p class="qkc-aya hidewords" id="qk-hidep">${wordSpans(ay)}</p>
    <div class="qk-row"><button class="qk-big" data-act="rehide">🙈 أخفِ كلمات أخرى</button><button class="qk-big ghost" data-act="revealall">👁️ اكشف الكل</button></div>
    <p class="qk-hint">انقر على الكلمة المخفيّة لتكشفها.</p></div>`;
  return `<div class="qk-card"><p class="qkc-aya">${esc(ay.text)} <span class="qk-num">${toAr(ay.num)}</span></p>
    <div class="qk-row"><button class="qk-big rec" data-act="record">🎤 سجّل تسميعك</button><button class="qk-big star" data-act="award">⭐ أتقنت الآية</button></div>
    <p class="qk-hint" id="qk-recst">نجومك: ${'⭐'.repeat(Math.min(5, (S.prog.status[S.sn] || {})[ay.num] || 0)) || '—'}</p></div>`;
}
function wordSpans(ay) {
  const words = String(ay.text).split(/\s+/);
  const hide = new Set(); const n = Math.max(1, Math.round(words.length * 0.35));
  const idx = [...words.keys()]; for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  idx.slice(0, n).forEach((i) => hide.add(i));
  return words.map((w, i) => hide.has(i) ? `<span class="qk-hw" data-hw>${esc(w)}</span>` : `<span>${esc(w)}</span>`).join(' ') + ` <span class="qk-num">${toAr(ay.num)}</span>`;
}

// ---------- 2) الستار السحري ----------
function viewCurtain() {
  const ay = curAya();
  return `${guide('point', 'happy', 'غطِّ الكلمات ثم حاول تذكّرها، وانقر الستار ليختفي سحريًا 🪄')}
    <div class="qk-curtain">
      <div class="qk-crow"><button class="qk-mini" data-act="cover1">🙈 غطِّ كلمة</button><button class="qk-mini" data-act="coverall">🎭 غطِّ الآية</button><button class="qk-mini" data-act="revealall">👁️ اكشف الكل</button></div>
      <div class="qk-card big"><p class="qkc-aya" id="qk-curp">${wordSpansPlain(ay)}</p></div>
      <div class="qk-waves" id="qk-waves">${'<i></i>'.repeat(9)}</div>
      <div class="qk-repbig">${[3, 5, 10].map((n) => `<button class="qk-big rep" data-rep="${n}">🔁 ${toAr(n)}</button>`).join('')}</div>
      <div class="qk-stars" id="qk-cstars"></div>
    </div>`;
}
function wordSpansPlain(ay) { return String(ay.text).split(/\s+/).map((w) => `<span class="qk-w">${esc(w)}</span>`).join(' ') + ` <span class="qk-num">${toAr(ay.num)}</span>`; }

// ---------- 3) ورشة الأجزاء (البازل) ----------
const PCOLORS = ['#22c55e', '#eab308', '#f97316', '#a855f7', '#38bdf8', '#ef4444'];
function viewPuzzle() {
  const ay = curAya(); const chunks = chunksOf(ay);
  const order = [...chunks.keys()]; for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  S.puzzle = { chunks, placed: [], bank: order };
  return `${guide('point', 'happy', 'ركّب الآية بالترتيب الصحيح! انقر القطعة لتسمعها وتستقرّ مكانها 🧩')}
    <div class="qk-puzzle">
      <div class="qk-slots" id="qk-slots">${chunks.map((_, i) => `<span class="qk-slot" data-slot="${i}">${toAr(i + 1)}</span>`).join('')}</div>
      <div class="qk-bank" id="qk-bank">${order.map((ci) => `<button class="qk-piece" style="--pc:${PCOLORS[ci % PCOLORS.length]}" data-piece="${ci}">${esc(chunks[ci])} 🔊</button>`).join('')}</div>
      <p class="qk-hint" id="qk-pzmsg">القطع التالية: ${toAr(chunks.length)}</p>
    </div>`;
}

// ---------- 4) الورد اليومي ----------
function viewDaily() {
  const ayat = getAyat(S.sn); const stt = S.prog.status[S.sn] || {};
  const todayN = Math.min(5, ayat.length); const today = ayat.slice(0, todayN); const rev = ayat.slice(todayN, todayN + 6);
  const mastered = today.filter((a) => (stt[a.num] || 0) >= 3).length;
  const left = Math.max(0, todayN - mastered);
  const card = (a, review) => `<div class="qk-ditem" data-aya="${a.num}">
      <p class="qkc-aya sm">${esc(a.text)} <span class="qk-num">${toAr(a.num)}</span></p>
      <div class="qk-drow">
        <button class="qk-mini" data-act="dlisten" data-num="${a.num}">🔊</button>
        <button class="qk-mini" data-act="drep" data-num="${a.num}">🔁</button>
        ${review ? `<button class="qk-mini" data-act="drecord" data-num="${a.num}">🎤 سجّل</button>` : ''}
        <span class="qk-rate" data-num="${a.num}">${[1, 2, 3].map((v) => `<button class="qk-star${(stt[a.num] || 0) >= v ? ' on' : ''}" data-rate="${v}" data-num="${a.num}">⭐</button>`).join('')}</span>
        <span class="qk-state ${stateClass(stt[a.num] || 0)}">${stateLabel(stt[a.num] || 0)}</span>
      </div></div>`;
  return `${guide('celebrate', 'love', left > 0 ? `باقٍ ${toAr(left)} آية لفتح كنز اليوم! 🏆` : 'أتممتَ ورد اليوم! كنزك مفتوح 🎁')}
    <div class="qk-reward"><div class="qk-rewfill" style="width:${todayN ? Math.round((mastered / todayN) * 100) : 0}%"></div><span>⭐ ${toAr(S.prog.stars || 0)} نجمة</span></div>
    <div class="qk-daily">
      <section class="qk-dcol"><h3>🌟 ورد اليوم</h3>${today.map((a) => card(a, false)).join('') || '<p class="qk-hint">لا آيات.</p>'}</section>
      <section class="qk-dcol rev"><h3>🔄 مراجعة الأمس</h3>${rev.map((a) => card(a, true)).join('') || '<p class="qk-hint">لا مراجعة بعد — تقدّم في الحفظ أولًا.</p>'}</section>
    </div>`;
}
function stateClass(v) { return v >= 3 ? 'good' : v >= 1 ? 'review' : 'none'; }
function stateLabel(v) { return v >= 3 ? 'متقن' : v >= 1 ? 'يحتاج مراجعة' : 'لم يُحفظ'; }
function setStatus(num, v) { const m = (S.prog.status[S.sn] = S.prog.status[S.sn] || {}); m[num] = v; saveProg(); }

// ================= السينما (بلوحة التحكم المشتركة) =================
function openCine() {
  const ayat = getAyat(S.sn); if (!ayat.length) return;
  closeCine();
  const ov = document.createElement('div'); ov.id = 'qkcine'; ov.className = 'luc'; document.body.appendChild(ov);
  S.cine = { i: S.ai || 0, ayat, light: 'night', taf: false, ov };
  drawCine();
}
function drawCine() {
  const c = S.cine; if (!c) return; const a = c.ayat[c.i];
  c.ov.className = `luc light-${c.light}`;
  c.ov.innerHTML = `
    <button class="luc-close" data-qc="close" title="إغلاق (Esc)">✕</button>
    ${CC.arrowsHTML()}${CC.panelHTML()}
    <div class="luc-scene"><div class="luc-mid">
      <div class="qkc-top">سورة ${esc(surahName(S.sn))} · آية ${toAr(a.num)}</div>
      <div class="qkc-card"><p class="qkc-aya big">${esc(a.text)} <span class="qk-num">${toAr(a.num)}</span></p>
        ${a.tafsir ? `<button class="qk-mini" data-qc="taf">📖 التفسير</button>${c.taf ? `<p class="qk-taf show">${esc(a.tafsir)}</p>` : ''}` : ''}
      </div>
    </div></div>
    <div class="luc-bar">
      <button class="luc-b" data-qc="prev" ${c.i === 0 ? 'disabled' : ''}>⟶ السابقة</button>
      <button class="luc-b" data-qc="listen">🔊 استماع</button>
      <span class="luc-scenen">${toAr(c.i + 1)} / ${toAr(c.ayat.length)}</span>
      ${CC.autoBtn()}
      <button class="luc-b" data-qc="light">💡 ${c.light === 'night' ? 'ليلي' : c.light === 'gold' ? 'ذهبي' : 'شفق'}</button>
      <button class="luc-b" data-qc="next" ${c.i === c.ayat.length - 1 ? 'disabled' : ''}>التالية ⟵</button>
    </div>`;
  CC.applyVars(c.ov);
}
function cineNav(d) { const c = S.cine; if (!c) return; const j = c.i + d; if (j < 0 || j >= c.ayat.length) return; c.i = j; c.taf = false; drawCine(); }
const CCTX = () => ({ overlay: S.cine.ov, onNav: cineNav, redraw: drawCine, interval: 6000 });
function closeCine() { if (S.cine) { CC.stopAuto(); stopAudio(); S.cine.ov.remove(); S.cine = null; } }

// ================= وضع المعلّم =================
function openTeachGuide() {
  const ov = document.createElement('div'); ov.id = 'qkmodal'; ov.className = 'qk-modal'; document.body.appendChild(ov);
  ov.innerHTML = `<div class="qk-mbox"><div class="qk-mh"><h3>🎓 دليل المعلّم: أحدث طرق التحفيظ</h3><button class="qk-mx" data-act="closemodal">✕</button></div>
    <div class="qk-methods">${QURAN_METHODS.map(([e, t, d]) => `<article class="qk-method"><span>${e}</span><h4>${esc(t)}</h4><p>${esc(d)}</p></article>`).join('')}</div></div>`;
}
function openTeacherPanel() {
  S.teacher = true;
  const ov = document.createElement('div'); ov.id = 'qkteach'; ov.className = 'qk-modal'; document.body.appendChild(ov);
  drawTeacher();
}
function closeTeacher() { S.teacher = false; S.tform = null; const el = document.getElementById('qkteach'); if (el) el.remove(); }
function drawTeacher() {
  const el = document.getElementById('qkteach'); if (!el) return;
  const ayat = getAyat(S.sn); const t = teacherFor(S.sn);
  el.innerHTML = `<div class="qk-mbox"><div class="qk-mh"><h3>🎓 وضع المعلّم — سورة ${esc(surahName(S.sn))}</h3><button class="qk-mx" data-act="tclose">✕</button></div>
    <div class="qk-ttools"><button class="qk-mini add" data-act="tadd">➕ إضافة آية</button><button class="qk-mini" data-act="texport">⬇️ تصدير</button><label class="qk-mini imp">⬆️ استيراد<input type="file" id="qk-timport" accept="application/json" hidden></label><button class="qk-mini danger" data-act="treset">↩️ استعادة الأصل</button></div>
    <div class="qk-tlist">${ayat.map((a) => `<div class="qk-titem"><span class="qkc-aya sm">${esc(a.text)} <span class="qk-num">${toAr(a.num)}</span></span>${isCustom(a.num) ? '<span class="qk-badge">مُضاف</span>' : ''}<span class="qk-ted"><button class="qk-mini" data-act="tedit" data-num="${a.num}">✏️</button><button class="qk-mini danger" data-act="tdel" data-num="${a.num}">🗑</button></span></div>`).join('')}</div>
    ${S.tform ? teachForm() : ''}</div>`;
}
function isCustom(num) { return teacherFor(S.sn).add.some((a) => a.num === num); }
function teachForm() {
  const d = S.tform.data;
  return `<div class="qk-form"><h4>${S.tform.id ? '✏️ تعديل آية' : '➕ إضافة آية'}</h4>
    <label>رقم الآية<input class="qk-i" id="tf-num" type="number" value="${d.num || ''}"></label>
    <label>نص الآية<textarea class="qk-i" id="tf-text" rows="2">${esc(d.text || '')}</textarea></label>
    <label>التفسير الميسّر (بكلمات بسيطة للطفل)<textarea class="qk-i" id="tf-taf" rows="2">${esc(d.tafsir || '')}</textarea></label>
    <label>مقاطع البازل (افصل بـ «|» — اتركه فارغًا للتقسيم التلقائي)<input class="qk-i" id="tf-chunks" value="${esc((d.chunks || []).join(' | '))}"></label>
    <div class="qk-frow"><button class="qk-big" data-act="tsave">💾 حفظ</button><button class="qk-big ghost" data-act="tcancel">إلغاء</button></div></div>`;
}
function openForm(num) {
  let data = { num: '', text: '', tafsir: '', chunks: [] };
  if (num != null) { const a = getAyat(S.sn).find((x) => x.num === num); if (a) data = { num: a.num, text: a.text, tafsir: a.tafsir || '', chunks: a.chunks || [] }; }
  S.tform = { id: num != null ? num : null, data }; drawTeacher();
}
function saveForm() {
  const g = (id) => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
  const num = +g('tf-num'), text = g('tf-text'); if (!num || !text) { const e = document.getElementById('tf-text'); if (e) e.style.borderColor = '#ff6b6b'; return; }
  const chunks = g('tf-chunks').split('|').map((s) => s.trim()).filter(Boolean);
  const rec = { num, text, tafsir: g('tf-taf'), chunks, audio: '' };
  const t = teacherFor(S.sn);
  if (S.tform.id != null && !isCustom(S.tform.id)) { t.edit[S.tform.id] = { text: rec.text, tafsir: rec.tafsir, chunks: rec.chunks }; }
  else { const i = t.add.findIndex((a) => a.num === (S.tform.id != null ? S.tform.id : num)); if (i >= 0) t.add[i] = rec; else t.add.push(rec); }
  saveTeacher(); S.tform = null; fillAyaSel(); drawTeacher(); drawStage();
}
function delAya(num) {
  const t = teacherFor(S.sn);
  if (isCustom(num)) { const i = t.add.findIndex((a) => a.num === num); if (i >= 0) t.add.splice(i, 1); }
  else { if (!t.del.includes(num)) t.del.push(num); delete t.edit[num]; }
  saveTeacher(); fillAyaSel(); drawTeacher(); drawStage();
}
function exportTeacher() {
  try { const blob = new Blob([JSON.stringify(S.tstore, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'quran-teacher.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); } catch { /* تجاهل */ }
}
function importTeacher(file) {
  const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); if (j && typeof j === 'object') { S.tstore = j; saveTeacher(); fillAyaSel(); drawTeacher(); drawStage(); } } catch { /* تجاهل */ } }; r.readAsText(file);
}

// ================= الأحداث =================
let repTimer = null;
function doRepeat(n, statusEl) {
  const ay = curAya(); let c = 0;
  const step = () => { if (c >= n) { if (statusEl) statusEl.innerHTML = 'أحسنت! تمّ التكرار ✓ ' + '⭐'.repeat(Math.min(5, n >= 10 ? 3 : n >= 5 ? 2 : 1)); addStars(n >= 10 ? 3 : n >= 5 ? 2 : 1); return; } c++; if (statusEl) statusEl.innerHTML = `التكرار ${toAr(c)}/${toAr(n)} 🔁 ` + '⭐'.repeat(c > 5 ? 5 : c); listen(ay, () => { repTimer = setTimeout(step, 250); }); };
  step();
}
function bindOnce() {
  if (bindOnce._d) return; bindOnce._d = true;
  document.addEventListener('click', (e) => {
    if (!S) return;
    // اختيار النمط
    const tab = e.target.closest('.qk-tab'); if (tab) { S.mode = tab.dataset.mode; S.station = 0; drawStage(); return; }
    // أزرار علوية
    if (e.target.closest('#qk-cine')) { openCine(); return; }
    if (e.target.closest('#qk-guideb')) { openTeachGuide(); return; }
    if (e.target.closest('#qk-legacy')) { stopAudio(); quranLegacyPage(); return; }
    if (e.target.closest('#qk-teachfab')) { openTeacherPanel(); return; }
    // لوحة التحكم السينمائي
    const cc = e.target.closest('[data-cc]'); if (cc && S.cine) { CC.handle(cc.dataset.cc, CCTX()); return; }
    const qc = e.target.closest('[data-qc]'); if (qc) { cineCtl(qc.dataset.qc); return; }
    // محطات المسار
    const stn = e.target.closest('[data-st]'); if (stn) { S.station = +stn.dataset.st; drawStage(); return; }
    // قطع البازل
    const pc = e.target.closest('[data-piece]'); if (pc) { puzzleClick(+pc.dataset.piece, pc); return; }
    // كشف كلمة مخفيّة / ستار
    const hw = e.target.closest('[data-hw]'); if (hw) { hw.classList.add('reveal'); return; }
    const wc = e.target.closest('.qk-w.covered'); if (wc) { wc.classList.remove('covered'); return; }
    // نجوم الورد اليومي
    const rate = e.target.closest('[data-rate]'); if (rate) { setStatus(+rate.dataset.num, +rate.dataset.rate); drawStage(); return; }
    // تكرار
    const rep = e.target.closest('[data-rep]'); if (rep) { const sb = document.getElementById('qk-repbar') || document.getElementById('qk-cstars'); doRepeat(+rep.dataset.rep, sb); return; }
    // أفعال عامة
    const act = e.target.closest('[data-act]'); if (act) { action(act.dataset.act, act); return; }
  });
  document.addEventListener('change', (e) => {
    if (!S) return;
    if (e.target.id === 'qk-surah') { loadSurah(+e.target.value); }
    else if (e.target.id === 'qk-aya') { S.ai = +e.target.value; S.station = 0; drawStage(); }
    else if (e.target.id === 'qk-timport' && e.target.files[0]) { importTeacher(e.target.files[0]); }
  });
  addEventListener('keydown', (e) => {
    if (!S) return;
    if (S.cine) { if (e.key === 'Escape') closeCine(); else if (e.key === 'ArrowRight') cineNav(-1); else if (e.key === 'ArrowLeft') cineNav(1); else if (e.key === ' ') { e.preventDefault(); listen(S.cine.ayat[S.cine.i]); } return; }
    if (document.getElementById('qkteach') || document.getElementById('qkmodal')) { if (e.key === 'Escape') { closeTeacher(); const m = document.getElementById('qkmodal'); if (m) m.remove(); } }
  });
}
function cineCtl(a) {
  const c = S.cine; if (!c) return;
  if (a === 'close') return closeCine();
  if (a === 'prev') return cineNav(-1);
  if (a === 'next') return cineNav(1);
  if (a === 'listen') return listen(c.ayat[c.i]);
  if (a === 'light') { const ks = ['night', 'gold', 'twilight']; c.light = ks[(ks.indexOf(c.light) + 1) % 3]; return drawCine(); }
  if (a === 'taf') { c.taf = !c.taf; return drawCine(); }
}
function puzzleClick(ci, el) {
  const pz = S.puzzle; if (!pz) return; const expected = pz.placed.length; // الترتيب الصحيح التالي
  const msg = document.getElementById('qk-pzmsg');
  listen({ text: pz.chunks[ci] });
  if (ci === expected) {
    pz.placed.push(ci); el.remove();
    const slot = document.querySelector(`.qk-slot[data-slot="${expected}"]`); if (slot) { slot.textContent = pz.chunks[ci]; slot.classList.add('filled'); slot.style.setProperty('--pc', PCOLORS[ci % PCOLORS.length]); }
    if (pz.placed.length === pz.chunks.length) { if (msg) msg.innerHTML = '🎉 أحسنت! ركّبت الآية كاملة!'; confetti(); addStars(3); speakText(curAya().text); }
    else if (msg) msg.textContent = `رائع! باقٍ ${toAr(pz.chunks.length - pz.placed.length)} قطعة`;
  } else { el.classList.add('wrong'); setTimeout(() => el.classList.remove('wrong'), 500); if (msg) msg.textContent = 'ليست القطعة التالية — جرّب غيرها 🌱'; }
}
function action(a, el) {
  const ay = curAya();
  if (a === 'closemodal') { const m = document.getElementById('qkmodal'); if (m) m.remove(); return; }
  if (a === 'tclose') return closeTeacher();
  if (a === 'tadd') return openForm(null);
  if (a === 'tedit') return openForm(+el.dataset.num);
  if (a === 'tdel') return delAya(+el.dataset.num);
  if (a === 'tsave') return saveForm();
  if (a === 'tcancel') { S.tform = null; return drawTeacher(); }
  if (a === 'texport') return exportTeacher();
  if (a === 'treset') { if (confirm('استعادة المحتوى الأصلي وحذف إضافات هذه السورة؟')) { delete S.tstore[S.sn]; saveTeacher(); fillAyaSel(); drawTeacher(); drawStage(); } return; }
  if (a === 'listen') { const n = (S.prog.listen[S.sn] = S.prog.listen[S.sn] || {}); n[ay.num] = (n[ay.num] || 0) + 1; saveProg(); listen(ay, () => drawStage()); return; }
  if (a === 'rehide') return drawStage();
  if (a === 'revealall') { document.querySelectorAll('.qk-hw').forEach((w) => w.classList.add('reveal')); document.querySelectorAll('.qk-w.covered').forEach((w) => w.classList.remove('covered')); return; }
  if (a === 'cover1') { const ws = [...document.querySelectorAll('#qk-curp .qk-w:not(.covered)')]; if (ws.length) ws[Math.floor(Math.random() * ws.length)].classList.add('covered'); return; }
  if (a === 'coverall') { document.querySelectorAll('#qk-curp .qk-w').forEach((w) => w.classList.add('covered')); return; }
  if (a === 'award') { setStatus(ay.num, Math.min(5, ((S.prog.status[S.sn] || {})[ay.num] || 0) + 1)); addStars(1); drawStage(); return; }
  if (a === 'record') return record(el, document.getElementById('qk-recst'));
  if (a === 'dlisten') { const x = getAyat(S.sn).find((v) => v.num === +el.dataset.num); if (x) listen(x); return; }
  if (a === 'drep') { S.ai = getAyat(S.sn).findIndex((v) => v.num === +el.dataset.num); doRepeat(5, null); return; }
  if (a === 'drecord') return record(el, null);
}
// تسجيل صوتي بسيط للتسميع (اختياري — يُعالَج بلطف إن مُنع)
let rec = null;
function record(btn, statusEl) {
  if (rec && rec.state === 'recording') { rec.stop(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { if (statusEl) statusEl.textContent = 'التسجيل غير متاح في هذا المتصفّح — سمّع لمعلّمك 🎤'; return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
    const chunks = []; rec = new MediaRecorder(stream); btn.classList.add('on'); btn.textContent = '⏹ أوقف التسجيل';
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); btn.classList.remove('on'); btn.textContent = '🎤 سجّل تسميعك'; const url = URL.createObjectURL(new Blob(chunks)); const a = new Audio(url); a.play().catch(() => {}); if (statusEl) statusEl.innerHTML = 'أحسنت! هذه تلاوتك 🔊 ⭐'; addStars(1); };
    rec.start();
  }).catch(() => { if (statusEl) statusEl.textContent = 'لم يُسمح باستخدام الميكروفون — سمّع لمعلّمك 🎤'; });
}

// ---------- احتفال ----------
function confetti() {
  const box = document.createElement('div'); box.className = 'qk-confetti';
  for (let i = 0; i < 40; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = PCOLORS[i % PCOLORS.length]; s.style.animationDelay = (Math.random() * 0.4) + 's'; box.appendChild(s); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 2200);
}
