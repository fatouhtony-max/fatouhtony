// درس تحفيظ القرآن الكريم: أحدث طرق التحفيظ مرتّبة ببساطة، مع قسم تفاعلي
// «احفظ وتدبّر» يعرض آيات السورة بخط مصحفي، وتفسيرًا ميسّرًا لكل آية عند الطلب،
// مع استماع وإخفاء للاختبار الذاتي. النصوص تُجلب من واجهة alquran.cloud المجانية.
import { esc, toAr } from './ui.js';
import { award as achAward } from './achievements.js';

const app = document.getElementById('app');

// ترتيب تعليمي: الفاتحة ثم قصار السور من الأقصر إلى الأطول (أواخر جزء عمّ فصاعدًا)
const SURAHS = [
  [1, 'الفاتحة', 7], [114, 'الناس', 6], [113, 'الفلق', 5], [112, 'الإخلاص', 4], [111, 'المسد', 5],
  [110, 'النصر', 3], [109, 'الكافرون', 6], [108, 'الكوثر', 3], [107, 'الماعون', 7], [106, 'قريش', 4],
  [105, 'الفيل', 5], [104, 'الهُمَزة', 9], [103, 'العصر', 3], [102, 'التكاثر', 8], [101, 'القارعة', 11],
  [100, 'العاديات', 11], [99, 'الزلزلة', 8], [98, 'البيّنة', 8], [97, 'القدر', 5], [96, 'العلق', 19],
  [95, 'التين', 8], [94, 'الشرح', 8], [93, 'الضحى', 11], [92, 'الليل', 21], [91, 'الشمس', 15],
  [90, 'البلد', 20], [89, 'الفجر', 30], [88, 'الغاشية', 26], [87, 'الأعلى', 19], [86, 'الطارق', 17],
  [85, 'البروج', 22], [84, 'الانشقاق', 25], [83, 'المطفّفين', 36], [82, 'الانفطار', 19], [81, 'التكوير', 29],
  [80, 'عبس', 42], [79, 'النازعات', 46], [78, 'النبأ', 40],
];

const METHODS = [
  ['🔁', 'التكرار المتباعد', 'كرّر الآية بعد الحفظ بساعة، ثم بيوم، ثم بأسبوع. التكرار على فترات متباعدة يثبّت الحفظ في الذاكرة بعيدة المدى أكثر من التكرار المتواصل.'],
  ['🧩', 'التجزئة', 'قسّم الصفحة أو الآية الطويلة إلى مقاطع صغيرة (٣–٥ كلمات)، احفظ المقطع ثم اربطه بالذي قبله، حتى تكتمل الآية.'],
  ['👂', 'التحفيظ السمعي', 'استمع للآية بصوت قارئ متقن وكرّرها معه عدة مرات قبل النظر إلى المصحف؛ الأذن تثبّت النطق والنغمة الصحيحة.'],
  ['👁️', 'الصورة الذهنية', 'احفظ دائمًا من مصحف واحد بنفس الطبعة؛ فتثبت صورة الصفحة ومواضع الآيات في ذهنك وتسترجعها بصريًا.'],
  ['✍️', 'الكتابة باليد', 'اكتب الآية بيدك مرة أو مرتين؛ الكتابة تشغّل حاستين معًا (النظر والحركة) فترسّخ الحفظ.'],
  ['💡', 'الفهم والتدبّر', 'افهم معنى الآية من التفسير واربطها بما قبلها؛ ما تفهمه تحفظه أسرع وتنساه أبطأ.'],
  ['🗣️', 'التسميع', 'سمّع ما حفظته لمعلّم أو زميل أو بصوت مرتفع لنفسك؛ التسميع يكشف مواضع الخطأ ويقوّي الثقة.'],
  ['📅', 'جدول المراجعة', 'خصّص وقتًا يوميًا للمراجعة قبل الحفظ الجديد؛ الحفظ بلا مراجعة يتسرّب، والمراجعة المنتظمة هي سرّ التثبيت.'],
];

const PLAN = [
  ['قبل الحفظ', 'توضّأ، واختر وقتًا هادئًا (أول النهار أفضل)، واستمع للآيات الجديدة مرتين.'],
  ['الحفظ الجديد', 'احفظ آية آية بالتجزئة والتكرار، ولا تنتقل للتالية إلا بعد إتقان ما قبلها.'],
  ['الربط', 'اربط الآية الجديدة بالتي قبلها، واقرأ المقطع كاملًا ٣ مرات متصلة.'],
  ['التدبّر', 'اقرأ تفسير الآيات الميسّر لتفهم المعنى فيثبت الحفظ.'],
  ['المراجعة', 'سمّع حفظ اليوم، ثم راجع حفظ الأمس والأسبوع قبل أن تنام.'],
];

export const QURAN_SURAHS = SURAHS;
export const QURAN_METHODS = METHODS;
const cache = {};
export async function fetchSurah(n) {
  if (cache[n]) return cache[n];
  try { const v = JSON.parse(localStorage.getItem('imt_quran_' + n) || 'null'); if (v && v.length) { cache[n] = v; return v; } } catch { /* تجاهل */ }
  const res = await fetch(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,ar.muyassar,ar.alafasy`);
  if (!res.ok) throw new Error('fetch');
  const j = await res.json();
  const [q, t, a] = j.data;
  const ayat = q.ayahs.map((ay, i) => ({ num: ay.numberInSurah, text: ay.text, tafsir: (t.ayahs[i] || {}).text || '', audio: (a.ayahs[i] || {}).audio || '' }));
  cache[n] = ayat;
  try { localStorage.setItem('imt_quran_' + n, JSON.stringify(ayat)); } catch { /* تجاهل */ }
  return ayat;
}

export function quranLegacyPage() {
  // خط مصحفي جميل (تحسين تدريجي؛ يسقط للخط المتوفر إن تعذّر)
  if (!document.getElementById('amiriq')) {
    const l = document.createElement('link'); l.id = 'amiriq'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';
    document.head.appendChild(l);
  }
  const opts = SURAHS.map(([n, nm, c]) => `<option value="${n}">${esc(nm)} — ${toAr(c)} آيات</option>`).join('');
  document.documentElement.classList.add('dashmode', 'immersive');
  app.innerHTML = `<div class="dashpage"><div class="dashin"><div class="qpage">
    <div style="text-align:center;margin-bottom:10px;position:relative;z-index:60"><button class="qbtn" id="qback-kids">↩️ الواجهة التفاعلية</button></div>
    <header class="qhero">
      <span class="qhero-ic">۞</span>
      <h1>درس تحفيظ القرآن الكريم</h1>
      <p>أحدث طرق التحفيظ مرتّبة ببساطة، مع تفسير ميسّر لكل آية تعينك على الفهم والتدبّر.</p>
    </header>

    <section class="qsec">
      <h2 class="qh"><span>١</span> أحدث طرق التحفيظ</h2>
      <div class="qmeth">${METHODS.map(([e, t, d]) => `<article class="qmcard"><span class="qme">${e}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
    </section>

    <section class="qsec">
      <h2 class="qh"><span>٢</span> خطة يومية مبسّطة</h2>
      <ol class="qplan">${PLAN.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
    </section>

    <section class="qsec">
      <h2 class="qh"><span>٣</span> احفظ وتدبّر</h2>
      <div class="qpick">
        <label for="qsel">اختر السورة:</label>
        <select id="qsel" class="qsel">${opts}</select>
        <button class="qbtn qcin-open" id="qcinema" title="عرض كل آية على حدة بملء الشاشة">🎬 عرض سينمائي</button>
        <button class="qbtn qtest" id="qtest" aria-pressed="false" title="أخفِ نص الآيات لاختبار حفظك">🙈 اختبر حفظي</button>
      </div>
      <div class="qrep" id="qrep">
        <span class="qrep-ttl">🔁 مكرِّر الآيات للحفظ</span>
        <label>من آية <select id="qrep-from" class="qsel sm"></select></label>
        <label>إلى <select id="qrep-to" class="qsel sm"></select></label>
        <label>التكرار <select id="qrep-n" class="qsel sm"><option value="3">٣ مرّات</option><option value="5">٥ مرّات</option><option value="7">٧ مرّات</option><option value="10">١٠ مرّات</option><option value="999">بلا توقّف</option></select></label>
        <button class="qbtn qrep-go" id="qrep-go">▶ ابدأ التكرار</button>
        <button class="qbtn qrep-stop" id="qrep-stop" hidden>⏹ إيقاف</button>
        <span class="qrep-status" id="qrep-status"></span>
      </div>
      <div class="qversebox" id="qverses"><div class="qloading">جارٍ تحميل الآيات…</div></div>
    </section>

    <section class="qsec">
      <h2 class="qh"><span>٤</span> تصفّح المصحف صفحة بصفحة</h2>
      <div class="qpnav">
        <button class="qbtn" id="qpprev">الصفحة السابقة →</button>
        <div class="qpg">صفحة <input id="qpnum" type="number" min="1" max="604" value="1" aria-label="رقم الصفحة"> / ٦٠٤</div>
        <button class="qbtn" id="qpnext">← الصفحة التالية</button>
        <button class="qbtn qcin-open" id="qpcin" title="عرض الصفحة سينمائيًا">🎬</button>
      </div>
      <div class="qversebox" id="qpagebox"><div class="qloading">جارٍ تحميل الصفحة…</div></div>
    </section>
  </div></div></div>`;

  const bk = document.getElementById('qback-kids');
  if (bk) bk.addEventListener('click', () => { import('./quran-kids.js').then((m) => m.quranPage()); });
  const sel = document.getElementById('qsel');
  const box = document.getElementById('qverses');
  const tbtn = document.getElementById('qtest');
  tbtn.addEventListener('click', () => { const on = box.classList.toggle('qhideall'); tbtn.setAttribute('aria-pressed', on); tbtn.textContent = on ? '🙉 أظهر الآيات' : '🙈 اختبر حفظي'; });
  sel.addEventListener('change', () => loadSurah(+sel.value, box));
  loadSurah(+sel.value, box);

  // تفويض الأحداث داخل صندوقَي الآيات (السورة والصفحة)
  box.addEventListener('click', verseBoxClick);

  // مكرِّر الآيات للحفظ
  document.getElementById('qrep-go').addEventListener('click', () => {
    const from = +document.getElementById('qrep-from').value, to = +document.getElementById('qrep-to').value, times = +document.getElementById('qrep-n').value;
    startRepeat(from, to, times, box);
  });
  document.getElementById('qrep-stop').addEventListener('click', stopRepeat);

  // عرض سينمائي للسورة الحالية — آية آية بملء الشاشة
  document.getElementById('qcinema').addEventListener('click', async () => {
    const n = +sel.value, nm = (SURAHS.find((s) => s[0] === n) || [])[1] || '';
    try { const ayat = await fetchSurah(n); openQuranCinema('سورة ' + nm, ayat); } catch { /* تجاهل */ }
  });

  // تصفّح المصحف صفحة بصفحة بالترتيب (١–٦٠٤)
  const pbox = document.getElementById('qpagebox'), pnum = document.getElementById('qpnum');
  pbox.addEventListener('click', verseBoxClick);
  const goPage = (n) => { n = Math.max(1, Math.min(604, n || 1)); pnum.value = n; loadPage(n, pbox); };
  document.getElementById('qpprev').onclick = () => goPage(+pnum.value - 1);
  document.getElementById('qpnext').onclick = () => goPage(+pnum.value + 1);
  pnum.addEventListener('change', () => goPage(+pnum.value));
  document.getElementById('qpcin').addEventListener('click', async () => { const n = Math.max(1, Math.min(604, +pnum.value || 1)); try { openQuranCinema('صفحة ' + toAr(n), await fetchPage(n)); } catch { /* تجاهل */ } });
  loadPage(1, pbox);
}

function verseBoxClick(e) {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const card = b.closest('.qverse');
  if (b.dataset.q === 'taf') { const p = card.querySelector('.qtaf'); const sh = p.hidden; p.hidden = !sh; b.setAttribute('aria-expanded', sh); b.classList.toggle('on', sh); }
  else if (b.dataset.q === 'hide') { card.classList.toggle('qhide'); }
  else if (b.dataset.q === 'play') { playAudio(b.dataset.src, b); }
  else if (b.dataset.q === 'rep1') { const num = +b.dataset.aya, box = document.getElementById('qverses'), times = +(document.getElementById('qrep-n')?.value || 5); startRepeat(num, num, times, box); }
}

// ----- مكرِّر الآيات للحفظ -----
let curAyat = [], repState = null;
function fillRepeat(ayat) {
  const f = document.getElementById('qrep-from'), t = document.getElementById('qrep-to');
  if (!f || !t) return;
  const opts = ayat.map((a) => `<option value="${a.num}">${toAr(a.num)}</option>`).join('');
  f.innerHTML = opts; t.innerHTML = opts; if (ayat.length) t.value = String(ayat[Math.min(ayat.length - 1, 4)].num);
}
function startRepeat(from, to, times, box) {
  stopRepeat();
  if (from > to) { const x = from; from = to; to = x; }
  const range = curAyat.filter((a) => a.num >= from && a.num <= to && a.audio);
  if (!range.length) { setRepStatus('لا توجد تلاوة متاحة لهذه الآيات.'); return; }
  achAward('quran', 'rep:' + from + '-' + to, 1, 'تحفيظ القرآن');
  const seq = []; for (let r = 0; r < times; r++) for (const a of range) seq.push(a);
  repState = { seq, idx: 0, times, range, box };
  const g = document.getElementById('qrep-go'), s = document.getElementById('qrep-stop'); if (g) g.hidden = true; if (s) s.hidden = false;
  playRepStep();
}
function playRepStep() {
  if (!repState) return;
  if (repState.idx >= repState.seq.length) { if (repState.times >= 999) repState.idx = 0; else { setRepStatus('تمّ ✓ أحسنت!'); stopRepeat(); return; } }
  const a = repState.seq[repState.idx];
  highlightAya(a.num, repState.box);
  const round = Math.floor(repState.idx / repState.range.length) + 1;
  setRepStatus(`آية ${toAr(a.num)} — جولة ${toAr(Math.min(round, repState.times))}${repState.times < 999 ? '/' + toAr(repState.times) : ''}`);
  if (curAudio) curAudio.pause();
  const au = new Audio(a.audio); curAudio = au; repState.audio = au;
  au.onended = () => { if (repState) { repState.idx++; playRepStep(); } };
  au.play().catch(() => { if (repState) { repState.idx++; setTimeout(playRepStep, 400); } });
}
function stopRepeat() {
  if (repState) { if (repState.audio) repState.audio.pause(); clearAyaHl(repState.box); repState = null; }
  const g = document.getElementById('qrep-go'), s = document.getElementById('qrep-stop'); if (g) g.hidden = false; if (s) s.hidden = true;
}
function setRepStatus(t) { const el = document.getElementById('qrep-status'); if (el) el.textContent = t; }
function highlightAya(num, box) { clearAyaHl(box); const el = box && box.querySelector(`.qverse[data-aya="${num}"]`); if (el) { el.classList.add('qreph'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
function clearAyaHl(box) { if (box) box.querySelectorAll('.qreph').forEach((e) => e.classList.remove('qreph')); }

let curAudio = null;
function playAudio(src, btn) {
  if (!src) return;
  if (curAudio) { curAudio.pause(); if (curAudio._btn) curAudio._btn.classList.remove('on'); }
  if (curAudio && curAudio._src === src && !curAudio.ended && btn.classList.contains('was')) { curAudio = null; btn.classList.remove('was'); return; }
  const a = new Audio(src); a._src = src; a._btn = btn; curAudio = a; btn.classList.add('on', 'was');
  a.addEventListener('ended', () => { btn.classList.remove('on'); });
  a.play().catch(() => { btn.classList.remove('on'); });
}

async function loadSurah(n, box) {
  box.innerHTML = '<div class="qloading">جارٍ تحميل الآيات…</div>';
  box.classList.remove('qhideall');
  const tb = document.getElementById('qtest'); if (tb) { tb.setAttribute('aria-pressed', 'false'); tb.textContent = '🙈 اختبر حفظي'; }
  try {
    const ayat = await fetchSurah(n);
    curAyat = ayat; stopRepeat();
    const basmala = n !== 1 && n !== 9 ? '<div class="qbasmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' : '';
    box.innerHTML = basmala + ayat.map((ay) => `<article class="qverse" data-aya="${ay.num}">
      <div class="qline">
        <p class="qtext">${esc(ay.text)} <span class="qnum">${toAr(ay.num)}</span></p>
        <div class="qtools">
          ${ay.audio ? `<button class="qtbtn" data-q="play" data-src="${esc(ay.audio)}" title="استمع" aria-label="استمع">▶</button>` : ''}
          ${ay.audio ? `<button class="qtbtn" data-q="rep1" data-aya="${ay.num}" title="كرّر هذه الآية للحفظ" aria-label="تكرار">🔁</button>` : ''}
          <button class="qtbtn" data-q="hide" title="إخفاء الآية للاختبار" aria-label="إخفاء">👁️</button>
          <button class="qtbtn qtaf-b" data-q="taf" aria-expanded="false" title="تفسير الآية">📖 تفسير</button>
        </div>
      </div>
      <p class="qtaf" hidden>${esc(ay.tafsir)}</p>
    </article>`).join('');
    fillRepeat(ayat);
  } catch {
    box.innerHTML = `<div class="qerr">تعذّر تحميل الآيات الآن — تأكّد من اتصال الإنترنت ثم أعد المحاولة.<br><button class="qbtn" id="qretry">إعادة المحاولة</button></div>`;
    const r = document.getElementById('qretry'); if (r) r.onclick = () => loadSurah(n, box);
  }
}

// ----- تصفّح المصحف صفحة بصفحة -----
const pageCache = {};
async function fetchPage(n) {
  if (pageCache[n]) return pageCache[n];
  const res = await fetch(`https://api.alquran.cloud/v1/page/${n}/editions/quran-uthmani,ar.muyassar,ar.alafasy`);
  if (!res.ok) throw new Error('fetch');
  const j = await res.json();
  const [q, t, a] = j.data;
  const ay = q.ayahs.map((x, i) => ({ num: x.numberInSurah, text: x.text, tafsir: (t.ayahs[i] || {}).text || '', audio: (a.ayahs[i] || {}).audio || '', surah: x.surah ? x.surah.name : '', surahNum: x.surah ? x.surah.number : 0 }));
  pageCache[n] = ay;
  return ay;
}

async function loadPage(n, box) {
  box.innerHTML = '<div class="qloading">جارٍ تحميل الصفحة…</div>';
  box.classList.remove('qhideall');
  try {
    const ay = await fetchPage(n);
    let html = '', last = -1;
    ay.forEach((x) => {
      if (x.surahNum !== last) {
        last = x.surahNum;
        html += `<h3 class="qpsura">${esc(x.surah)}</h3>`;
        if (x.num === 1 && x.surahNum !== 1 && x.surahNum !== 9) html += '<div class="qbasmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
      }
      html += `<article class="qverse"><div class="qline"><p class="qtext">${esc(x.text)} <span class="qnum">${toAr(x.num)}</span></p><div class="qtools">${x.audio ? `<button class="qtbtn" data-q="play" data-src="${esc(x.audio)}" title="استمع" aria-label="استمع">▶</button>` : ''}<button class="qtbtn qtaf-b" data-q="taf" aria-expanded="false" title="تفسير الآية">📖 تفسير</button></div></div><p class="qtaf" hidden>${esc(x.tafsir)}</p></article>`;
    });
    box.innerHTML = html || '<div class="qloading">لا توجد آيات.</div>';
  } catch {
    box.innerHTML = `<div class="qerr">تعذّر تحميل الصفحة الآن.<br><button class="qbtn" id="qpretry">إعادة المحاولة</button></div>`;
    const r = document.getElementById('qpretry'); if (r) r.onclick = () => loadPage(n, box);
  }
}

// ----- العرض السينمائي: آية واحدة بملء الشاشة -----
function openQuranCinema(title, ayat) {
  if (!ayat || !ayat.length) return;
  let i = 0;
  const ov = document.createElement('div'); ov.id = 'qcin'; ov.className = 'qcin';
  document.body.appendChild(ov);
  document.documentElement.classList.add('qcinon');
  const render = () => {
    const a = ayat[i], sub = a.surah && a.surah !== title ? a.surah : '';
    ov.innerHTML = `<button class="qcin-x" data-c="x" aria-label="إغلاق">×</button>
      <div class="qcin-top">${esc(title)}${sub ? ' · ' + esc(sub) : ''}</div>
      <div class="qcin-stage">
        <div class="qcin-card">
          <p class="qcin-aya">${esc(a.text)} <span class="qnum">${toAr(a.num)}</span></p>
          ${a.tafsir ? `<button class="qcin-tafb" data-c="taf">📖 التفسير</button><p class="qcin-taf" hidden>${esc(a.tafsir)}</p>` : ''}
        </div>
      </div>
      <div class="qcin-ctrl">
        <button class="qcin-nav" data-c="prev" ${i === 0 ? 'disabled' : ''}>→ السابقة</button>
        ${a.audio ? '<button class="qcin-play" data-c="play">🔊 استماع</button>' : ''}
        <span class="qcin-count">${toAr(i + 1)} / ${toAr(ayat.length)}</span>
        <button class="qcin-nav" data-c="next" ${i === ayat.length - 1 ? 'disabled' : ''}>التالية ←</button>
      </div>`;
  };
  const close = () => { if (curAudio) curAudio.pause(); ov.remove(); document.documentElement.classList.remove('qcinon'); document.removeEventListener('keydown', onKey); };
  const go = (d) => { const j = i + d; if (j < 0 || j >= ayat.length) return; i = j; render(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(-1); else if (e.key === 'ArrowLeft') go(1); };
  ov.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); if (!b) { if (e.target === ov) close(); return; }
    const c = b.dataset.c;
    if (c === 'x') close();
    else if (c === 'prev') go(-1);
    else if (c === 'next') go(1);
    else if (c === 'play') { const a = ayat[i]; if (a.audio) { if (curAudio) curAudio.pause(); curAudio = new Audio(a.audio); curAudio.play().catch(() => {}); } }
    else if (c === 'taf') { const p = ov.querySelector('.qcin-taf'); if (p) { p.hidden = !p.hidden; b.classList.toggle('on', !p.hidden); } }
  });
  document.addEventListener('keydown', onKey);
  render();
}
