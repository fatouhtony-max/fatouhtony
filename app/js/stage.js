// ================================================================
// عرض الشريحة الرئيسي — واجهة عرض تقديمي 16:9 (Slide Presentation UI)
// هيدر زمردي مدمج + لوحة بيانات وشخصية «زيكو» + بطاقات إجراء مستقلة
// + شريط سفلي على طراز عارض الشرائح (رقم الشريحة/تنقّل/ملء الشاشة).
// وحدة غامرة إضافية مستقلة — لا تمسّ أيّ ملفٍ أو وظيفةٍ قائمة.
// دعم عربي كامل RTL، هوية كحلية داكنة + لمسة خضراء زمردية، خطوط Cairo/Tajawal.
// تلتزم بقواعد المشروع: تخزين محليّ فقط، بلا قاعدة بيانات ولا ترحيل.
// ================================================================
import { esc, toAr } from './ui.js';
import { guideHTML } from './characters.js';
import { summary, tier } from './achievements.js';

const app = document.getElementById('app');
const SK = 'imtiaz_stage_v1'; // مخزن بيانات الطالب التكميلية (تُحرَّر وتبقى محليًّا)
const BK = 'imtiaz_stage_bg'; // الخلفية المختارة (تبقى محليًّا)

// خلفياتٌ أنيقةٌ وعصرية (تُطبَّق على إطار العرض وهيرو الرئيسية)
const BGS = [
  { key: 'night', name: 'ليلي كحلي' },
  { key: 'aurora', name: 'الشفق' },
  { key: 'emerald', name: 'زمردي' },
  { key: 'violet', name: 'بنفسجي عصري' },
  { key: 'space', name: 'فضائي' },
  { key: 'sunset', name: 'غروب' },
  { key: 'geo', name: 'هندسي' },
];
function bgIndex() { const i = +(localStorage.getItem(BK) || 0); return (i >= 0 && i < BGS.length) ? i : 0; }
function bgKey() { return BGS[bgIndex()].key; }
function setBg(i) { try { localStorage.setItem(BK, String(((i % BGS.length) + BGS.length) % BGS.length)); } catch { /* تجاهل */ } }

// بياناتٌ تكميليةٌ تُحفَظ محليًّا (الحفظ/الساعات/التجويد/سورة اليوم/اسم الطالب)
function loadExtra() {
  try { return JSON.parse(localStorage.getItem(SK) || '{}'); } catch { return {}; }
}
function saveExtra(d) { try { localStorage.setItem(SK, JSON.stringify(d)); } catch { /* تجاهل */ } }

// اشتقاق المستوى وXP من حقيبة الإنجازات الفعلية (نجمة = 10 XP)، مع تدرّجٍ لطيف
function derive() {
  const s = summary();
  const t = tier(s.total);
  const xp = s.total * 10;
  const pctNext = t.next ? Math.min(100, Math.round(((s.total - t.cur.min) / (t.next.min - t.cur.min)) * 100)) : 100;
  const ex = loadExtra();
  return {
    name: ex.name || 'أحمد محمد',
    levelName: t.cur.name,
    levelIcon: t.cur.icon,
    xp,
    stars: s.total,
    done: s.count,            // عدد الإنجازات المسجّلة فعلاً
    donePct: ex.donePct ?? 85,
    hifz: ex.hifz ?? '١٢ جزءًا',
    surah: ex.surah || 'سورة الأنفال',
    hours: ex.hours ?? '٢٤',
    tajweed: ex.tajweed ?? 92,
    pctNext,
    next: t.next,
  };
}

// بطاقة إحصاء مستقلة (كبسولة)
function capsule(ic, label, value, accent) {
  return `<div class="stg-cap"${accent ? ` style="--cap:${accent}"` : ''}>
    <span class="stg-cap-ic">${ic}</span>
    <span class="stg-cap-tx"><b>${value}</b><small>${esc(label)}</small></span>
  </div>`;
}

// بطاقة إجراء مستقلة في الصف السفلي
function actCard(c, ic, title, desc, href) {
  const dl = href[0] === '/' ? ' data-link' : '';
  return `<a class="stg-act" style="--c:${c}" href="${href}"${dl}>
    <span class="stg-act-ic">${ic}</span>
    <span class="stg-act-t">${esc(title)}</span>
    <span class="stg-act-d">${esc(desc)}</span>
    <span class="stg-act-go">ابدأ ‹</span>
  </a>`;
}

// ---- تعريف الشرائح الأربع ----
function slide1(d) {
  const bubble = `أهلاً يا <b>${esc(d.name.split(' ')[0])}</b>! 👋 أنا <b>زيكو</b>.<br>لوحتُك جاهزة — اختَر بطاقةً وابدأ! ✨`;
  return `<section class="stg-slide" data-s="1">
    <div class="stg-stage">
      <div class="stg-caps">
        <div class="stg-caps-h">📊 لوحة الطالب</div>
        <div class="stg-caps-grid">
          ${capsule('🏅', 'المستوى', esc(d.levelName), '#10b981')}
          ${capsule('⭐', 'نقاط الخبرة XP', toAr(d.xp), '#f59e0b')}
          ${capsule('📖', 'درس/سورة اليوم', esc(d.surah), '#38bdf8')}
          ${capsule('🧠', 'الحفظ', esc(d.hifz), '#a855f7')}
          ${capsule('⏱️', 'ساعات التفاعل', toAr(d.hours) + ' ساعة', '#22d3ee')}
          ${capsule('🎤', 'النطق والتجويد', toAr(d.tajweed) + '٪', '#ef4444')}
          ${capsule('🧑‍🎓', 'اسم الطالب', esc(d.name), '#34d399')}
          ${capsule('✅', 'الدروس المنجزة', toAr(d.donePct) + '٪', '#84cc16')}
        </div>
      </div>
      <div class="stg-mascot">
        ${guideHTML({ who: 'ziko', state: 'greet', mood: 'happy', size: 'l', text: bubble })}
      </div>
    </div>
    <div class="stg-acts">
      ${actCard('#10b981', '🏠', 'الرئيسية التفاعلية', 'كل دروسك وألعابك في مكان واحد', '/#learn')}
      ${actCard('#f59e0b', '🎮', 'ألعاب تعليمية', 'الذاكرة والتوصيل ومسرح الكلمات', '/memory')}
      ${actCard('#38bdf8', '🕌', 'مراجعة وحفظ', 'تحفيظ القرآن والمراجعة اليومية', '/quran')}
      ${actCard('#a855f7', '🎬', 'قصص تفاعلية', 'المكتبة السينمائية بأربعة أنماط', '/cinemax')}
    </div>
  </section>`;
}

function slide2() {
  return `<section class="stg-slide" data-s="2">
    <div class="stg-s-title">🎒 أنشطتك التفاعلية</div>
    <div class="stg-wide">
      ${actCard('#06b6d4', '🔡', 'الحروف الهجائية', '٢٨ حرفًا بوضع سينمائي ونطق', '/huruf-unit')}
      ${actCard('#ef4444', '🎵', 'المدود الطويلة', 'ا، و، ي — قصة وأمثلة ملوّنة', '/mad-unit')}
      ${actCard('#22c55e', '✦', 'التنوين', 'فتح وضم وكسر مع التلوين', '/tanween-unit')}
      ${actCard('#ff5a4d', '🎨', 'مسرح الكلمات', 'تلوين أل التعريف والتاء المربوطة', '/wordlab')}
      ${actCard('#d97706', '🧪', 'الأدوات التفاعلية', 'شجرة الإعراب والميزان الصرفي', '/tools')}
      ${actCard('#6d4bd8', '🖍️', 'سبورتي الذكية', 'رسم حرّ + وضع شرح العربية', '/sboard')}
    </div>
  </section>`;
}

function slide3(d) {
  const nextTxt = d.next
    ? `تبقّى ${toAr(Math.max(0, d.next.min - d.stars))} نجمة للوصول إلى «${esc(d.next.name)}» ${d.next.icon}`
    : 'بلغتَ أعلى مرتبة، أحسنت! 🎉';
  const bar = (label, pct, c) => `<div class="stg-prog"><div class="stg-prog-h"><span>${esc(label)}</span><b>${toAr(pct)}٪</b></div><div class="stg-prog-t"><span style="width:${pct}%;--c:${c}"></span></div></div>`;
  return `<section class="stg-slide" data-s="3">
    <div class="stg-s-title">🏆 تقدّمي وإنجازاتي</div>
    <div class="stg-prog-wrap">
      <div class="stg-medal">
        <div class="stg-medal-ic">${d.levelIcon}</div>
        <div class="stg-medal-tot">${toAr(d.stars)} <span>نجمة</span></div>
        <div class="stg-medal-tier">مرتبتُك: <b>${esc(d.levelName)}</b></div>
        <div class="stg-medal-bar"><span style="width:${d.pctNext}%"></span></div>
        <small>${nextTxt}</small>
      </div>
      <div class="stg-prog-list">
        ${bar('الدروس المنجزة', d.donePct, '#10b981')}
        ${bar('النطق والتجويد', d.tajweed, '#38bdf8')}
        ${bar('التقدّم للمرتبة التالية', d.pctNext, '#f59e0b')}
        <div class="stg-prog-foot">
          ${capsule('⭐', 'نقاط الخبرة', toAr(d.xp), '#f59e0b')}
          ${capsule('✅', 'إنجازات مسجّلة', toAr(d.done), '#84cc16')}
        </div>
      </div>
    </div>
  </section>`;
}

function slide4(d) {
  return `<section class="stg-slide" data-s="4">
    <div class="stg-s-title">🚀 ابدأ الآن</div>
    <div class="stg-cta">
      <a class="stg-act stg-act-lg" style="--c:#2563eb" href="/login#teacher" data-link>
        <span class="stg-act-ic">👨‍🏫</span><span class="stg-act-t">دخول المعلّم</span>
        <span class="stg-act-d">إدارة الدروس والطلاب والاستوديو</span><span class="stg-act-go">دخول ‹</span></a>
      <a class="stg-act stg-act-lg" style="--c:#0f9d58" href="/login#student" data-link>
        <span class="stg-act-ic">🧑‍🎓</span><span class="stg-act-t">دخول الطالب</span>
        <span class="stg-act-d">ادخل بالكود التعريفي من معلّمك</span><span class="stg-act-go">دخول ‹</span></a>
      <a class="stg-act stg-act-lg" style="--c:#e0a30a" href="/achievements" data-link>
        <span class="stg-act-ic">🎒</span><span class="stg-act-t">حقيبة إنجازاتي</span>
        <span class="stg-act-d">نجومك وأوسمتك في مكان واحد</span><span class="stg-act-go">افتح ‹</span></a>
      <a class="stg-act stg-act-lg" style="--c:#6d4bd8" href="/sboard" data-link>
        <span class="stg-act-ic">🖍️</span><span class="stg-act-t">السبّورة الذكية</span>
        <span class="stg-act-d">اشرح وارسم وفعّل وضع العربية</span><span class="stg-act-go">افتح ‹</span></a>
    </div>
  </section>`;
}

const TITLES = ['لوحة الطالب', 'الأنشطة التفاعلية', 'تقدّمي وإنجازاتي', 'ابدأ الآن'];

export function stagePage() {
  document.documentElement.classList.add('dashmode', 'immersive');
  const d = derive();
  const slides = [slide1(d), slide2(), slide3(d), slide4(d)];

  app.innerHTML = `<div class="stg-screen" dir="rtl">
    <div class="stg-frame stg-bg-${bgKey()}" id="stg-frame">
      <!-- الهيدر المدمج -->
      <header class="stg-hero">
        <div class="stg-hero-brand">
          <span class="stg-logo">۞</span>
          <span class="stg-brand-tx"><b>منصة الامتياز</b><small>لتعليم اللغة العربية</small></span>
        </div>
        <h1 class="stg-hero-title" id="stg-title">${esc(TITLES[0])}</h1>
        <div class="stg-hero-auth">
          <a class="stg-btn stg-btn-teacher" href="/login#teacher" data-link>👨‍🏫 دخول المعلم</a>
          <a class="stg-btn stg-btn-student" href="/login#student" data-link>🧑‍🎓 دخول الطالب</a>
        </div>
      </header>

      <!-- مسرح الشرائح -->
      <div class="stg-body" id="stg-body">
        ${slides.join('')}
      </div>

      <!-- شريط العرض السفلي -->
      <footer class="stg-foot">
        <button class="stg-nav" data-stg="prev" aria-label="السابق">⟶ السابق</button>
        <div class="stg-foot-mid">
          <span class="stg-count">الشريحة <b id="stg-cur">١</b> من ${toAr(slides.length)}</span>
          <div class="stg-dots" id="stg-dots">
            ${slides.map((_, i) => `<button class="stg-dot${i === 0 ? ' on' : ''}" data-stg="dot" data-i="${i}" aria-label="الشريحة ${toAr(i + 1)}"></button>`).join('')}
          </div>
        </div>
        <div class="stg-foot-end">
          <button class="stg-ic" data-stg="bg" aria-label="تغيير الخلفية" title="تغيير الخلفية: ${esc(BGS[bgIndex()].name)}">🎨</button>
          <button class="stg-ic" data-stg="full" aria-label="ملء الشاشة" title="ملء الشاشة">⛶</button>
          <a class="stg-ic" href="/" data-link aria-label="خروج" title="خروج">✕</a>
          <button class="stg-nav stg-nav-next" data-stg="next" aria-label="التالي">التالي ⟵</button>
        </div>
      </footer>
    </div>
  </div>`;

  // ---- منطق التنقّل بين الشرائح ----
  const bodyEl = document.getElementById('stg-body');
  const slideEls = Array.from(bodyEl.querySelectorAll('.stg-slide'));
  const titleEl = document.getElementById('stg-title');
  const curEl = document.getElementById('stg-cur');
  const dots = Array.from(document.querySelectorAll('.stg-dot'));
  let idx = 0;

  function show(n) {
    idx = Math.max(0, Math.min(slideEls.length - 1, n));
    slideEls.forEach((el, i) => el.classList.toggle('on', i === idx));
    dots.forEach((el, i) => el.classList.toggle('on', i === idx));
    titleEl.textContent = TITLES[idx];
    curEl.textContent = toAr(idx + 1);
  }
  show(0);

  const screen = document.querySelector('.stg-screen');
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('[data-stg]');
    if (!b) return;
    const a = b.dataset.stg;
    if (a === 'next') { e.preventDefault(); show(idx + 1); }
    else if (a === 'prev') { e.preventDefault(); show(idx - 1); }
    else if (a === 'dot') { e.preventDefault(); show(+b.dataset.i); }
    else if (a === 'full') {
      e.preventDefault();
      const el = document.querySelector('.stg-frame');
      if (!document.fullscreenElement) el.requestFullscreen?.(); else document.exitFullscreen?.();
    }
    else if (a === 'bg') {
      e.preventDefault();
      const ni = (bgIndex() + 1) % BGS.length; setBg(ni);
      const fr = document.getElementById('stg-frame');
      if (fr) { fr.className = 'stg-frame stg-bg-' + BGS[ni].key; }
      b.title = 'تغيير الخلفية: ' + BGS[ni].name;
    }
  });

  // تنقّل بلوحة المفاتيح (RTL: السهم الأيسر = التالي)
  const onKey = (e) => {
    if (!document.querySelector('.stg-screen')) { document.removeEventListener('keydown', onKey); return; }
    if (e.key === 'ArrowLeft' || e.key === 'PageDown') show(idx + 1);
    else if (e.key === 'ArrowRight' || e.key === 'PageUp') show(idx - 1);
  };
  document.addEventListener('keydown', onKey);
}

// ================================================================
// هيرو مضمّن للصفحة الرئيسية: تفتح الواجهة بنفس شكل العرض التقديمي
// (في تدفّق الصفحة، غير ثابت) مع نفس الخلفيات الأنيقة القابلة للتبديل.
// ================================================================
// الشريحة الأولى لهيرو الرئيسية (لوحة + شخصية + صف بطاقات بعنوان)
function heroSlide1(d, prof) {
  const nm = prof ? prof.split(' ')[0] : d.name.split(' ')[0];
  const bubble = `أهلاً يا <b>${esc(nm)}</b>! 👋 أنا <b>زيكو</b>.<br>لوحتُك جاهزة — اختَر بطاقةً وابدأ! ✨`;
  return `<section class="stg-slide on" data-s="1">
    <div class="stg-stage">
      <div class="stg-caps">
        <div class="stg-caps-h">📊 لوحة الطالب</div>
        <div class="stg-caps-grid">
          ${capsule('🏅', 'المستوى', esc(d.levelName), '#10b981')}
          ${capsule('⭐', 'نقاط الخبرة XP', toAr(d.xp), '#f59e0b')}
          ${capsule('📖', 'درس/سورة اليوم', esc(d.surah), '#38bdf8')}
          ${capsule('🧠', 'الحفظ', esc(d.hifz), '#a855f7')}
          ${capsule('⏱️', 'ساعات التفاعل', toAr(d.hours) + ' ساعة', '#22d3ee')}
          ${capsule('🎤', 'النطق والتجويد', toAr(d.tajweed) + '٪', '#ef4444')}
          ${capsule('🧑‍🎓', 'اسم الطالب', esc(prof || d.name), '#34d399')}
          ${capsule('✅', 'الدروس المنجزة', toAr(d.donePct) + '٪', '#84cc16')}
        </div>
      </div>
      <div class="stg-mascot">
        ${guideHTML({ who: 'ziko', state: 'greet', mood: 'happy', size: 'l', text: bubble })}
      </div>
    </div>
    <div class="stg-acts-h">🎯 الرئيسية التفاعلية <small>اضغط البطاقة وابدأ</small></div>
    <div class="stg-acts">
      ${actCard('#10b981', '🏠', 'الرئيسية التفاعلية', 'كل دروسك وألعابك في مكان واحد', '/#learn')}
      ${actCard('#f59e0b', '🎮', 'ألعاب تعليمية', 'الذاكرة والتوصيل ومسرح الكلمات', '/memory')}
      ${actCard('#38bdf8', '🕌', 'مراجعة وحفظ', 'تحفيظ القرآن والمراجعة اليومية', '/quran')}
      ${actCard('#a855f7', '🎬', 'قصص تفاعلية', 'المكتبة السينمائية بأربعة أنماط', '/cinemax')}
    </div>
  </section>`;
}

export function stageHeroHTML(opts = {}) {
  const d = derive();
  const prof = opts.name || '';
  const slides = [heroSlide1(d, prof), slide2(), slide3(d), slide4(d)];
  return `<section class="stg-hero-block stg-bg-${bgKey()}" id="stg-hero-block" dir="rtl">
    <header class="stg-hero">
      <div class="stg-hero-brand">
        <span class="stg-logo">۞</span>
        <span class="stg-brand-tx"><b>منصة الامتياز</b><small>لتعليم اللغة العربية</small></span>
      </div>
      <h1 class="stg-hero-title">منصة الامتياز لتعليم اللغة العربية وتحفيظ القرآن الكريم — الصفحة التعليمية التفاعلية</h1>
      <div class="stg-hero-auth"></div>
    </header>
    <div class="stg-body" id="stg-hbody">
      ${slides.join('')}
    </div>
    <footer class="stg-foot">
      <button class="stg-nav" data-stg="hprev" aria-label="السابق">⟶ السابق</button>
      <div class="stg-foot-mid">
        <span class="stg-count">الشريحة <b id="stg-hcur">١</b> من ${toAr(slides.length)}</span>
        <div class="stg-dots">
          ${slides.map((_, i) => `<button class="stg-dot${i === 0 ? ' on' : ''}" data-stg="hdot" data-i="${i}" aria-label="الشريحة ${toAr(i + 1)}"></button>`).join('')}
        </div>
      </div>
      <div class="stg-foot-end">
        <button class="stg-ic" data-stg="herobg" aria-label="تغيير الخلفية" title="تغيير الخلفية: ${esc(BGS[bgIndex()].name)}">🎨</button>
        <a class="stg-ic" href="/#learn" data-link aria-label="كل الدروس" title="كل الدروس والأنشطة">📚</a>
        <button class="stg-nav stg-nav-next" data-stg="hnext" aria-label="التالي">التالي ⟵</button>
      </div>
    </footer>
  </section>`;
}

// تحكّم هيرو الرئيسية: التنقّل بين الشرائح + تبديل الخلفية (مفوّض، مرة واحدة)
if (!window.__stageHeroCtl) {
  window.__stageHeroCtl = true;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('#stg-hero-block [data-stg]'); if (!b) return;
    const a = b.dataset.stg;
    if (a === 'herobg') {
      const ni = (bgIndex() + 1) % BGS.length; setBg(ni);
      const el = document.getElementById('stg-hero-block');
      if (el) el.className = 'stg-hero-block stg-bg-' + BGS[ni].key;
      b.title = 'تغيير الخلفية: ' + BGS[ni].name;
      return;
    }
    if (a !== 'hnext' && a !== 'hprev' && a !== 'hdot') return;
    e.preventDefault();
    const body = document.getElementById('stg-hbody'); if (!body) return;
    const sl = Array.from(body.querySelectorAll('.stg-slide'));
    const dots = Array.from(document.querySelectorAll('#stg-hero-block .stg-dot'));
    let cur = sl.findIndex((s) => s.classList.contains('on')); if (cur < 0) cur = 0;
    let ni = cur;
    if (a === 'hnext') ni = Math.min(sl.length - 1, cur + 1);
    else if (a === 'hprev') ni = Math.max(0, cur - 1);
    else ni = +b.dataset.i;
    sl.forEach((s, i) => s.classList.toggle('on', i === ni));
    dots.forEach((s, i) => s.classList.toggle('on', i === ni));
    const c = document.getElementById('stg-hcur'); if (c) c.textContent = toAr(ni + 1);
  });
}
