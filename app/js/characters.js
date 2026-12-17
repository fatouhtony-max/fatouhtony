// ================================================================
// الشخصيات الكرتونية الرقمية التفاعلية (مرشدو الأطفال)
// زيكو (روبوت) + فصيح (بومة حكيمة) — مرسومة بالكامل بـ Inline SVG + CSS
// بلا أي صور خارجية. خمس حالات لكل شخصية:
//   greet (ترحيب) · point (إشارة) · think (تفكير) · celebrate (احتفال) · idle (سكون)
// الاستخدام: guideHTML({who,state,mood,text}) لإدراجه، و setGuide(el,{...}) للتبديل.
// ================================================================

// ---- زيكو: الروبوت الودود (أزرق سماوي + أبيض) ----
export function zikoSVG() {
  return `<svg class="ziko char-svg" viewBox="0 0 170 190" role="img" aria-label="زيكو الروبوت">
    <ellipse class="zk-sh" cx="85" cy="181" rx="46" ry="8"/>
    <g class="zk-ant"><line x1="85" y1="34" x2="85" y2="14" stroke="#9fd8ff" stroke-width="4" stroke-linecap="round"/><circle class="zk-bulb" cx="85" cy="11" r="7"/></g>
    <g class="zk-arm zk-arm-r"><rect x="128" y="96" width="16" height="48" rx="8"/><circle cx="136" cy="146" r="9"/></g>
    <g class="zk-arm zk-arm-l"><rect x="26" y="96" width="16" height="48" rx="8"/><circle cx="34" cy="146" r="9"/></g>
    <rect class="zk-body" x="44" y="104" width="82" height="60" rx="20"/>
    <rect class="zk-belly" x="58" y="118" width="54" height="34" rx="12"/>
    <rect class="zk-head" x="34" y="34" width="102" height="78" rx="26"/>
    <rect class="zk-screen" x="46" y="46" width="78" height="54" rx="18"/>
    <g class="zk-eyes zk-e-normal"><circle cx="68" cy="72" r="8"/><circle cx="102" cy="72" r="8"/></g>
    <g class="zk-eyes zk-e-happy"><path d="M60 74 q8 -11 16 0" fill="none" stroke-width="5" stroke-linecap="round"/><path d="M94 74 q8 -11 16 0" fill="none" stroke-width="5" stroke-linecap="round"/></g>
    <g class="zk-eyes zk-e-love"><path d="M68 66c-5-6-13-1-13 4 0 4 7 8 13 12 6-4 13-8 13-12 0-5-8-10-13-4z"/><path d="M102 66c-5-6-13-1-13 4 0 4 7 8 13 12 6-4 13-8 13-12 0-5-8-10-13-4z"/></g>
    <g class="zk-eyes zk-e-think"><circle cx="68" cy="72" r="8"/><text x="100" y="80" class="zk-q">؟</text></g>
    <path class="zk-mouth" d="M72 90 q13 10 26 0" fill="none" stroke-width="4" stroke-linecap="round"/>
    <g class="zk-feet"><rect x="52" y="162" width="22" height="12" rx="6"/><rect x="96" y="162" width="22" height="12" rx="6"/></g>
  </svg>`;
}

// ---- فصيح: البومة الحكيمة (دافئة بنظّارة) ----
export function faseehSVG() {
  return `<svg class="faseeh char-svg" viewBox="0 0 170 190" role="img" aria-label="فصيح البومة">
    <ellipse class="zk-sh" cx="85" cy="181" rx="44" ry="8"/>
    <g class="ow-wing ow-wing-l"><path d="M44 96 q-22 20 -6 46 q14 6 20 -8z"/></g>
    <g class="ow-wing ow-wing-r"><path d="M126 96 q22 20 6 46 q-14 6 -20 -8z"/></g>
    <ellipse class="ow-body" cx="85" cy="112" rx="52" ry="58"/>
    <path class="ow-belly" d="M85 74 q30 6 30 44 q0 36 -30 42 q-30 -6 -30 -42 q0 -38 30 -44z"/>
    <path class="ow-tuft" d="M50 72 l-8 -22 l20 12z"/><path class="ow-tuft" d="M120 72 l8 -22 l-20 12z"/>
    <circle class="ow-eye" cx="68" cy="88" r="20"/><circle class="ow-eye" cx="102" cy="88" r="20"/>
    <g class="ow-pupils"><circle class="ow-pup" cx="68" cy="90" r="8"/><circle class="ow-pup" cx="102" cy="90" r="8"/></g>
    <g class="ow-glass"><circle cx="68" cy="88" r="22" fill="none" stroke-width="3"/><circle cx="102" cy="88" r="22" fill="none" stroke-width="3"/><line x1="90" y1="88" x2="80" y2="88" stroke-width="3"/></g>
    <path class="ow-beak" d="M80 102 l10 0 l-5 12z"/>
    <g class="ow-feet"><path d="M72 166 l0 10 M66 176 l12 0" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M98 166 l0 10 M92 176 l12 0" stroke-width="4" stroke-linecap="round" fill="none"/></g>
  </svg>`;
}

const CHARS = { ziko: zikoSVG, faseeh: faseehSVG };

// فقاعة حوار + شخصية، جاهزة للإدراج في أي مكان
export function guideHTML({ who = 'ziko', state = 'greet', mood = 'happy', text = '', size = 'm', id = '' } = {}) {
  const svg = (CHARS[who] || zikoSVG)();
  return `<div class="guide guide-${size}" data-who="${who}" data-state="${state}" data-mood="${mood}"${id ? ` id="${id}"` : ''}>
    ${text ? `<div class="guide-bubble">${text}</div>` : ''}
    <button class="guide-char" type="button" aria-label="اضغط ${who === 'ziko' ? 'زيكو' : 'فصيح'}">${svg}<span class="guide-conf" aria-hidden="true"></span></button>
  </div>`;
}

// تبديل الحالة/المزاج/النص لاحقاً
export function setGuide(el, { state, mood, text } = {}) {
  if (!el) return;
  if (state) el.dataset.state = state;
  if (mood) el.dataset.mood = mood;
  if (text != null) { let b = el.querySelector('.guide-bubble'); if (!b) { b = document.createElement('div'); b.className = 'guide-bubble'; el.prepend(b); } b.innerHTML = text; }
}

// تفاعل اللمس: ضحكة/دوران عند الضغط على الشخصية + احتفال قصير
document.addEventListener('click', (e) => {
  const c = e.target.closest('.guide-char');
  if (!c) return;
  const g = c.closest('.guide');
  g.classList.remove('giggle'); void g.offsetWidth; g.classList.add('giggle');
  const prev = g.dataset.state, prevM = g.dataset.mood;
  g.dataset.state = 'celebrate'; g.dataset.mood = 'love';
  setTimeout(() => { g.dataset.state = prev === 'celebrate' ? 'idle' : prev; g.dataset.mood = prevM; g.classList.remove('giggle'); }, 1400);
});
