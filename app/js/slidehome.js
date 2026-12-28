// ================================================================
// واجهة الرئيسية: شريحة مطابقة للصورة المرجعية التي اعتمدها صاحب المشروع
// كل عنصر موضوع بإحداثيات الصورة نفسها (عرضها ٧٣٩ وحدة × ٤١٩ وحدة)،
// والوحدة ‎--u‎ تكبر وتصغر مع الشاشة فتبقى النِّسَب ثابتة. الأيقونات SVG بلا إيموجي.
// ================================================================
import { esc, toAr } from './ui.js';
import { summary, tier } from './achievements.js';

// ---- الخلفيات: الأولى هي خلفية الصورة وهي الافتراضية ----
const BK = 'imtiaz_home_bg';
const BGS = [['ref', 'الأصلية'], ['night', 'ليلي كحلي'], ['aurora', 'الشفق'], ['emerald', 'زمردي'], ['violet', 'بنفسجي'], ['space', 'فضائي'], ['sunset', 'غروب'], ['geo', 'هندسي']];
const bgI = () => { try { const i = +(localStorage.getItem(BK) || 0); return BGS[i] ? i : 0; } catch { return 0; } };

// ---- الأيقونات ----
const svg = (vb, body, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const line = (body) => svg('0 0 24 24', `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);
const BOOK = '<path d="M11.2 6.2C9 4.6 6 4.2 3.4 4.6v12.8c2.700-.4 5.600 0 7.800 1.600z"/><path d="M12.800 6.200c2.200-1.600 5.200-2 7.800-1.600v12.800c-2.700-.4-5.600 0-7.800 1.600z"/><path d="M2 6.500v13c3.500-.6 7-.2 10 1.300 3-1.500 6.500-1.900 10-1.300v-13" fill="none" stroke="currentColor" stroke-width="1.200"/>';
const MEDAL = (rib) => `<path d="M7 2h4l2.500 7h-4zM17 2h-4l-2.500 7h4z" fill="${rib}"/><circle cx="12" cy="15" r="7" fill="#f59e0b"/><circle cx="12" cy="15" r="5.200" fill="#fcd34d"/><path d="M12 11.600l1 2.200 2.400.3-1.700 1.600.4 2.400-2.100-1.200-2.100 1.200.4-2.400-1.700-1.600 2.400-.3z" fill="#f59e0b"/>`;
const I = {
  book: svg('0 0 24 24', `<g fill="currentColor">${BOOK}</g>`),
  bookc: svg('0 0 24 24', '<path d="M2 6v13.500c3.500-.8 7-.3 10 1.200 3-1.500 6.500-2 10-1.200V6z" fill="#8b5a33"/><path d="M11.500 6C9 4.300 6 3.900 3.500 4.400v13c2.700-.5 5.700 0 8 1.500z" fill="#fff1d8"/><path d="M12.500 6c2.500-1.700 5.500-2.100 8-1.600v13c-2.700-.5-5.700 0-8 1.500z" fill="#f3d9b1"/>'),
  trophy: svg('0 0 24 24', '<path d="M6 5H2.500c0 4 1.500 6.500 5 7M18 5h3.500c0 4-1.500 6.500-5 7" fill="none" stroke="#f59e0b" stroke-width="1.800"/><path d="M6 3h12v6c0 4-2.500 6.500-6 6.500S6 13 6 9z" fill="#fbbf24"/><path d="M8 3h3v11c-2-.8-3-2.800-3-5z" fill="#fde68a"/><path d="M11 15h2v3h-2z" fill="#d97706"/><path d="M7.500 18h9v3h-9z" fill="#b45309"/>'),
  star: svg('0 0 24 24', '<path d="M12 2.500l2.900 6.100 6.700.9-4.900 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.400 9.500l6.700-.9z" fill="#ffd54a" stroke="#ffe48a" stroke-width=".8" stroke-linejoin="round"/>'),
  rosette: svg('0 0 24 24', '<path d="M8 13l-2.500 9 4-1.800L12 22l2.500-1.800 4 1.800L16 13z" fill="#d97706"/><circle cx="12" cy="9" r="7.500" fill="#f59e0b"/><circle cx="12" cy="9" r="5.300" fill="#fde08a"/><circle cx="12" cy="9" r="3" fill="#f7b733"/>'),
  clock: svg('0 0 24 24', '<circle cx="12" cy="12" r="10" fill="#8fb4ff"/><circle cx="12" cy="12" r="8.300" fill="#6f98ee"/><path d="M12 7v5.500l3.500 2" fill="none" stroke="#1e2f5c" stroke-width="2" stroke-linecap="round"/>'),
  mic: svg('0 0 24 24', '<rect x="8.500" y="2" width="7" height="13" rx="3.500" fill="#7fa6f5"/><path d="M5 11c0 4.500 3 7 7 7s7-2.500 7-7M12 18v3.500M8.500 21.500h7" fill="none" stroke="#4d6fc0" stroke-width="1.900" stroke-linecap="round"/>'),
  clip: svg('0 0 24 24', '<rect x="4" y="4" width="16" height="18" rx="2" fill="#3fb8a0"/><rect x="8.500" y="2" width="7" height="4" rx="1.300" fill="#8fe3d0"/><path d="M7.500 11l1.200 1.200 2-2.200M13 11.500h4M7.500 16l1.200 1.200 2-2.200M13 16.500h4" fill="none" stroke="#134e48" stroke-width="1.500" stroke-linecap="round"/>'),
  boy: svg('0 0 24 24', '<circle cx="12" cy="12" r="12" fill="#e6f1f8"/><path d="M4.500 21.400C5.500 17.500 8.500 16 12 16s6.500 1.500 7.500 5.400A12 12 0 0 1 12 24a12 12 0 0 1-7.500-2.600z" fill="#16a34a"/><rect x="10" y="13" width="4" height="4.500" fill="#e8a77c"/><circle cx="12" cy="10.500" r="4.600" fill="#f6bd94"/><path d="M7 10.500C6.500 6 9 4 12.300 4S17.500 6 17 10.500c-.6-1.800-1.500-2.700-2.500-3-2 .8-4.500.8-6 .3-.8.700-1.300 1.700-1.500 2.700z" fill="#3b2a22"/>'),
  gear: svg('0 0 24 24', `<g fill="#8fe0b4" stroke="#4fae82" stroke-width=".5">${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<rect x="10" y="1" width="4" height="5" rx="1" transform="rotate(${r} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="8"/></g><circle cx="12" cy="12" r="5" fill="#2f9468"/><circle cx="12" cy="12" r="2.600" fill="#b6f0d0"/>`),
  teach: svg('0 0 24 24', '<path d="M9 4h13v12h-8" fill="none" stroke="currentColor" stroke-width="1.700"/><circle cx="6.500" cy="10" r="3" fill="currentColor"/><path d="M1 20c0-4 2.200-6 5.500-6s5.500 2 5.500 6z" fill="currentColor"/>'),
  grad: svg('0 0 24 24', '<path d="M12 1.500L2.500 5.500 12 9.500l9.500-4z" fill="currentColor"/><path d="M20.500 6v5" stroke="currentColor" stroke-width="1.300"/><path d="M7.500 8.600v3.200a4.500 4.500 0 0 0 9 0V8.600L12 10.500z" fill="currentColor"/><path d="M3.500 22.500c0-4 3.500-5.800 8.500-5.800s8.500 1.800 8.500 5.800z" fill="currentColor"/>'),
  pad: svg('0 0 24 24', '<path d="M7 6h10c3 0 4.200 2.300 4.800 6 .6 3.600.2 6.500-1.900 6.500-1.800 0-2.900-2.500-4.300-3.500H8.400C7 16 5.900 18.500 4.100 18.500 2 18.500 1.600 15.600 2.200 12 2.800 8.300 4 6 7 6z" fill="currentColor"/><path d="M7.800 8.500v4M5.800 10.500h4" stroke="#c93043" stroke-width="1.600"/><g fill="#c93043"><circle cx="16.200" cy="8.700" r=".9"/><circle cx="16.200" cy="12.300" r=".9"/><circle cx="14.400" cy="10.500" r=".9"/><circle cx="18" cy="10.500" r=".9"/></g>'),
  sound: svg('0 0 24 24', '<path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="M16 8.500c1.500 2 1.500 5 0 7M18.800 6c2.900 3.500 2.900 8.500 0 12" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/>'),
  medal: svg('0 0 24 24', MEDAL('#c4a6f5')),
  abc: svg('0 0 24 24', '<text x="12" y="17.500" text-anchor="middle" font-size="15" font-weight="800" fill="currentColor">أب</text>'),
  mad: svg('0 0 24 24', '<text x="12" y="18" text-anchor="middle" font-size="19" font-weight="800" fill="currentColor">آ</text>'),
  tan: svg('0 0 24 24', '<text x="12" y="18" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor">بً</text>'),
  tools: line('<path d="M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9"/>'),
  pen: line('<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19z M14 6.500l3.500 3.500"/>'),
  // أيقونات شريط العرض
  show: line('<path d="M3 4h18M4.500 4v10h15V4M12 14v4M8 20.500l4-2.500 4 2.500"/>'),
  grid: line('<rect x="4" y="4" width="6" height="6" rx="1.500"/><rect x="14" y="4" width="6" height="6" rx="1.500"/><rect x="4" y="14" width="6" height="6" rx="1.500"/><rect x="14" y="14" width="6" height="6" rx="1.500"/>'),
  win: line('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h5l1.500-4"/>'),
  mark: line('<path d="M6.500 3.500h11v17l-5.500-4-5.500 4z"/>'),
  play: line('<circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z" fill="currentColor"/>'),
  pause: line('<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>'),
  set: line('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  lt: line('<path d="M15 5l-7 7 7 7"/>'), gt: line('<path d="M9 5l7 7-7 7"/>'),
  min: line('<path d="M5 12h14"/>'), max: line('<rect x="6" y="6" width="12" height="12"/>'), x: line('<path d="M6 6l12 12M18 6L6 18"/>'),
};

// زيكو كما في الصورة: رأس كبير، ذراعان سماويتان، وهالة خفيفة
const ROBOT = `<svg viewBox="236 436 384 540" role="img" aria-label="زيكو الروبوت"><defs>
  <linearGradient id="ixW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d5dfea"/></linearGradient>
  <linearGradient id="ixB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a5e0f7"/><stop offset="1" stop-color="#79c4e6"/></linearGradient>
  <linearGradient id="ixS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2b4d"/><stop offset="1" stop-color="#101a35"/></linearGradient></defs>
  <rect x="422" y="478" width="13" height="62" fill="url(#ixB)"/><circle class="ix-bulb" cx="428" cy="466" r="20" fill="#ffc04d"/><circle cx="422" cy="459" r="6" fill="#ffe3a3"/>
  <g class="ix-arm"><rect x="560" y="722" width="44" height="150" rx="22" fill="url(#ixB)" transform="rotate(-4 582 730)"/><circle cx="589" cy="882" r="27" fill="#8fd3ef"/></g>
  <g><rect x="252" y="722" width="44" height="150" rx="22" fill="url(#ixB)" transform="rotate(4 274 730)"/><circle cx="267" cy="882" r="27" fill="#a5e0f7"/></g>
  <rect x="328" y="915" width="66" height="54" rx="16" fill="url(#ixB)"/><rect x="462" y="915" width="66" height="54" rx="16" fill="url(#ixB)"/>
  <rect x="304" y="735" width="248" height="205" rx="62" fill="url(#ixW)"/><rect x="350" y="798" width="155" height="100" rx="26" fill="#c6d6e3" stroke="#a9bccd" stroke-width="3"/>
  <rect x="273" y="533" width="310" height="250" rx="84" fill="url(#ixW)"/><rect x="310" y="572" width="236" height="170" rx="54" fill="url(#ixS)"/>
  <g fill="none" stroke="#4fdcf5" stroke-linecap="round"><path d="M351 662q26-36 51 0M454 662q26-36 51 0" stroke-width="12"/><path d="M388 706q40 30 80 0" stroke-width="8"/></g></svg>`;

// الشريط الأخضر المنحني والزخارف (إحداثيات داخل الإطار ٧١٥×٣٧٧)
const DECO = `<svg class="ix-deco" viewBox="0 0 715 377" preserveAspectRatio="none" aria-hidden="true"><defs>
  <linearGradient id="ixG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#077a55"/><stop offset=".55" stop-color="#0b9560"/><stop offset="1" stop-color="#12a869"/></linearGradient>
  <linearGradient id="ixL" gradientUnits="userSpaceOnUse" x1="171" y1="0" x2="544" y2="0"><stop offset=".2" stop-color="#ffe98a" stop-opacity="0"/><stop offset=".5" stop-color="#ffe98a"/><stop offset=".8" stop-color="#ffe98a" stop-opacity="0"/></linearGradient>
  <linearGradient id="ixF" gradientUnits="userSpaceOnUse" x1="0" y1="290" x2="0" y2="392"><stop offset="0" stop-color="#1f6a66" stop-opacity=".8"/><stop offset="1" stop-color="#1f6a66" stop-opacity="0"/></linearGradient>
  <linearGradient id="ixD" gradientUnits="userSpaceOnUse" x1="0" y1="311" x2="0" y2="392"><stop offset="0" stop-color="#2b4470"/><stop offset="1" stop-color="#2b4470" stop-opacity="0"/></linearGradient>
  <linearGradient id="ixT" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffd86b" stop-opacity="0"/><stop offset="1" stop-color="#ffe08a"/></linearGradient></defs>
  <g class="ix-orn" fill="none" stroke="#2b5a78" stroke-opacity=".55"><circle cx="722" cy="58" r="85"/><circle cx="722" cy="58" r="65" fill="#23406a" fill-opacity=".25"/><path d="M595 66v36h48M680 158h35" stroke-opacity=".4"/>
    <path d="M612 80l9 5-9 5z" fill="#2b5a78" stroke="none" opacity=".7"/><path d="M606 114q6-3 11 0 5-3 11 0v15q-6-3-11 0-5-3-11 0zM617 114v15"/><circle cx="656" cy="119" r="6" fill="#1f5a63" stroke="none"/>
    <g fill="#35557d" stroke="none">${[0, 1].map((x) => [0, 1, 2, 3, 4].map((y) => `<circle cx="${696 + x * 7}" cy="${164 + y * 6}" r="1.300"/>`).join('')).join('')}</g></g>
  <g class="ix-orn"><path d="M75 325l48-26q22 34 19 78H92z" fill="url(#ixF)" opacity=".5"/><g fill="none" stroke="url(#ixF)"><circle cx="12" cy="363" r="80"/><circle cx="12" cy="363" r="63"/><path d="M80 302l22-21" stroke="#1f6a66"/><rect stroke="#1f6a66" x="60" y="268" width="21" height="16" rx="2"/><path stroke="#1f6a66" d="M64 273h12M64 277h8"/></g><circle cx="10" cy="368" r="57" fill="url(#ixD)"/><circle cx="59" cy="318" r="5.500" fill="#1f6a66"/>
    <g fill="#2a7268"><circle cx="108" cy="325" r="4.500"/><path d="M100 339q0-8 8-8t8 8z"/><path d="M119 329h6v-3l5 4.500-5 4.500v-3h-6z"/></g></g>
  <path class="ix-band" d="M0 0H715V65H0z" fill="#0d5a45" fill-opacity=".78"/><path class="ix-edge" d="M0 65H715" stroke="#1d7f62" stroke-opacity=".6"/>
  <path d="M0 0H715V5H627C600 5 594 25 585 38 576 53 566 73 544 73H171C149 73 140 53 131 38 122 25 116 5 93 5H0z" fill="url(#ixG)"/>
  <path d="M627 5C600 5 594 25 585 38 576 53 566 73 544 73H171C149 73 140 53 131 38 122 25 116 5 93 5" fill="none" stroke="#3fd39a" stroke-opacity=".55"/><path d="M171 73H544" stroke="url(#ixL)" stroke-width="1.600"/>
  <g fill="#ffd34f"><path d="M539 12q1 4.500 5 5-4 .5-5 5-1-4.500-5-5 4-.5 5-5zM180 46q1.200 5.500 6 6-4.800.5-6 6-1.200-5.500-6-6 4.800-.5 6-6z"/><circle cx="544.500" cy="35" r="2.400" fill="#ffe08a"/></g><circle cx="172" cy="27" r="2.400" fill="#5fd09a"/>
  <path d="M516 57q22 0 28-22" fill="none" stroke="url(#ixT)" stroke-width="1.500"/></svg>`;

const stat = (x, y, h, ic, txt) => `<div class="ix-stat" style="--x:${x};--y:${y};--h:${h}">${I[ic]}<span>${txt}</span></div>`;
const card = (x, c, ic, t, href) => `<a class="ix-card ix-${c}" style="--x:${x}" href="${href}" data-link><i>${I[ic]}</i><b>${t}</b></a>`;

function slides(name) {
  const s = summary(); const t = tier(s.total);
  const pct = t.next ? Math.round(((s.total - t.cur.min) / (t.next.min - t.cur.min)) * 100) : 100;
  return [
    // ١) الشريحة المطابقة للصورة. الأرقام تجريبية كما كانت في الواجهة السابقة إلى أن تُربط بتتبّع فعلي
    `<div class="ix-bub">أهلاً! <b>أنا زيكو</b>، هنتعلم ونلعب سوا،<br>اضغط أي بطاقة تحت وابدأ المغامرة! <em>✨</em></div>
    <div class="ix-robot">${ROBOT}</div>
    <div class="ix-stats" title="بيانات تجريبية">
      ${stat(213, 130, 25, 'trophy', 'المستوى: المتقدم')}
      <div class="ix-xp">${I.star}<span>١,٤٥٠ XP</span></div>
      ${stat(213, 163, 29, 'bookc', 'سورة مراجعة اليوم: الأنفال')}
      ${stat(57, 163, 29, 'rosette', 'الحفظ: <u></u> ١٢ جزءًا')}
      ${stat(213, 200, 29, 'clock', 'ساعات التفاعل المباشر: ٢٤ ساعة')}
      ${stat(57, 200, 29, 'mic', 'مستوى النطق والتجويد: ٩٢٪')}
      ${stat(213, 237.5, 29.5, 'clip', 'الدروس المنجزة: ٨٥٪')}
      ${stat(57, 237.5, 29.5, 'boy', 'الطالب: ' + esc(name || 'أحمد محمد'))}
    </div>
    <h2 class="ix-sec">الرئيسية التفاعلية <small>اضغط البطاقة وابدأ</small></h2>
    <div class="ix-cards">
      ${card(582, 'g', 'book', 'الرئيسية التفاعلية', '/#learn')}${card(473, 'r', 'pad', 'ألعاب تعليمية', '/memory')}${card(364, 'b', 'sound', 'مراجعة وحفظ', '/quran')}${card(255, 'v', 'medal', 'قصص تفاعلية', '/cinemax')}
    </div>`,
    `<h2 class="ix-h">أنشطتك التفاعلية</h2><div class="ix-more">
      ${card(0, 'b', 'abc', 'الحروف الهجائية', '/huruf-unit')}${card(0, 'r', 'mad', 'المدود الطويلة', '/mad-unit')}${card(0, 'g', 'tan', 'التنوين', '/tanween-unit')}
      ${card(0, 'v', 'star', 'مسرح الكلمات', '/wordlab')}${card(0, 'r', 'tools', 'الأدوات التفاعلية', '/tools')}${card(0, 'b', 'pen', 'سبورتي الذكية', '/sboard')}</div>`,
    `<h2 class="ix-h">تقدّمي وإنجازاتي</h2><div class="ix-prog"><div class="ix-tier">${I.trophy}<b>${esc(t.cur.name)}</b></div>
      <p><b>${toAr(s.total)}</b> نجمة، و<b>${toAr(s.count)}</b> إنجاز مسجّل</p><div class="ix-bar"><i style="width:${pct}%"></i></div>
      <p>${t.next ? `باقي ${toAr(t.next.min - s.total)} نجمة وتوصل لمرتبة «${esc(t.next.name)}»` : 'وصلت لأعلى مرتبة، أحسنت!'}</p></div>`,
    `<h2 class="ix-h">ابدأ الآن</h2><div class="ix-more ix-two">
      ${card(0, 'b', 'teach', 'دخول المعلم', '/login#teacher')}${card(0, 'g', 'grad', 'دخول الطالب', '/login#student')}${card(0, 'v', 'medal', 'حقيبة إنجازاتي', '/achievements')}${card(0, 'r', 'pen', 'سبورتي الذكية', '/sboard')}</div>`,
  ];
}

export function slideHomeHTML({ name = '' } = {}) {
  const sl = slides(name); const b = (a, ic, tip) => `<button type="button" data-ix="${a}" title="${tip}" aria-label="${tip}">${I[ic]}</button>`;
  return `<div class="ix-bg stg-bg-${BGS[bgI()][0]}" id="ix-bg" aria-hidden="true"></div><section class="ix" id="ix" dir="rtl"><div class="ix-in">
    <div class="ix-top"><span class="ix-tt"><i></i>منصة الامتياز لتعليم اللغة العربية</span><span class="ix-wb">${b('learn', 'min', 'انزل لكل الدروس')}${b('full', 'max', 'ملء الشاشة')}${b('close', 'x', 'إغلاق العرض والنزول للدروس')}</span></div>
    <div class="ix-frame stg-bg-${BGS[bgI()][0]}" id="ix-frame"></div>
    <div class="ix-hd">${DECO}
      <div class="ix-brand"><i>${I.book}</i><span><b>منصة الامتياز</b><small>لتعليم اللغة العربية</small></span></div>
      <h1 class="ix-title"><i>${I.gear}</i><span>منصة الامتياز لتعليم اللغة العربية وتحفيظ القرآن <br>الكريم — الصفحة التعليمية التفاعلية</span><i>${I.gear}</i></h1>
      <nav class="ix-auth"><a class="t" href="/login#teacher" data-link>${I.teach}<span>دخول المعلم</span></a><a class="s" href="/login#student" data-link>${I.grad}<span>دخول الطالب</span></a></nav>
    </div>
    ${sl.map((h, i) => `<div class="ix-slide ix-s${i + 1}${i ? '' : ' on'}"${i ? ' hidden' : ''}>${h}</div>`).join('')}
    <footer class="ix-ft"><span class="ix-fr"><span>الشريحة <b id="ix-n">١</b> من ${toAr(sl.length)}</span><button type="button" data-ix="prev">${I.gt}<span>السابق</span></button><button type="button" data-ix="next"><span>التالي</span>${I.lt}</button></span>
      <span class="ix-fl">${b('prev', 'gt', 'الشريحة السابقة')}${b('play', 'play', 'تشغيل تلقائي')}${b('next', 'lt', 'الشريحة التالية')}${b('ach', 'mark', 'حقيبة إنجازاتي')}${b('bg', 'win', 'تغيير الخلفية')}<button type="button" data-look="x" title="الإعدادات والمقاس" aria-label="الإعدادات والمقاس">${I.set}</button>${b('learn', 'grid', 'كل الدروس')}${b('full', 'show', 'ملء الشاشة')}</span></footer>
  </div></section>`;
}

// ---- التحكّم ----
let iv = null; let io = null; let ro = null;
const list = () => [...document.querySelectorAll('#ix .ix-slide')];
function show(n) {
  const l = list(); const k = Math.max(0, Math.min(l.length - 1, n));
  l.forEach((e, i) => { e.hidden = i !== k; e.classList.toggle('on', i === k); });
  fit();
  const c = document.getElementById('ix-n'); if (c) c.textContent = toAr(k + 1);
}
// خط المنصة قابل للتغيير من الإعدادات، والخطوط العريضة قد تتجاوز أماكنها: نصغّر النص بقدر الزيادة فقط
function fit() {
  const inn = document.querySelector('#ix .ix-in'); if (!inn) return;
  const u = inn.clientWidth / 739; const tall = matchMedia('(max-width:760px) and (orientation:portrait)').matches; const rg = document.createRange();
  // العرض المتاح لكل نوع بوحدات الشريحة (صفر = عرض العنصر نفسه)
  const rooms = [['.ix-title span', tall ? -1 : 306], ['.ix-brand span', tall ? -1 : 70], ['.ix-auth span', 59], ['.ix-xp span', tall ? -1 : 45], ['.ix-stat span', 0], ['.ix-card b', 0], ['.ix-bub', 0]];
  for (const [q, r] of rooms) document.querySelectorAll('#ix ' + q).forEach((e) => {
    e.style.fontSize = ''; if (r < 0 || !e.offsetParent) return;
    const c = getComputedStyle(e); rg.selectNodeContents(e); const need = rg.getBoundingClientRect().width;
    const room = r ? r * (tall ? inn.clientWidth / 300 : u) : e.matches('.ix-stat span') ? (() => { const p = getComputedStyle(e.parentElement); return e.parentElement.clientWidth - parseFloat(p.paddingLeft) - parseFloat(p.paddingRight) - parseFloat(p.columnGap) - e.previousElementSibling.getBoundingClientRect().width; })()
      : e.matches('.ix-card b') ? e.parentElement.clientWidth * 0.94 : e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
    if (need > room + 1) e.style.fontSize = `${(parseFloat(c.fontSize) * room / need * 0.98).toFixed(2)}px`;
  });
}
const cur = () => list().findIndex((e) => !e.hidden);
function play(on) {
  clearInterval(iv); iv = null;
  if (on) iv = setInterval(() => { const l = list(); if (!l.length) return play(false); show((cur() + 1) % l.length); }, 6000);
  const b = document.querySelector('#ix [data-ix=play]'); if (b) b.innerHTML = on ? I.pause : I.play;
}
const toLessons = async () => { if (document.fullscreenElement) await document.exitFullscreen().catch(() => {}); document.getElementById('learn')?.scrollIntoView({ behavior: 'smooth' }); };

// تُستدعى بعد رسم الرئيسية: تُخفي الشعار والأزرار العائمة ما دامت الشريحة ظاهرة، فتعود مع النزول للدروس
export function bindSlideHome() {
  play(false); io?.disconnect();
  const el = document.getElementById('ix'); if (!el) return;
  io = new IntersectionObserver(([e]) => document.documentElement.classList.toggle('ixview', e.isIntersecting && e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] });
  io.observe(el);
  document.documentElement.classList.add('ixview', 'ixhome');
  // محاذاة أقسام الدروس مع حافتي محتوى الشريحة (٦٢٥ من ٧٣٩ وحدة) مهما كان مقاسها
  ro?.disconnect(); const inn = el.querySelector('.ix-in');
  ro = new ResizeObserver(() => { document.documentElement.style.setProperty('--ixc', `${Math.round((inn.offsetWidth * 625) / 739)}px`); fit(); }); ro.observe(inn);
  fit(); document.fonts?.ready.then(fit);
}
addEventListener('lookchange', () => { fit(); document.fonts?.ready.then(fit); });
export function leaveSlideHome() { play(false); io?.disconnect(); ro?.disconnect(); document.documentElement.classList.remove('ixview', 'ixhome'); }

document.addEventListener('click', (e) => {
  // داخل ملء الشاشة: نخرج منه قبل الانتقال لصفحة أخرى
  if (e.target.closest('#ix a[data-link]') && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  // لوحة الإعدادات خارج الشريحة، فلا تظهر في ملء الشاشة
  if (e.target.closest('#ix [data-look]') && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const b = e.target.closest('#ix [data-ix]'); if (!b) return;
  const a = b.dataset.ix;
  if (a === 'next') show(cur() + 1);
  else if (a === 'prev') show(cur() - 1);
  else if (a === 'play') play(!iv);
  else if (a === 'learn' || a === 'close') toLessons();
  else if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else document.getElementById('ix').requestFullscreen?.().catch(() => {}); }
  else if (a === 'ach') { const l = document.createElement('a'); l.href = '/achievements'; l.dataset.link = ''; document.getElementById('ix').append(l); l.click(); }
  else if (a === 'bg') {
    const n = (bgI() + 1) % BGS.length; try { localStorage.setItem(BK, n); } catch { /* تجاهل */ }
    for (const k of ['frame', 'bg']) document.getElementById('ix-' + k).className = `ix-${k} stg-bg-${BGS[n][0]}`; b.title = 'الخلفية: ' + BGS[n][1];
  }
});
document.addEventListener('keydown', (e) => {
  if (document.fullscreenElement?.id !== 'ix') return;
  if (e.key === 'ArrowLeft' || e.key === 'PageDown') show(cur() + 1);
  else if (e.key === 'ArrowRight' || e.key === 'PageUp') show(cur() - 1);
});
