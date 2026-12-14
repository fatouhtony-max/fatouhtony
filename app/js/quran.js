// درس تحفيظ القرآن الكريم: أحدث طرق التحفيظ مرتّبة ببساطة، مع قسم تفاعلي
// «احفظ وتدبّر» يعرض آيات السورة بخط مصحفي، وتفسيرًا ميسّرًا لكل آية عند الطلب،
// مع استماع وإخفاء للاختبار الذاتي. النصوص تُجلب من واجهة alquran.cloud المجانية.
import { esc, toAr } from './ui.js';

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

const cache = {};
async function fetchSurah(n) {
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

export function quranPage() {
  // خط مصحفي جميل (تحسين تدريجي؛ يسقط للخط المتوفر إن تعذّر)
  if (!document.getElementById('amiriq')) {
    const l = document.createElement('link'); l.id = 'amiriq'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&display=swap';
    document.head.appendChild(l);
  }
  const opts = SURAHS.map(([n, nm, c]) => `<option value="${n}">${esc(nm)} — ${toAr(c)} آيات</option>`).join('');
  document.documentElement.classList.add('dashmode');
  app.innerHTML = `<div class="dashpage"><div class="dashin"><div class="qpage">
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
        <button class="qbtn qtest" id="qtest" aria-pressed="false" title="أخفِ نص الآيات لاختبار حفظك">🙈 اختبر حفظي</button>
      </div>
      <div class="qversebox" id="qverses"><div class="qloading">جارٍ تحميل الآيات…</div></div>
    </section>
  </div></div></div>`;

  const sel = document.getElementById('qsel');
  const box = document.getElementById('qverses');
  const tbtn = document.getElementById('qtest');
  tbtn.addEventListener('click', () => { const on = box.classList.toggle('qhideall'); tbtn.setAttribute('aria-pressed', on); tbtn.textContent = on ? '🙉 أظهر الآيات' : '🙈 اختبر حفظي'; });
  sel.addEventListener('change', () => loadSurah(+sel.value, box));
  loadSurah(+sel.value, box);

  // تفويض الأحداث داخل صندوق الآيات
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const card = b.closest('.qverse');
    if (b.dataset.q === 'taf') { const p = card.querySelector('.qtaf'); const sh = p.hidden; p.hidden = !sh; b.setAttribute('aria-expanded', sh); b.classList.toggle('on', sh); }
    else if (b.dataset.q === 'hide') { card.classList.toggle('qhide'); }
    else if (b.dataset.q === 'play') { playAudio(b.dataset.src, b); }
  });
}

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
    const basmala = n !== 1 && n !== 9 ? '<div class="qbasmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' : '';
    box.innerHTML = basmala + ayat.map((ay) => `<article class="qverse">
      <div class="qline">
        <p class="qtext">${esc(ay.text)} <span class="qnum">${toAr(ay.num)}</span></p>
        <div class="qtools">
          ${ay.audio ? `<button class="qtbtn" data-q="play" data-src="${esc(ay.audio)}" title="استمع" aria-label="استمع">▶</button>` : ''}
          <button class="qtbtn" data-q="hide" title="إخفاء الآية للاختبار" aria-label="إخفاء">👁️</button>
          <button class="qtbtn qtaf-b" data-q="taf" aria-expanded="false" title="تفسير الآية">📖 تفسير</button>
        </div>
      </div>
      <p class="qtaf" hidden>${esc(ay.tafsir)}</p>
    </article>`).join('');
  } catch {
    box.innerHTML = `<div class="qerr">تعذّر تحميل الآيات الآن — تأكّد من اتصال الإنترنت ثم أعد المحاولة.<br><button class="qbtn" id="qretry">إعادة المحاولة</button></div>`;
    const r = document.getElementById('qretry'); if (r) r.onclick = () => loadSurah(n, box);
  }
}
