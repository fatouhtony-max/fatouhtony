// الوضع السينمائي: عرض شرائح الدرس بالشكل الجديد (بطاقة واحدة كبيرة لكل كلمة/حرف)
// بانتقالات ناعمة، تنقّل بالأسهم والنقر، تشغيل تلقائي، ومؤشر تقدّم لكل مجموعة.
// يُستعمل من صفحة الدرس ومن السبورة (الاستقطاب). المحتوى يأتي من مجموعات الدرس.
import { esc, toAr } from './ui.js';
import { colorChars, dominant, decomp, translit, speakAr } from './tashkeel.js';

export function openCinema({ title = '', section = '', color = '#38bdf8', groups = [] } = {}) {
  const slides = [];
  groups.forEach((g, gi) => (g.words || []).forEach((w, wi) => { if (w) slides.push({ w, label: g.label, kind: g.kind, gi, head: wi === 0 }); }));
  if (!slides.length) return;
  let i = 0, auto = 0;
  document.getElementById('cinema')?.remove();
  const el = document.createElement('div'); el.id = 'cinema'; el.className = 'cinema'; el.style.setProperty('--c', color);
  document.body.appendChild(el); document.documentElement.classList.add('cinemaon');

  const groupDots = () => groups.map((g, gi) => `<span class="cin-dot ${gi === slides[i].gi ? 'on' : ''}" title="${esc(g.label)}"></span>`).join('');
  const render = (dir = 1) => {
    const s = slides[i], isL = s.kind === 'letter', tr = isL ? translit(s.w) : '', dc = isL ? '' : decomp(s.w); // النطق اللاتيني للحروف فقط
    el.innerHTML = `
      <div class="cin-top">
        <span class="cin-brand">${esc(section || title)}</span>
        <span class="cin-chip">${esc(s.label)}</span>
        <button class="cin-x" data-c="x" aria-label="خروج">✕</button>
      </div>
      <div class="cin-mid" data-c="bg">
        <button class="cin-stage dom-${dominant(s.w)} ${isL ? 'lett' : ''} ${dir < 0 ? 'rl' : 'lr'}" data-c="say" title="اضغط للنطق">
          <div class="cin-word">${colorChars(s.w)}</div>
          ${tr ? `<div class="cin-tr">[ ${esc(tr)} ]</div>` : ''}
          ${dc ? `<div class="cin-dec">${dc}</div>` : ''}
        </button>
      </div>
      <div class="cin-bar">
        <button class="cin-nav" data-c="prev" ${i === 0 ? 'disabled' : ''} aria-label="السابق">›</button>
        <button class="cin-play" data-c="auto" aria-label="تشغيل تلقائي">${auto ? '⏸ إيقاف' : '▶ تلقائي'}</button>
        <span class="cin-count">${toAr(i + 1)} / ${toAr(slides.length)}</span>
        <button class="cin-nav" data-c="next" ${i === slides.length - 1 ? 'disabled' : ''} aria-label="التالي">‹</button>
      </div>
      <div class="cin-dots">${groupDots()}</div>`;
  };
  const stopAuto = () => { if (auto) { clearInterval(auto); auto = 0; } };
  const go = (d) => { const n = Math.max(0, Math.min(slides.length - 1, i + d)); if (n === i) { if (d > 0) stopAuto(); return; } i = n; render(d); };
  const toggleAuto = () => {
    if (auto) stopAuto();
    else auto = setInterval(() => { if (i >= slides.length - 1) { stopAuto(); render(); } else go(1); }, 2600);
    render();
  };
  const close = () => { stopAuto(); el.remove(); document.documentElement.classList.remove('cinemaon'); document.removeEventListener('keydown', key); };
  const key = (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft' || e.key === ' ') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowRight') go(-1);
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); const a = b && b.dataset.c;
    if (a === 'x') return close();
    if (a === 'prev') { stopAuto(); return go(-1); }
    if (a === 'next') { stopAuto(); return go(1); }
    if (a === 'auto') return toggleAuto();
    if (a === 'say') { e.stopPropagation(); return speakAr(slides[i].w, { rate: slides[i].kind === 'letter' ? 0.7 : 0.85 }); }
    if (a === 'bg') { stopAuto(); go(1); } // النقر على الخلفية: الشريحة التالية
  });
  document.addEventListener('keydown', key);
  render();
}
