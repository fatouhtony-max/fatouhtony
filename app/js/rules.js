// لوحة القاعدة المرقّمة: الحرف المستهدف + أمثلة المد الثلاثة + التنوين — بالهوية الداكنة الجديدة.
// المحتوى في كائن منهج مركزي (CURRICULUM) سهل التعديل. الرسوم رموز تعبيرية، والنطق عبر Web Speech API.
import { $, esc } from './ui.js';

// ——— المنهج المركزي (عدّل هنا لإضافة حروف/قواعد) ———
export const CURRICULUM = {
  madd: {
    title: 'دَرْسُ الحُروفِ، المَدِّ وَالتَّنوين',
    crumb: ['الدروس', 'الحروف', 'المد والتنوين'],
    letter: { ch: 'ب', name: 'ب (البَاء)', pron: 'Baa', harakat: ['بَ', 'بُ', 'بِ', 'بْ'] },
    madd: [
      { type: 'مد بالألف', eq: 'بَ + ا = بَا', syl: 'بَا', word: 'بَاب', emoji: '🚪', c: '#38bdf8' },
      { type: 'مد بالواو', eq: 'بُ + و = بُو', syl: 'بُو', word: 'بُومَة', emoji: '🦉', c: '#f6b73c' },
      { type: 'مد بالياء', eq: 'بِ + ي = بِي', syl: 'بِي', word: 'بِير', emoji: '🪣', c: '#a855f7' },
    ],
    tanwin: [
      { type: 'تنوين الضم', mark: 'بٌ', word: 'بَابٌ', c: '#38bdf8' },
      { type: 'تنوين الفتح', mark: 'بًا', word: 'بَابًا', c: '#f6b73c' },
      { type: 'تنوين الكسر', mark: 'بٍ', word: 'بَابٍ', c: '#2ecc71' },
    ],
  },
};

function say(t) {
  if (!t || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = 0.78;
  const v = speechSynthesis.getVoices().find((x) => x.lang?.startsWith('ar')); if (v) u.voice = v;
  const wv = document.querySelector('#ruleboard .rwave');
  if (wv) { wv.classList.add('on'); u.onend = () => wv.classList.remove('on'); u.onerror = () => wv.classList.remove('on'); }
  speechSynthesis.speak(u);
}
const bars = (cls) => `<div class="${cls}">${'<i></i>'.repeat(11)}</div>`;

export function openRuleBoard(key = 'madd') {
  const d = CURRICULUM[key]; if (!d) return;
  document.getElementById('ruleboard')?.remove();
  const el = document.createElement('div'); el.id = 'ruleboard'; el.className = 'ruleboard';
  el.innerHTML = `
  <div class="rbtop">
    <div class="rbcrumb">${d.crumb.map((c, i) => `${i ? '<span class="sep">›</span>' : ''}<span${i === d.crumb.length - 1 ? ' class="cur"' : ''}>${esc(c)}</span>`).join('')}</div>
    <h2 class="rbtitle">${esc(d.title)}</h2>
    <button class="rbx" data-rb="x" aria-label="إغلاق">✕</button>
  </div>
  <div class="rbgrid">
    <!-- ① الحرف المستهدف -->
    <section class="rcard rtarget"><span class="rnum">١</span><div class="rh">الحَرْف المُستَهدَف: <b>${esc(d.letter.name)}</b></div>
      <button class="rbig" data-rb="say" data-t="${esc(d.letter.ch)}" title="استمع">${esc(d.letter.ch)}</button>
      <div class="rhar">${d.letter.harakat.map((h) => `<button class="rhbtn" data-rb="say" data-t="${esc(h)}">${esc(h)}</button>`).join('')}</div>
      ${bars('rwave')}
      <div class="rpron">${esc(d.letter.pron)}</div>
    </section>
    <!-- ② حروف المد -->
    <section class="rcard rmadd"><span class="rnum">٢</span><div class="rh">حُرُوف المَدّ <small>(الحركات الطويلة)</small></div>
      <div class="rmrow">${d.madd.map((m) => `<button class="rmcell" style="--c:${m.c}" data-rb="say" data-t="${esc(m.word)}">
        <div class="rmemoji">${m.emoji}</div>
        <div class="rmsyl">${esc(m.syl)}</div>
        <div class="rmtype">${esc(m.type)}</div>
        <div class="rmword">${esc(m.word)}</div>
        <div class="rmeq">${esc(m.eq)}</div>
      </button>`).join('')}</div>
    </section>
    <!-- ③ التنوين -->
    <section class="rcard rtanwin"><span class="rnum">٣</span><div class="rh">التَّنوين</div>
      <div class="rtrow">${d.tanwin.map((t) => `<button class="rtcell" style="--c:${t.c}" data-rb="say" data-t="${esc(t.word)}">
        <span class="rtt">${esc(t.type)}: <b>${esc(t.mark)}</b></span><span class="rtw">(${esc(t.word)})</span>
      </button>`).join('')}</div>
    </section>
  </div>`;
  document.body.appendChild(el);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rb]'); if (!b) return;
    if (b.dataset.rb === 'x') el.remove();
    else if (b.dataset.rb === 'say') say(b.dataset.t);
  });
  document.addEventListener('keydown', function esc2(ev) { if (ev.key === 'Escape') { el.remove(); document.removeEventListener('keydown', esc2); } });
}
