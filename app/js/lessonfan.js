// ================================================================
// الدروس الرئيسية التفاعلية: أيقونة رئيسية لكل درس، وعند الضغط عليها
// تتفرّع أيقونات فرعية بنمط حركة مختلف حسب نوع الدرس.
// الأنماط: stepped (سلّم متدرّج) · orbital (شبكة مدارية) ·
//          glass (مجلّد زجاجي منبثق) · fanned (رف/مروحة مائلة).
// التعديل سهل: أضف/عدّل عنصرًا في LESSON_FANS فقط.
// ملاحظة: الأيقونات الفرعية التي لا تملك مسارًا بعد تُعرض كـ Placeholder
//         (href فارغ) وتُظهر تلميح «قيد الإضافة قريبًا» عند الضغط.
// ================================================================

// بنية البيانات: لكل درس { id, type, ic, c, title, subs:[{ic,label,href?}] }
export const LESSON_FANS = [
  {
    id: 'nahw', type: 'stepped', ic: '✒️', c: '#d97706', title: 'النحو التطبيقي',
    subs: [
      { ic: '📏', label: 'القاعدة في سطر' },
      { ic: '🌍', label: 'أمثلة من الواقع' },
      { ic: '🔍', label: 'تدريب الإعراب', href: '/board' },
      { ic: '⚠️', label: 'اكتشف الخطأ' },
    ],
  },
  {
    id: 'balagha', type: 'orbital', ic: '📜', c: '#e11d48', title: 'النصوص والبلاغة',
    subs: [
      { ic: '💡', label: 'الفكرة والشعور' },
      { ic: '🎨', label: 'الصور والجماليات' },
      { ic: '⚖️', label: 'مقارنة أسلوبية' },
      { ic: '🎤', label: 'قراءة وإلقاء', href: '/board' },
    ],
  },
  {
    id: 'reading', type: 'glass', ic: '📖', c: '#2563eb', title: 'القراءة والمفردات',
    subs: [
      { ic: '📄', label: 'النص الكامل', href: '/quran' },
      { ic: '🌱', label: 'الجذور والمفردات', href: '/connect' },
      { ic: '🗺️', label: 'خريطة الأفكار' },
      { ic: '❓', label: 'أسئلة الفهم', href: '/#learn' },
    ],
  },
  {
    id: 'writing', type: 'fanned', ic: '✍️', c: '#7c3aed', title: 'التعبير والكتابة والإملاء',
    subs: [
      { ic: '📝', label: 'نموذج تطبيقي' },
      { ic: '📋', label: 'خطوات المسودة' },
      { ic: '🖊️', label: 'السبورة / مساحة الكتابة', href: '/board' },
      { ic: '🔤', label: 'لمسات إملائية', href: '/laam' },
    ],
  },
];

const TYPE_HINT = {
  stepped: 'سلّم متدرّج', orbital: 'شبكة مدارية', glass: 'مجلّد زجاجي', fanned: 'رف مائل',
};

// شبكة الأيقونات الرئيسية لإدراجها في الصفحة التعليمية
export function fansHTML() {
  return `<div class="eduwrap"><h2 class="edsh">🌟 الدروس الرئيسية التفاعلية <span class="edsh-sub">اضغط الأيقونة لتتفرّع</span></h2>
    <div class="fangrid">${LESSON_FANS.map((l) => `<button class="fanbtn" data-fan="${l.id}" style="--c:${l.c}" aria-haspopup="true" aria-expanded="false" title="${l.title} — ${TYPE_HINT[l.type] || ''}">
      <span class="fanbtn-ic">${l.ic}</span>
      <span class="fanbtn-t">${l.title}</span>
      <span class="fanbtn-hint">${l.subs.length} أدوات ▾</span>
    </button>`).join('')}</div>
  </div>`;
}

// ---------------- منطق التفرّع (popover مشترك، درس واحد مفتوح في كل مرة) ----------------
let pop = null, openId = null, anchor = null;

function ensurePop() {
  if (pop) return pop;
  pop = document.createElement('div');
  pop.id = 'fanpop'; pop.className = 'fanpop'; pop.setAttribute('role', 'menu');
  pop.hidden = true;
  document.body.appendChild(pop);
  return pop;
}

function closeFan() {
  if (!openId) return;
  anchor?.setAttribute('aria-expanded', 'false');
  pop.classList.remove('show');
  pop.hidden = true;
  openId = null; anchor = null;
}

function subHTML(s, i) {
  const ph = !s.href ? ' fsub-soon' : '';
  const tag = s.href ? 'a' : 'button';
  const attrs = s.href ? `href="${s.href}" data-link` : `type="button" data-fansoon="1"`;
  return `<${tag} class="fsub${ph}" ${attrs} style="--i:${i}" title="${s.label}" aria-label="${s.label}" role="menuitem">
    <span class="fsub-ic">${s.ic}</span><span class="fsub-l">${s.label}</span></${tag}>`;
}

function openFan(id, btn) {
  const lesson = LESSON_FANS.find((l) => l.id === id);
  if (!lesson) return;
  ensurePop();
  if (openId === id) { closeFan(); return; } // ضغطة ثانية = إغلاق
  openId = id; anchor = btn;
  LESSON_FANS.forEach((l) => document.querySelector(`[data-fan="${l.id}"]`)?.setAttribute('aria-expanded', String(l.id === id)));
  pop.className = `fanpop show fp-${lesson.type}`;
  pop.style.setProperty('--c', lesson.c);
  const head = lesson.type === 'glass' ? `<div class="fanpop-h"><span>${lesson.ic}</span><b>${lesson.title}</b><button class="fanpop-x" data-fanclose="1" aria-label="إغلاق">×</button></div>` : '';
  pop.innerHTML = `${head}<div class="fanpop-items">${lesson.subs.map(subHTML).join('')}</div>`;
  pop.hidden = false;
  place(btn);
}

// وضع الـ popover قرب الزر مع فحص حدود الشاشة (flip/clamp)
function place(btn) {
  const r = btn.getBoundingClientRect();
  pop.style.left = '0px'; pop.style.top = '0px'; // قياس أولي
  const pw = pop.offsetWidth, ph = pop.offsetHeight, m = 8;
  let left = r.left + r.width / 2 - pw / 2; // توسيط أفقي على الزر
  let top = r.bottom + 10; // الأصل: أسفل الزر
  if (top + ph > innerHeight - m) { // لا مكان أسفل → فوق الزر
    const above = r.top - ph - 10;
    top = above >= m ? above : Math.max(m, innerHeight - ph - m);
  }
  left = Math.max(m, Math.min(left, innerWidth - pw - m)); // تثبيت أفقي داخل الشاشة
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
}

// إغلاق: ضغط خارج، أو زر الإغلاق، أو Esc
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-fan]');
  if (btn) { e.preventDefault(); openFan(btn.dataset.fan, btn); return; }
  if (e.target.closest('[data-fanclose]')) { closeFan(); return; }
  if (e.target.closest('[data-fansoon]')) { // Placeholder: تلميح قريبًا
    toast('هذه الأداة قيد الإضافة قريبًا ✨'); return;
  }
  const sub = e.target.closest('.fanpop a.fsub');
  if (sub) { closeFan(); return; } // رابط حقيقي: أغلِق ثم دع التنقّل يكمل
  if (openId && !e.target.closest('#fanpop')) closeFan(); // ضغط خارج اللوحة
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFan(); });
addEventListener('resize', () => { if (openId && anchor) place(anchor); });
addEventListener('scroll', () => { if (openId && anchor) place(anchor); }, true);

// تلميح صغير عابر
let tt = null, ttTimer = 0;
function toast(msg) {
  if (!tt) { tt = document.createElement('div'); tt.className = 'fantoast'; document.body.appendChild(tt); }
  tt.textContent = msg; tt.classList.add('show');
  clearTimeout(ttTimer); ttTimer = setTimeout(() => tt.classList.remove('show'), 2200);
}
