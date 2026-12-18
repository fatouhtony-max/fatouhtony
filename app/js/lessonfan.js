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

// مادة علمية حقيقية لكل أيقونة فرعية (مفهرسة حسب ترتيب subs في كل درس)
export const CONTENT = {
  nahw: {
    0: `<h4>أقسامُ الكلمة</h4><p>الكلمةُ في العربيةِ ثلاثةُ أنواعٍ:</p><ul><li><b>الاسمُ</b>: يدلُّ على إنسانٍ أو حيوانٍ أو جمادٍ أو مكانٍ، بلا زمنٍ. مثل: وَلَد، قِطّة، كِتاب، مدرسة.</li><li><b>الفعلُ</b>: يدلُّ على حدثٍ في زمنٍ. ماضٍ: <i>كَتَبَ</i>، مضارع: <i>يَكتُبُ</i>، أمر: <i>اُكتُبْ</i>.</li><li><b>الحرفُ</b>: يربطُ بين الكلماتِ ولا يظهرُ معناهُ وحدَه. مثل: في، مِن، إلى، على.</li></ul><h4>نوعا الجملة</h4><ul><li><b>اسميّةٌ</b> تبدأُ باسمٍ: <i>العِلمُ نورٌ</i> (مبتدأ + خبر).</li><li><b>فعليّةٌ</b> تبدأُ بفعلٍ: <i>طلعَ الفجرُ</i> (فعل + فاعل).</li></ul>`,
    1: `<h4>الجملةُ الاسميّة</h4><p><i>الطالبُ مجتهدٌ</i> — «الطالب» مبتدأٌ، و«مجتهد» خبرٌ، وكلاهما مرفوعٌ بالضمّة.</p><p><i>السماءُ صافيةٌ</i> · <i>المعلّمُ قدوةٌ</i>.</p><h4>الجملةُ الفعليّة</h4><p><i>شربَ الطفلُ اللبنَ</i> — «شرب» فعلٌ ماضٍ، «الطفل» فاعلٌ مرفوعٌ، «اللبن» مفعولٌ به منصوبٌ بالفتحة.</p><p><i>يقرأُ أحمدُ الدرسَ</i> · <i>فتحتِ البنتُ البابَ</i>.</p>`,
    2: `<h4>خطواتُ الإعراب</h4><ol><li>حدّد نوعَ الجملةِ (اسميّة/فعليّة).</li><li>في الاسميّة: المبتدأُ (مرفوع) ثم الخبرُ (مرفوع).</li><li>في الفعليّة: الفعلُ، ثم الفاعلُ (مرفوع)، ثم المفعولُ به (منصوب).</li></ol><h4>مثالٌ محلول</h4><p><i>كتبَ التلميذُ الواجبَ</i>:</p><ul><li><b>كتبَ</b>: فعلٌ ماضٍ مبنيٌّ على الفتح.</li><li><b>التلميذُ</b>: فاعلٌ مرفوعٌ وعلامتُه الضمّة.</li><li><b>الواجبَ</b>: مفعولٌ به منصوبٌ وعلامتُه الفتحة.</li></ul>`,
    3: `<h4>صحّح الخطأ</h4><ul><li>❌ <i>الطالبانِ مجتهدونَ</i> ← ✔️ <i>الطالبانِ مجتهدانِ</i> (المثنّى بالألف).</li><li>❌ <i>رأيتُ المعلمُ</i> ← ✔️ <i>رأيتُ المعلمَ</i> (مفعولٌ به منصوب).</li><li>❌ <i>جاءَ الطالباتُ</i> ← ✔️ <i>جاءتِ الطالباتُ</i> (تأنيثُ الفعلِ مع الجمع).</li><li>❌ <i>هذا كتابٌ مفيدةٌ</i> ← ✔️ <i>هذا كتابٌ مفيدٌ</i> (مطابقةُ الصفةِ للموصوف).</li></ul>`,
  },
  balagha: {
    0: `<h4>كيف تفهمُ النصَّ؟</h4><p><b>الفكرةُ العامّة</b>: الموضوعُ الذي يدورُ حولَه النصُّ (مثلاً: فضلُ العلمِ).</p><p><b>شعورُ الكاتبِ</b>: فخورٌ، حزينٌ، متفائلٌ، غاضبٌ؟ نعرفُه من اختيارِ الكلماتِ ونبرتِها.</p><p><b>الغرضُ</b>: لماذا كُتِبَ النصُّ؟ ليُعلّمَ، أو يُقنعَ، أو يصفَ، أو يُمتِعَ.</p>`,
    1: `<h4>الصورُ البيانيّة</h4><ul><li><b>التشبيهُ</b>: مشابهةُ شيءٍ بشيءٍ بأداةٍ (كـ، مثل، كأنّ). <i>العِلمُ كالنورِ يُضيءُ الطريقَ</i>.</li><li><b>الاستعارةُ</b>: تشبيهٌ حُذِفَ أحدُ طرفيه. <i>طارَ الخبرُ في المدينةِ</i>.</li><li><b>الكنايةُ</b>: لفظٌ يُرادُ به لازمُ معناه. <i>فلانٌ كثيرُ الرمادِ</i> (كنايةٌ عن الكرمِ).</li></ul><h4>المحسّناتُ البديعيّة</h4><ul><li><b>الطباقُ</b>: الجمعُ بين الشيءِ وضدِّه. <i>الليلُ والنهارُ</i>.</li><li><b>الجناسُ</b>: تشابهُ كلمتينِ لفظاً واختلافُهما معنًى. <i>صلّيتُ المغربَ في المغربِ</i>.</li></ul>`,
    2: `<h4>قارِن بين أسلوبين</h4><p>عبارةٌ مباشرةٌ: <i>البحرُ واسعٌ</i>.</p><p>عبارةٌ بلاغيّةٌ: <i>البحرُ لوحةٌ زرقاءُ لا تنتهي</i> — أعمقُ لأنها تُحرّكُ الخيالَ وترسمُ صورةً.</p><p><b>تدرّب</b>: حوّل «الشمسُ مشرقةٌ» إلى صورةٍ بلاغيّةٍ، مثل: <i>الشمسُ تبتسمُ للكونِ</i>.</p>`,
    3: `<h4>مهاراتُ القراءةِ والإلقاء</h4><ul><li>اضبط <b>التشكيلَ</b>؛ فالحركةُ تُغيّرُ المعنى.</li><li>قِف عند <b>علاماتِ الترقيمِ</b>: وقفةٌ قصيرةٌ عند الفاصلةِ، وأطولُ عند النقطةِ.</li><li>ارفعْ صوتَك عند <b>التعجّبِ والسؤالِ</b>، واخفضْه عند الحزنِ.</li><li>اقرأْ بتمهّلٍ ووضوحِ مخارجِ الحروفِ.</li></ul>`,
  },
  reading: {
    0: `<h4>نصٌّ: قيمةُ الوقتِ</h4><p>الوقتُ أثمنُ ما يملكُ الإنسانُ؛ فهو يمضي ولا يعودُ. مَن نظّمَ وقتَه أنجزَ أعمالَه وارتاحَ، ومَن أضاعَه ندمَ حين لا ينفعُ الندمُ. اجعلْ لكلِّ يومٍ خطّةً: وقتٌ للعلمِ، ووقتٌ للعبادةِ، ووقتٌ للراحةِ.</p><p>اقرأِ النصَّ مرّتين: مرّةً للفهمِ العامِّ، ومرّةً للتفاصيلِ.</p>`,
    1: `<h4>الجذرُ والاشتقاقُ</h4><p>معظمُ الكلماتِ العربيّةِ تعودُ إلى <b>جذرٍ</b> من ثلاثةِ حروفٍ، ومنه تتفرّعُ كلماتٌ كثيرةٌ:</p><ul><li>الجذرُ <b>(ك ت ب)</b> ← كَتَبَ، كِتاب، مَكتبة، كاتِب، مَكتوب.</li><li>الجذرُ <b>(ع ل م)</b> ← عَلِمَ، عِلم، مُعلّم، عالِم، مَعلومة، تعليم.</li></ul><p>معرفةُ الجذرِ تُعينُك على فهمِ كلماتٍ جديدةٍ واستخدامِ المعجمِ.</p>`,
    2: `<h4>خريطةُ أفكارِ النصِّ</h4><p>اقسمِ النصَّ إلى:</p><ol><li><b>المقدّمةُ</b>: تُمهّدُ للموضوعِ.</li><li><b>العرضُ</b>: الأفكارُ والتفاصيلُ والأدلّةُ.</li><li><b>الخاتمةُ</b>: الخلاصةُ أو النصيحةُ.</li></ol><p>ارسمْ خريطةً: الفكرةُ الرئيسيّةُ في المنتصفِ، والأفكارُ الفرعيّةُ حولَها.</p>`,
    3: `<h4>اختبرْ فهمَك لنصِّ «قيمةُ الوقتِ»</h4><ol><li>ما الفكرةُ الرئيسيّةُ للنصِّ؟</li><li>لماذا يندمُ مَن يُضيّعُ وقتَه؟</li><li>اذكرْ ثلاثةَ أقسامٍ ينصحُ النصُّ بتوزيعِ اليومِ عليها.</li><li>هاتِ مرادفَ «أثمن»، وضدَّ «نظّمَ».</li></ol>`,
  },
  writing: {
    0: `<h4>نموذجٌ: وصفُ حديقةٍ</h4><p><i>دخلتُ الحديقةَ صباحاً، فاستقبلني عبيرُ الزهورِ وتغريدُ العصافيرِ. تناثرتِ الألوانُ كأنّها لوحةٌ رسمَها فنّانٌ ماهرٌ، وجلستُ تحت شجرةٍ وارفةٍ أتأمّلُ جمالَ الطبيعةِ.</i></p><p>لاحِظ البناءَ: مقدّمةٌ (الدخول)، وعرضٌ (الوصفُ بالحواسِّ والصورِ)، وخاتمةٌ (الشعورُ).</p>`,
    1: `<h4>اكتبْ موضوعَك في أربعِ خطواتٍ</h4><ol><li><b>فكرةٌ</b>: حدّدِ الموضوعَ والهدفَ.</li><li><b>نقاطٌ</b>: اكتبْ رؤوسَ الأفكارِ دون ترتيبٍ.</li><li><b>صياغةٌ</b>: رتّبِ النقاطَ في فقراتٍ (مقدّمة، عرض، خاتمة).</li><li><b>مراجعةٌ</b>: صحّحِ الإملاءَ وعلاماتِ الترقيمِ والأسلوبَ.</li></ol>`,
    3: `<h4>قواعدُ إملائيّةٌ مهمّةٌ</h4><ul><li><b>التاءُ المربوطةُ (ة)</b> تُنطقُ هاءً عند الوقفِ: شجرة، فاطمة. و<b>المفتوحةُ (ت)</b> تُنطقُ تاءً دائماً: بنت، بيت.</li><li><b>الهمزةُ</b>: همزةُ وصلٍ تسقطُ نطقاً (ابن، اسم)، وهمزةُ قطعٍ تُنطقُ دائماً (أحمد، إبراهيم).</li><li><b>علاماتُ الترقيمِ</b>: النقطةُ (.) لنهايةِ الجملةِ، والفاصلةُ (،) للوقفِ القصيرِ، وعلامتا الاستفهامِ (؟) والتعجّبِ (!).</li></ul>`,
  },
};

// قارئ المحتوى العلمي
function openReader(key) {
  const [lid, idx] = key.split(':');
  const lesson = LESSON_FANS.find((l) => l.id === lid); if (!lesson || !CONTENT[lid] || !CONTENT[lid][idx]) return;
  const sub = lesson.subs[+idx];
  closeFan();
  const ov = document.createElement('div'); ov.className = 'freader';
  ov.innerHTML = `<div class="freader-card" style="--c:${lesson.c}"><div class="freader-h"><span class="freader-ic">${sub.ic}</span><b>${sub.label}</b><span class="freader-tag">${lesson.title}</span><button class="freader-x" aria-label="إغلاق">✕</button></div><div class="freader-body">${CONTENT[lid][idx]}</div></div>`;
  const onEsc = (e) => { if (e.key === 'Escape') { ov.remove(); removeEventListener('keydown', onEsc); } };
  ov.addEventListener('click', (e) => { if (e.target === ov || e.target.closest('.freader-x')) { ov.remove(); removeEventListener('keydown', onEsc); } });
  addEventListener('keydown', onEsc);
  document.body.appendChild(ov);
}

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

function subHTML(s, i, lid) {
  if (CONTENT[lid] && CONTENT[lid][i]) {
    return `<button class="fsub fsub-c" type="button" data-fancontent="${lid}:${i}" style="--i:${i}" title="${s.label}" aria-label="${s.label}" role="menuitem"><span class="fsub-ic">${s.ic}</span><span class="fsub-l">${s.label}</span></button>`;
  }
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
  pop.innerHTML = `${head}<div class="fanpop-items">${lesson.subs.map((s, i) => subHTML(s, i, lesson.id)).join('')}</div>`;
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
  const fc = e.target.closest('[data-fancontent]'); if (fc) { openReader(fc.dataset.fancontent); return; }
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
