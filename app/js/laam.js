// درس تفاعلي احترافي للأطفال: اللام الشمسية واللام القمرية، الفرق بينهما وعائلتا الحروف،
// مع لعبة تمييز وتجربة نطق. بالهوية الكحلية/الذهبية وثيم القمر (أزرق) والشمس (ذهبي).
import { esc, toAr } from './ui.js';
import { speakAr } from './tashkeel.js';

const app = document.getElementById('app');

// الحروف القمرية (١٤) ومثال لكل حرف — اللام تُنطق
const MOON = [['ا', 'الأَسَد'], ['ب', 'البَاب'], ['ج', 'الجَمَل'], ['ح', 'الحِصَان'], ['خ', 'الخُبْز'], ['ع', 'العِنَب'], ['غ', 'الغَزَال'], ['ف', 'الفِيل'], ['ق', 'القَمَر'], ['ك', 'الكِتَاب'], ['م', 'المَوْز'], ['و', 'الوَرْد'], ['ه', 'الهُدْهُد'], ['ي', 'اليَد']];
// الحروف الشمسية (١٤) ومثال لكل حرف — اللام تختفي ويُشدَّد الحرف
const SUN = [['ت', 'التُّفَّاح'], ['ث', 'الثَّعْلَب'], ['د', 'الدُّبّ'], ['ذ', 'الذِّئْب'], ['ر', 'الرُّمَّان'], ['ز', 'الزَّرَافَة'], ['س', 'السَّمَك'], ['ش', 'الشَّمْس'], ['ص', 'الصَّقْر'], ['ض', 'الضِّفْدَع'], ['ط', 'الطَّاوُوس'], ['ظ', 'الظَّبْي'], ['ل', 'اللَّيْمُون'], ['ن', 'النَّحْلَة']];

// بنك كلمات اللعبة: [الكلمة، 'q' قمرية / 's' شمسية، الحرف بعد اللام]
const GAME = [['القَمَر', 'q', 'ق'], ['الشَّمْس', 's', 'ش'], ['البَاب', 'q', 'ب'], ['التُّفَّاح', 's', 'ت'], ['الجَمَل', 'q', 'ج'], ['الرُّمَّان', 's', 'ر'], ['الكِتَاب', 'q', 'ك'], ['النَّجْم', 's', 'ن'], ['الوَلَد', 'q', 'و'], ['الدُّبّ', 's', 'د'], ['الفِيل', 'q', 'ف'], ['السَّمَك', 's', 'س'], ['الهِلَال', 'q', 'ه'], ['الزَّهْرَة', 's', 'ز'], ['العَيْن', 'q', 'ع'], ['الطَّائِر', 's', 'ط'], ['المَاء', 'q', 'م'], ['اللَّيْل', 's', 'ل'], ['اليَد', 'q', 'ي'], ['الثَّعْلَب', 's', 'ث']];

const spk = (t) => speakAr(t);
let G = null;

export function laamPage() {
  document.documentElement.classList.add('dashmode');
  const letterCell = ([l, w], kind) => `<button class="lmcell lm-${kind}" data-spk="${esc(w)}" title="اضغط للاستماع"><span class="lmL">${esc(l)}</span><span class="lmW">${esc(w)}</span></button>`;
  app.innerHTML = `<div class="dashpage"><div class="dashin"><div class="lmpage">
    <header class="lmhero">
      <div class="lmhero-ic"><span>☀️</span><span>🌙</span></div>
      <h1>اللام الشمسية واللام القمرية</h1>
      <p>نتعلّم الفرق بطريقة سهلة وممتعة: متى نسمع «الـ لام»؟ ومتى تختفي ويُشدَّد الحرف؟</p>
    </header>

    <section class="lmsec">
      <h2 class="lmh"><span>١</span> ما هي «الْ» التعريف؟</h2>
      <p class="lmintro">«الْ» تدخل على أول الاسم لتعريفه، مثل: <b>كِتاب ← الكِتاب</b>. وعند النطق تأخذ حالتين حسب الحرف الذي يأتي بعدها: إمّا <b>قمرية</b> تُنطق فيها اللام، وإمّا <b>شمسية</b> تختفي فيها اللام.</p>
    </section>

    <section class="lmsec">
      <h2 class="lmh"><span>٢</span> القاعدتان</h2>
      <div class="lmtwo">
        <article class="lmcard lm-moon">
          <div class="lmtop"><span class="lmemo">🌙</span><h3>اللام القمرية</h3></div>
          <p>اللام <b>تُنطق</b> بوضوح، وعليها <b>سكون ـْ</b>، والحرف بعدها لا يُشدَّد.</p>
          <div class="lmex"><b>مثال:</b> <button class="lmword" data-spk="القَمَر">الْقَمَر 🔊</button> — نسمع «الـ» ثم «قمر».</div>
          <div class="lmtip">علامتها: سكون على اللام <span class="lmsign">لْ</span></div>
        </article>
        <article class="lmcard lm-sun">
          <div class="lmtop"><span class="lmemo">☀️</span><h3>اللام الشمسية</h3></div>
          <p>اللام <b>تُكتب ولا تُنطق</b>، وتُدغم في الحرف بعدها فيُصبح <b>مشدَّدًا ـّ</b>.</p>
          <div class="lmex"><b>مثال:</b> <button class="lmword" data-spk="الشَّمْس">الشَّمْس 🔊</button> — لا نسمع اللام، والشين مشدَّدة.</div>
          <div class="lmtip">علامتها: شدّة على الحرف بعد اللام <span class="lmsign">شّ</span></div>
        </article>
      </div>
    </section>

    <section class="lmsec">
      <h2 class="lmh"><span>٣</span> الفرق بينهما</h2>
      <div class="lmcmp">
        <div class="lmcmp-h"><span></span><span class="lm-moon">🌙 قمرية</span><span class="lm-sun">☀️ شمسية</span></div>
        <div class="lmcmp-r"><span>نطق اللام</span><span>نسمعها بوضوح</span><span>تختفي تمامًا</span></div>
        <div class="lmcmp-r"><span>علامة الضبط</span><span>سكون على اللام ـْ</span><span>شدّة على الحرف التالي ـّ</span></div>
        <div class="lmcmp-r"><span>الحرف بعدها</span><span>عادي بلا شدّة</span><span>مشدَّد</span></div>
        <div class="lmcmp-r"><span>مثال</span><span>الْبَاب · الْوَلَد</span><span>الشَّمْس · الرُّمَّان</span></div>
      </div>
      <p class="lmtrick">💡 <b>حيلة ذكية:</b> انطق الكلمة؛ إن سمعت حرف اللام فهي <b>قمرية</b>، وإن اختفت اللام واشتدّ الحرف بعدها فهي <b>شمسية</b>.</p>
    </section>

    <section class="lmsec">
      <h2 class="lmh"><span>٤</span> عائلة الحروف</h2>
      <h3 class="lmfam lm-moon">🌙 الحروف القمرية (١٤ حرفًا) — نجمعها في جملة: «ابْغِ حَجَّكَ وَخَفْ عَقِيمَهْ»</h3>
      <div class="lmgrid">${MOON.map((x) => letterCell(x, 'moon')).join('')}</div>
      <h3 class="lmfam lm-sun">☀️ الحروف الشمسية (١٤ حرفًا) — كل ما سواها</h3>
      <div class="lmgrid">${SUN.map((x) => letterCell(x, 'sun')).join('')}</div>
    </section>

    <section class="lmsec">
      <h2 class="lmh"><span>٥</span> جرّب بنفسك</h2>
      <div class="lmgame" id="lmgame"></div>
    </section>
  </div></div></div>`;

  // استماع من بطاقات الحروف والأمثلة
  app.querySelector('.lmpage').addEventListener('click', (e) => {
    const b = e.target.closest('[data-spk]'); if (b) spk(b.dataset.spk);
  });
  startGame();
}

function startGame() { G = { i: 0, score: 0, order: [...GAME].sort(() => Math.random() - 0.5) }; renderQ(); }

function renderQ() {
  const host = document.getElementById('lmgame'); if (!host) return;
  if (G.i >= G.order.length) {
    host.innerHTML = `<div class="lmdone"><div class="lmscore">نتيجتك: <b>${toAr(G.score)}</b> من <b>${toAr(G.order.length)}</b></div>
      <div class="lmmsg">${G.score === G.order.length ? '🌟 ممتاز! أتقنت الدرس.' : G.score >= G.order.length * 0.7 ? '👏 أحسنت! راجع ما أخطأت فيه.' : '💪 لا بأس، جرّب مرة أخرى.'}</div>
      <button class="lmbtn gold" id="lmagain">🔁 العب من جديد</button></div>`;
    host.querySelector('#lmagain').onclick = startGame; return;
  }
  const [word] = G.order[G.i];
  host.innerHTML = `<div class="lmq">
    <div class="lmqbar"><span>سؤال ${toAr(G.i + 1)} / ${toAr(G.order.length)}</span><span>النقاط: ${toAr(G.score)}</span></div>
    <div class="lmqword"><button class="lmword big" data-spk="${esc(word)}">${esc(word)} 🔊</button></div>
    <p class="lmask">هل اللام هنا شمسية أم قمرية؟</p>
    <div class="lmopts"><button class="lmopt lm-sun" data-a="s">☀️ شمسية</button><button class="lmopt lm-moon" data-a="q">🌙 قمرية</button></div>
    <div class="lmfb" id="lmfb" hidden></div>
  </div>`;
  host.querySelector('[data-spk]').onclick = (e) => { e.stopPropagation(); spk(word); };
  host.querySelectorAll('.lmopt').forEach((o) => o.onclick = () => answer(o.dataset.a));
}

function answer(a) {
  const [word, type, letter] = G.order[G.i];
  const ok = a === type;
  if (ok) G.score++;
  const fb = document.getElementById('lmfb');
  document.querySelectorAll('.lmopt').forEach((o) => { o.disabled = true; if (o.dataset.a === type) o.classList.add('right'); else if (o.dataset.a === a) o.classList.add('wrong'); });
  const why = type === 'q'
    ? `لأن الحرف «${letter}» من الحروف <b>القمرية</b>، فاللام تُنطق بوضوح (سكون على اللام).`
    : `لأن الحرف «${letter}» من الحروف <b>الشمسية</b>، فاللام تختفي ويُشدَّد الحرف «${letter}».`;
  fb.hidden = false;
  fb.className = 'lmfb ' + (ok ? 'good' : 'bad');
  fb.innerHTML = `<b>${ok ? '✓ إجابة صحيحة!' : '✗ ليست كذلك.'}</b> ${word} ${type === 'q' ? 'قمرية' : 'شمسية'} — ${why} <button class="lmnext" id="lmnext">التالي ←</button>`;
  fb.querySelector('#lmnext').onclick = () => { G.i++; renderQ(); };
}
