// منصة الامتياز — الواجهة متعددة الجهات
// المسارات:
//   /              الرئيسية: للزائر دروس واختبارات بلا دخول، وللمسجّل اختيار الجهة
//   /login         دخول المعلمين والإدارة بالبريد
//   /lesson/<id>   /quiz/<id>   درس واختبار مركزي للزائر (الدرجة لا تُحفظ)
//   /s/<قسم>       دروس واختبارات قسم واحد     /board   السبورة التفاعلية للتدريب
//   /admin         لوحة المدير العام
//   /k#<رمز>        الدخول بكرت الباركود
//   /<جهة>          صفحة الجهة ولوحتها حسب الدور
//   /<جهة>/<تبويب>  /<جهة>/lesson/<id>  /<جهة>/quiz/<id>
import './look.js';
import { sb, configured, callFn } from './sb.js';
import { setDock } from './dock.js';
import { boardHTML, mountBoard, setBoardLessons, setBoardExit, setBoardLive, setBoardSession, setBoardTeacher, setBoardTest } from './board.js';
import { SKINS3 } from './look.js';
import { startPresence, hideCallBtn } from './presence.js';
import { renderKanban } from './kanban.js';
import { renderMatrix } from './matrix.js';
import { renderCanvas } from './canvas-board.js';
import { fansHTML } from './lessonfan.js';
import { guideHTML } from './characters.js';
import { kidsLessonPage } from './kidslesson.js';
import { smartBoardPage } from './smartboard.js';
import { sboardPage } from './sboard.js';
import { wordLabPage } from './wordlab.js';
import { cinemaxPage } from './cinemax.js';
import { achievementsPage } from './achievements.js';
import { stagePage } from './stage.js';
import { fileLibraryPage } from './fileimport.js';
import { laamUnitPage } from './laamunit.js';
import { hurufUnitPage } from './hurufunit.js';
import { madUnitPage } from './madunit.js';
import { tanweenUnitPage } from './tanweenunit.js';
import { toolsPage } from './edutools.js';
import { lessonPage as fullLessonPage } from './lessonfull.js';
import { quranPage } from './quran-kids.js';
import { openLessonEditor, deleteLesson, lessonFilesView } from './lessonedit.js';
import { laamPage } from './laam.js';
import { memoryPage } from './memory.js';
import { connectPage } from './connect.js';
import { openLive } from './live.js';
import { openSession } from './session.js';
import { openPresentation } from './present.js';
import { renderLessonExperience } from './lessonview.js';
import { HERO_ART, WA_SVG } from './art.js';
import { $, esc, ico, LOGO, toAr, toEn, fmtDate, toast, modal, closeModal, ph, empty, download, csv, randomToken, sha256, errMsg } from './ui.js';
import { quizView, bindQuiz } from './quiz.js';

const S = { session: null, profile: null, mems: [], sections: [], tenant: null, roles: [], cache: {} };
const app = $('#app');
const ROLE_AR = { tenant_admin: 'مدير الجهة', supervisor: 'مشرف', teacher: 'معلم', student: 'طالب', guardian: 'ولي أمر' };
const RESERVED = new Set(['admin', 'k', 'login', 'lesson', 'quiz', 'board', 'quran', 'laam', 'memory', 'connect', 'kids', 'smart', 'sboard', 'cinemax', 'achievements', 'stage', 'wordlab', 'files', 'laam-unit', 'huruf-unit', 'mad-unit', 'tanween-unit', 'tools', 'flesson', 'css', 'js']);
const WA = 'https://wa.me/966566633920';

// ---------------------------------------------------------------- التنقل
export function go(path) {
  if (location.pathname !== path) history.pushState(null, '', path);
  route();
}
window.addEventListener('popstate', route);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]');
  if (a && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    const [path, hash] = a.getAttribute('href').split('#');
    if (hash && location.pathname === (path || '/')) { document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }); return; }
    if (location.pathname + location.hash !== a.getAttribute('href')) history.pushState(null, '', a.getAttribute('href'));
    route(); if (!hash) scrollTo(0, 0);
  }
});

const has = (...r) => r.some((x) => S.roles.includes(x));
const isStaff = () => has('tenant_admin', 'supervisor', 'teacher');
const canTeach = () => has('tenant_admin', 'teacher');

// ---------------------------------------------------------------- الإطار
function header() {
  const t = S.tenant;
  const brand = `<a class="bchip" href="${t ? '/' + esc(t.slug) : '/'}" data-link aria-label="الرئيسية">${LOGO}<span class="btx"><span class="bname">${esc(t ? t.name : 'منصة الامتياز')}</span><span class="bsub">بإشراف <b>أ. أبوالفتوح خفاجة</b></span></span></a>`;
  const user = S.session
    ? `<div class="hmenu">${S.profile?.is_super_admin ? `<a class="btn sm ghost" href="/admin" data-link>${ico('gear')} المدير العام</a>` : ''}${S.mems.length > 1 || (S.tenant && !S.mems.length) ? `<a class="btn sm ghost" href="/" data-link>${ico('grid')} جهاتي</a>` : ''}<span class="who">${esc(S.profile?.full_name || S.session.user.email)}</span>${(S.session.user.email || '').endsWith('@students.fatouhtony.workers.dev') ? '' : `<button class="btn sm ghost" id="setpw">🔑 كلمة المرور</button>`}<button class="btn sm ghost" id="logout">${ico('out')} خروج</button></div>`
    : `<div class="hmenu"><a class="btn sm gold" href="/login" data-link>${ico('users')} دخول المعلمين</a></div>`;
  $('#hdr').innerHTML = `<div class="hrow">${brand}${user}</div>`;
  const lo = $('#logout');
  if (lo) lo.onclick = async () => { await sb.auth.signOut(); S.cache = {}; go('/'); };
  const sp = $('#setpw'); if (sp) sp.onclick = passwordForm;
}
// الهيكل الجديد الموحّد (شريط علوي + سفلي) لكل الصفحات العامة — يخفي الهيدر والدوك القديمين
function publicChrome(active = 'home') {
  document.documentElement.classList.add('dashmode');
  // الشريط العلوي: ثابت ومبسّط — اللوجو والبحث فقط
  let top = document.getElementById('ntop');
  if (!top) { top = document.createElement('header'); top.id = 'ntop'; document.body.appendChild(top); }
  top.className = 'dtop';
  top.innerHTML = `<a class="dbrand" href="/" data-link style="text-decoration:none;color:inherit"><span class="dbk">📖</span><div><b>منصة الامتياز <span class="verbadge">نسخة جديدة ✦</span></b><span>لتعليم اللغة العربية</span></div></a>`;
  // المهام والثيمات: تظهر من العدم على شكل أيقونات (رصيف يُكشف عند قرب المؤشر من الحافة السفلية)
  let nav = document.getElementById('nnav');
  if (!nav) { nav = document.createElement('nav'); nav.id = 'nnav'; document.body.appendChild(nav); }
  nav.className = 'ndock';
  const ib = (k, href, emj, lbl, link) => `<a href="${href}"${link ? ' data-link' : ''} class="ndk${active === k ? ' on' : ''}" title="${lbl}" aria-label="${lbl}"><span class="ni">${emj}</span></a>`;
  // رصيف المهام: أيقونات كبيرة مستقلة على يمين الصفحة + بحث + إعدادات (كل المظهر)
  nav.innerHTML = `<button class="ndock-grip" id="ndgrip" aria-label="إظهار المهام">⋯</button>
    <div class="ndock-row">
      <button class="ndk ndk-act" id="ndsearch" title="بحث" aria-label="بحث"><span class="ni">🔍</span></button>
      ${ib('home', '/', '🏠', 'الرئيسية', true)}${ib('learn', '/#learn', '📚', 'الدروس', false)}${ib('board', '/board', '🖊️', 'السبورة', true)}${ib('acct', '/login', S.session ? '👤' : '🔑', S.session ? 'حسابي' : 'دخول', true)}
      <a href="${WA}" target="_blank" rel="noopener" class="ndk" title="واتساب" aria-label="واتساب"><span class="ni">💬</span></a>
      <button class="ndk ndk-act" id="ndset" data-look="x" title="الإعدادات والمظهر" aria-label="الإعدادات"><span class="ni">⚙️</span></button>
    </div>`;
  const nds = nav.querySelector('#ndsearch');
  if (nds) nds.addEventListener('click', (e) => { e.stopPropagation(); openSearch(); });
  // أيقونتا الدخول السريع (معلّم/طالب) أعلى اليسار بشكل الأيقونات الجديد — للزائر فقط
  document.documentElement.classList.remove('immersive'); // تُعاد في الصفحات الغامرة لإخفاء أيقونات الدخول
  document.getElementById('loginquick')?.remove();
  if (!S.session) {
    const lq = document.createElement('div'); lq.id = 'loginquick'; lq.className = 'loginquick';
    lq.innerHTML = `<a class="lqk" style="--c:#2563eb" href="/login#teacher" data-link title="دخول المعلّم" aria-label="دخول المعلّم"><span class="lqk-ic">👨‍🏫</span><span class="lqk-t">دخول المعلّم</span></a>
    <a class="lqk" style="--c:#0f9d58" href="/login#student" data-link title="دخول الطالب" aria-label="دخول الطالب"><span class="lqk-ic">🧑‍🎓</span><span class="lqk-t">دخول الطالب</span></a>`;
    document.body.appendChild(lq);
  }
  setupChromeReveal();
  startPresence({ scope: S.tenant?.id || 'central', name: S.profile?.full_name || 'زائر', staff: S.tenant ? isStaff() : !!S.session, tenantName: S.tenant?.name || 'منصة الامتياز' });
}
// كشف رصيف المهام/الثيمات عند اقتراب المؤشر من الحافة السفلية، وإخفاؤه بعد الابتعاد (كالسبورة)
// بحث منبثق من أيقونة البحث في الرصيف (بديل خانة البحث القديمة في الشريط العلوي)
function openSearch() {
  if (document.getElementById('nsearch')) { closeSearch(); return; }
  const o = document.createElement('div'); o.id = 'nsearch'; o.className = 'nsearch';
  o.innerHTML = `<div class="nsin"><span>🔍</span><input id="nsq" type="search" placeholder="ابحث عن درس، حرف، أو موضوع…" aria-label="بحث"><button class="nsx" aria-label="إغلاق">×</button></div>`;
  document.body.appendChild(o);
  const inp = o.querySelector('#nsq'); inp.focus();
  o.addEventListener('click', (e) => { if (e.target === o) closeSearch(); });
  o.querySelector('.nsx').addEventListener('click', closeSearch);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSearch(); if (e.key === 'Enter') { closeSearch(); go('/#learn'); } });
}
function closeSearch() { document.getElementById('nsearch')?.remove(); }

let chromeRevealOn = false;
function setupChromeReveal() {
  const grip = document.getElementById('ndgrip');
  if (grip) grip.onclick = () => document.getElementById('nnav')?.classList.toggle('show');
  if (chromeRevealOn) return; chromeRevealOn = true;
  let hideT;
  const dock = () => document.getElementById('nnav');
  const show = () => { const d = dock(); if (d) { clearTimeout(hideT); d.classList.add('show'); } };
  const hideSoon = () => { const d = dock(); if (!d || d.matches(':hover')) return; clearTimeout(hideT); hideT = setTimeout(() => d.classList.remove('show'), 360); };
  const nearDock = (e) => {
    const d = document.documentElement.dataset, pos = d.dock || 'br';
    const rx = e.clientX > innerWidth - 150, lx = e.clientX < 150, by = e.clientY > innerHeight - 400, ty = e.clientY < 400;
    if (pos === 'br') return rx && by;
    if (pos === 'bl') return lx && by;
    if (pos === 'tr') return rx && ty;
    return e.clientX > innerWidth - 130; // cr: أي ارتفاع عند حافة اليمين
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !document.documentElement.classList.contains('dashmode')) return;
    if ((document.documentElement.dataset.dockmode || 'reveal') !== 'reveal') return; // ثابتة أو بالمقبض فقط
    if (nearDock(e)) show(); else hideSoon();
  });
  document.addEventListener('pointerup', (e) => { const d = dock(); if (d && d.classList.contains('show') && !e.target.closest('#nnav')) hideSoon(); });
  // إغلاق منتقي الثيمات عند النقر خارجه
  document.addEventListener('click', (e) => { const pop = document.getElementById('nthemepop'); if (pop && !pop.hidden && !e.target.closest('#nthemepop, #npal')) pop.hidden = true; });
}
function footer() {
  $('#ftr').innerHTML = `<div class="fwrap"><span>${LOGO}</span><p>منصة الامتياز لتعليم اللغة العربية والتأسيس — بإشراف أ. أبوالفتوح خفاجة</p></div>`;
}

// ---------------------------------------------------------------- الدخول
// الدخول: اختياران فقط — معلم (بالبريد) أو طالب (بالكود التعريفي)
function loginChoice(title) {
  return `<div class="dashpage"><div class="dashin authnew">
    <div class="eduhdr"><span class="eduhdr-orn">۞</span><div class="eduhdr-t">${esc(title || 'الدخول إلى منصة الامتياز')}</div><span class="eduhdr-orn">۞</span></div>
    <p class="authnew-sub">اختر طريقة الدخول</p>
    <div class="edugrid authpick">
      <button class="educard as-choice" id="as-t" style="--c:#2563eb" aria-label="دخول المعلّم"><div class="ecrow"><span class="ecico">👨‍🏫</span></div><h3 class="ectitle">أنا معلّم</h3><p class="ecdesc">أدخل ببريدي وأضيف طلابي وأدير الدروس.</p></button>
      <button class="educard as-choice" id="as-s" style="--c:#0f9d58" aria-label="دخول الطالب"><div class="ecrow"><span class="ecico">🧑‍🎓</span></div><h3 class="ectitle">أنا طالب</h3><p class="ecdesc">أدخل بالكود التعريفي من معلّمي.</p></button>
    </div>
    <div id="lbody" class="authbody"></div>
    <p class="sm mut center" style="margin-top:14px">أو <a href="/" data-link>ذاكر بدون تسجيل</a></p>
  </div></div>`;
}
function bindChoice() {
  const pick = (t) => {
    $('#as-t').classList.toggle('on', t); $('#as-s').classList.toggle('on', !t);
    $('#lbody').innerHTML = t ? teacherForms() : studentForm();
    if (t) bindLogin(); else bindStudent();
  };
  $('#as-t').onclick = () => pick(true);
  $('#as-s').onclick = () => pick(false);
  // فتح النموذج المناسب تلقائياً حسب أيقونة الدخول المختارة (#teacher / #student)
  if (location.hash === '#student') pick(false);
  else if (location.hash === '#teacher') pick(true);
}
function studentForm() {
  return `<form id="f-kid"><label for="kc">الكود التعريفي من معلمك</label><input id="kc" required dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX" maxlength="14" style="font:800 24px/1 monospace;letter-spacing:3px;text-align:center"><div class="err" id="ke" role="alert"></div><button class="btn gold wide">دخول</button></form>`;
}
function bindStudent() {
  $('#kc').focus();
  $('#f-kid').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; $('#ke').textContent = '';
    try { await enterWithToken(toEn($('#kc').value)); }
    catch (err) { btn.disabled = false; $('#ke').textContent = err.userMessage || 'الكود غير صحيح أو أُلغي. اطلب كوداً جديداً من معلمك.'; }
  };
}
async function enterWithToken(token) {
  const r = await callFn('redeem-card', { token });
  const { error } = await sb.auth.verifyOtp({ token_hash: r.token_hash, type: 'magiclink' });
  if (error) throw error;
  await loadSession();
  toast('أهلاً بك! 👋');
  go('/' + r.slug);
}
// المعلم: دخول بكلمة مرور (بلا أي رسالة بريد ولا انتظار)، أو حساب جديد في خطوة واحدة،
// والرمز على البريد خيار احتياطي فقط.
function teacherForms() {
  return `<div class="vmodes" role="tablist" style="display:flex;justify-content:center"><button type="button" data-tm="in" class="on">دخول</button><button type="button" data-tm="new">حساب جديد</button><button type="button" data-tm="otp">رمز على البريد</button></div>
  <form id="f-in"><label for="em">بريدك الإلكتروني</label><input id="em" type="email" required dir="ltr" autocomplete="username" placeholder="name@example.com">
    <label for="pw">كلمة المرور</label><input id="pw" type="password" required dir="ltr" autocomplete="current-password" minlength="6"><div class="err" id="ei" role="alert"></div><button class="btn gold wide">دخول</button>
    <p class="sm mut center">نسيت كلمة المرور أو لم تضعها بعد؟ اختر «رمز على البريد» مرة واحدة، ثم ضعها من زر «كلمة المرور» أعلى الصفحة.</p></form>
  <form id="f-new" hidden><label for="nn">اسمك كما يراه الطلاب</label><input id="nn" required autocomplete="name" placeholder="مثال: أ. أحمد محمود">
    <label for="ne">بريدك الإلكتروني</label><input id="ne" type="email" required dir="ltr" autocomplete="username" placeholder="name@example.com">
    <label for="np">كلمة مرور جديدة (٨ أحرف على الأقل)</label><input id="np" type="password" required dir="ltr" autocomplete="new-password" minlength="8">
    <div class="err" id="en" role="alert"></div><button class="btn gold wide">إنشاء الحساب والدخول</button><p class="sm mut center">تدخل فوراً بدون انتظار رسالة، ثم تنشئ فصلك.</p></form>
  <div id="f-otp" hidden><form id="f-email"><label for="em2">بريدك الإلكتروني</label><input id="em2" type="email" required dir="ltr" autocomplete="email" placeholder="name@example.com"><div class="err" id="e1" role="alert"></div><button class="btn gold wide">أرسل رمز الدخول</button></form>
  <form id="f-code" hidden><p>أرسلنا رمزاً إلى <b class="en" dir="ltr" id="em-shown"></b>. اكتبه هنا، أو اضغط الرابط في الرسالة:</p><label for="code">رمز الدخول</label><input id="code" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="10" required><div class="err" id="e2" role="alert"></div><button class="btn gold wide">دخول</button><button type="button" class="btn ghost wide" id="back">تغيير البريد</button></form></div>`;
}
function loginView(title, sub) {
  return `<div class="auth"><div class="card"><div style="text-align:center"><span class="lg">${LOGO}</span><h2 class="ttl">${esc(title)}</h2><p class="mut">${esc(sub)}</p></div>
  <form id="f-email"><label for="em">البريد الإلكتروني</label><input id="em" type="email" required dir="ltr" autocomplete="email" placeholder="name@example.com"><div class="err" id="e1" role="alert"></div><button class="btn gold wide">أرسل رمز الدخول</button></form>
  <form id="f-code" hidden><p>أرسلنا رمزاً من ٦ أرقام إلى <b class="en" dir="ltr" id="em-shown"></b>. اكتبه هنا:</p><label for="code">رمز الدخول</label><input id="code" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="10" required><div class="err" id="e2" role="alert"></div><button class="btn gold wide">دخول</button><button type="button" class="btn ghost wide" id="back">تغيير البريد</button></form>
  <p class="sm mut center">لا كلمات مرور: يصلك رمز على بريدك. الطلاب يذاكرون من <a href="/" data-link>الصفحة الرئيسية</a> بدون دخول.</p></div></div>`;
}
function bindLogin() {
  const modes = { in: '#f-in', new: '#f-new', otp: '#f-otp' };
  document.querySelectorAll('[data-tm]').forEach((b) => (b.onclick = () => {
    document.querySelectorAll('[data-tm]').forEach((x) => x.classList.toggle('on', x === b));
    Object.entries(modes).forEach(([k, sel]) => { $(sel).hidden = k !== b.dataset.tm; });
  }));
  const done = async () => { await loadSession(); route(); };
  $('#f-in').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; $('#ei').textContent = '';
    const { error } = await sb.auth.signInWithPassword({ email: $('#em').value.trim().toLowerCase(), password: $('#pw').value });
    btn.disabled = false;
    if (error) { $('#ei').textContent = /invalid login/i.test(error.message) ? 'البريد أو كلمة المرور غير صحيحة.' : errMsg(error); return; }
    done();
  };
  $('#f-new').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true; $('#en').textContent = '';
    const email = $('#ne').value.trim().toLowerCase(), password = $('#np').value;
    try {
      await callFn('teacher-register', { email, password, full_name: $('#nn').value.trim() });
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      done();
    } catch (err) { btn.disabled = false; $('#en').textContent = err.userMessage || errMsg(err); }
  };
  let email = '';
  $('#f-email').onsubmit = async (e) => {
    e.preventDefault();
    email = $('#em2').value.trim().toLowerCase();
    const btn = e.submitter; btn.disabled = true;
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
    btn.disabled = false;
    if (error) { $('#e1').textContent = errMsg(error); return; }
    $('#f-email').hidden = true; $('#f-code').hidden = false; $('#em-shown').textContent = email; $('#code').focus();
  };
  $('#f-code').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true;
    const { error } = await sb.auth.verifyOtp({ email, token: toEn($('#code').value).replace(/\D/g, ''), type: 'email' });
    btn.disabled = false;
    if (error) { $('#e2').textContent = errMsg(error); return; }
    done();
  };
  $('#back').onclick = () => { $('#f-code').hidden = true; $('#f-email').hidden = false; };
}

// من دخل برابط البريد (غالباً في متصفح Gmail الداخلي) نطلب منه كلمة مرور فوراً،
// فيدخل بعد ذلك من أي متصفح أو جهاز بالبريد وكلمة المرور بلا انتظار رسائل.
function askPasswordAfterLink() {
  const s = S.session; if (!s) return;
  if ((s.user.email || '').endsWith('@students.fatouhtony.workers.dev')) return;
  let amr = [];
  try { amr = JSON.parse(atob(s.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).amr || []; } catch { return; }
  if (!amr.length || amr.some((a) => a.method === 'password')) return;
  try { if (localStorage.getItem('imt_pw_asked') === s.user.id) return; localStorage.setItem('imt_pw_asked', s.user.id); } catch { /* لا شيء */ }
  passwordForm(true);
}

// وضع كلمة مرور أو تغييرها (بلا رسالة بريد)
function passwordForm(first) {
  modal(first ? 'تم الدخول ✓ — ضع كلمة مرور' : 'كلمة المرور', `<form id="pwf"><p class="${first ? '' : 'sm mut'}">${first ? 'دخلت برابط البريد بنجاح. ضع الآن كلمة مرور، وادخل بعد ذلك من أي جهاز أو متصفح بـ «أنا معلم» ← «دخول» مباشرة، <b>بدون انتظار أي رسالة</b>.' : 'ضع كلمة مرور لتدخل بها بعد ذلك فوراً بدون انتظار رسالة على البريد.'}</p>
  <label for="p1">كلمة المرور الجديدة (٨ أحرف على الأقل)</label><input id="p1" type="password" dir="ltr" required minlength="8" autocomplete="new-password">
  <label for="p2">أعد كتابتها</label><input id="p2" type="password" dir="ltr" required minlength="8" autocomplete="new-password">
  <div class="err" id="pwe" role="alert"></div><button class="btn gold wide">حفظ</button></form>`);
  $('#pwf').onsubmit = async (e) => {
    e.preventDefault();
    if ($('#p1').value !== $('#p2').value) { $('#pwe').textContent = 'الكلمتان غير متطابقتين.'; return; }
    const btn = e.submitter; btn.disabled = true;
    const { error } = await sb.auth.updateUser({ password: $('#p1').value });
    btn.disabled = false;
    if (error) { $('#pwe').textContent = errMsg(error); return; }
    closeModal(); toast('تم حفظ كلمة المرور ✓');
  };
}

async function redeemCard() {
  const token = location.hash.slice(1);
  history.replaceState(null, '', '/k'); // لا يبقى الرمز في شريط العنوان
  app.innerHTML = '<div class="load">جارٍ التحقق من الكرت…</div>';
  try {
    await enterWithToken(token);
  } catch (e) {
    app.innerHTML = `<div class="auth"><div class="card center"><span class="lg">${LOGO}</span><h2>تعذّر الدخول بالكرت</h2><p>${esc(e.userMessage || 'هذا الكرت غير صالح أو أُلغي. اطلب كرتاً جديداً من الأستاذ.')}</p><a class="btn ghost" href="/" data-link>الصفحة الرئيسية</a></div></div>`;
  }
}

// ---------------------------------------------------------------- تحميل الجلسة
async function loadSession() {
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  S.profile = null; S.mems = [];
  if (!S.session) return;
  const [p, m] = await Promise.all([
    sb.from('profiles').select('id, full_name, email, is_super_admin').eq('id', S.session.user.id).maybeSingle(),
    sb.rpc('my_memberships'),
  ]);
  S.profile = p.data;
  S.mems = m.data || [];
}
async function sections() {
  if (!S.sections.length) {
    const { data } = await sb.from('sections').select('*').order('sort');
    S.sections = data || [];
  }
  return S.sections;
}
const secOf = (id) => S.sections.find((s) => s.id === id) || { title: id, color: '#0B1F5C', icon: 'book' };

// ---------------------------------------------------------------- الموجّه
async function route() {
  closeModal();
  document.documentElement.classList.remove('boarding'); // تنظيف وضع السبورة الغامر عند أي تنقّل
  document.documentElement.classList.remove('dashmode'); // تنظيف وضع اللوحة الرئيسية الكاملة
  hideCallBtn(); // يُعاد إظهار زر الاتصال في صفحات المحتوى عبر startPresence
  document.getElementById('loginquick')?.remove(); // أيقونات الدخول السريعة تُعاد في الصفحات العامة فقط
  if (!configured) {
    header(); app.innerHTML = `<div class="auth"><div class="card"><h2>المنصة غير مهيّأة بعد</h2><p>ضع متغيرات البيئة <code>VITE_SUPABASE_URL</code> و <code>VITE_SUPABASE_ANON_KEY</code> في إعدادات Cloudflare Pages ثم أعد النشر.</p></div></div>`;
    return;
  }
  const parts = location.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'k') return redeemCard();
  S.tenant = null; S.roles = [];

  if (parts[0] === 'admin') { header(); publicDock(); return S.profile?.is_super_admin ? adminPage() : notAllowed(); }
  if (parts[0] === 'login') {
    header(); publicDock('login');
    if (S.session) return go('/');
    app.innerHTML = loginChoice(); return bindChoice();
  }
  if ((parts[0] === 'lesson' || parts[0] === 'quiz') && parts[1]) {
    publicChrome('learn'); await sections();
    return parts[0] === 'lesson' ? lessonPage(parts[1]) : quizPage(parts[1]);
  }
  if (parts[0] === 's' && parts[1] === 'quran') return go('/quran');
  if (parts[0] === 's' && parts[1]) { publicChrome('learn'); await sections(); return sectionPage(parts[1]); }
  if (parts[0] === 'board') { header(); publicDock('board'); return boardPage(parts[1]); }
  if (parts[0] === 'quran') { publicChrome('quran'); return quranPage(); }
  if (parts[0] === 'laam') { publicChrome('learn'); return laamPage(); }
  if (parts[0] === 'memory') { publicChrome('learn'); return memoryPage(); }
  if (parts[0] === 'connect') { publicChrome('learn'); return connectPage(); }
  if (parts[0] === 'kids') { publicChrome('learn'); return kidsLessonPage(parts[1]); }
  if (parts[0] === 'smart') { publicChrome('learn'); return smartBoardPage(parts[1]); }
  if (parts[0] === 'sboard') { publicChrome('learn'); return sboardPage(); }
  if (parts[0] === 'wordlab') { publicChrome('learn'); return wordLabPage(); }
  if (parts[0] === 'cinemax') { publicChrome('learn'); return cinemaxPage(parts[1]); }
  if (parts[0] === 'achievements') { publicChrome('learn'); return achievementsPage(); }
  if (parts[0] === 'stage') { publicChrome('learn'); return stagePage(); }
  if (parts[0] === 'files') { publicChrome('learn'); return fileLibraryPage(); }
  if (parts[0] === 'laam-unit') { publicChrome('learn'); return laamUnitPage(); }
  if (parts[0] === 'huruf-unit') { publicChrome('learn'); return hurufUnitPage(); }
  if (parts[0] === 'mad-unit') { publicChrome('learn'); return madUnitPage(); }
  if (parts[0] === 'tanween-unit') { publicChrome('learn'); return tanweenUnitPage(); }
  if (parts[0] === 'tools') { publicChrome('learn'); return toolsPage(parts[1]); }
  if (parts[0] === 'flesson') { publicChrome('learn'); return fullLessonPage(parts[1]); }

  if (!parts.length) {
    if (!S.session) { publicChrome('home'); return publicHome(); }
    if (S.mems.length === 1 && !S.profile?.is_super_admin) { header(); publicDock('home'); return go('/' + S.mems[0].slug); }
    publicChrome('home'); // الهيكل الجديد لصفحة اختيار الجهة بعد الدخول
    return chooser();
  }

  const slug = parts[0].toLowerCase();
  if (RESERVED.has(slug)) { publicDock(); return notFound(); }
  const { data: t } = await sb.rpc('tenant_public', { p_slug: slug });
  if (!t || !t.length) { header(); publicDock(); return notFound(); }
  S.tenant = t[0];
  const mem = S.mems.find((m) => m.tenant_id === S.tenant.id);
  S.roles = mem ? mem.roles : [];
  header(); publicDock('login');
  if (!S.session) { app.innerHTML = loginChoice(S.tenant.name); return bindChoice(); }
  if (!mem && !S.profile?.is_super_admin) return notMember();
  if (S.profile?.is_super_admin && !mem) S.roles = ['tenant_admin'];
  startPresence({ scope: S.tenant.id, name: S.profile?.full_name || 'زائر', staff: isStaff(), tenantName: S.tenant.name });
  await sections();
  const [, a, b] = parts;
  if (a === 'lesson' || a === 'quiz') setDock([{ href: '/' + S.tenant.slug, tip: 'لوحتي', ic: 'grid' }, { href: `/${S.tenant.slug}/${a === 'lesson' ? 'lessons' : 'quizzes'}`, tip: a === 'lesson' ? 'الدروس' : 'الاختبارات', ic: a === 'lesson' ? 'book' : 'quiz' }, { href: '/', tip: 'الصفحة الرئيسية', ic: 'home' }]);
  if (a === 'lesson' && b) return lessonPage(b);
  if (a === 'quiz' && b) return quizPage(b);
  return dashboard(a);
}
const notFound = () => { app.innerHTML = `<div class="auth"><div class="card center"><h2>الصفحة غير موجودة</h2><a class="btn ghost" href="/" data-link>الرئيسية</a></div></div>`; };
const notAllowed = () => { app.innerHTML = `<div class="auth"><div class="card center"><h2>هذه الصفحة للمدير العام فقط</h2><a class="btn ghost" href="/" data-link>الرئيسية</a></div></div>`; };
const notMember = () => { app.innerHTML = `<div class="auth"><div class="card center"><span class="lg">${LOGO}</span><h2>حسابك غير مضاف لهذه الجهة</h2><p>اطلب من إدارة «${esc(S.tenant.name)}» إضافتك ببريدك الإلكتروني.</p></div></div>`; };

// ---------------------------------------------------------------- شريط المهام الدائري للصفحات العامة
function publicDock(cur = '') {
  const me = S.session
    ? { href: '/', tip: 'جهاتي ولوحتي', ic: 'user', hot: 1 }
    : { href: '/login', tip: 'دخول المعلمين', ic: 'user', hot: 1, on: cur === 'login' };
  setDock([
    { href: '/', tip: 'الرئيسية', ic: 'home', on: cur === 'home' },
    { href: '/#sections', anchor: 1, tip: 'الأقسام التعليمية', ic: 'grid', on: cur === 'sections' },
    { href: '/#learn', anchor: 1, tip: 'الدروس والاختبارات', ic: 'book' },
    { href: '/board', tip: 'السبورة التفاعلية', ic: 'pen', on: cur === 'board' },
    { href: '/#contact', anchor: 1, tip: 'تواصل معنا', ic: 'chat' },
    me,
  ]);
}

// ---------------------------------------------------------------- الزائر: الواجهة الأصلية + مذاكرة بلا دخول
const CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';
// أيقونة لكل درس حسب عنوانه (وأيقونة افتراضية 📘 لأي درس بلا أيقونة مخصّصة)
const lemoji = (t = '') => {
  const m = [[/قرآن|تحفيظ|سور|آي|تلاوة|تجويد/, '🕌'], [/لام|شمسي|قمري/, '🌙'], [/ذاكر/, '🧠'], [/توصيل|وصّل|وصل/, '🔗'],
    [/مدّ|مدود|مد |حروف|هجائي|مخارج/, '🔤'], [/نحو|إعراب|جمل|فعل|اسم|فاعل|مبتدأ|خبر/, '✒️'], [/صرف|اشتقاق|جذر|وزن/, '🧩'],
    [/إملاء|همز|كتاب|خط /, '✍️'], [/بلاغة|بيان|تشبيه|استعار|أدب/, '📜'], [/مفرد|معجم|قاموس/, '🔖'],
    [/تأسيس|قراءة|مقاطع|حركات/, '📗'], [/قصّ|قصة|حكاي/, '📖'], [/استماع|صوت|نطق/, '🔊']];
  for (const [re, e] of m) if (re.test(t)) return e;
  return '📘';
};
// عرض دروس/اختبارات الأقسام القديمة بنفس البطاقات الملوّنة الجديدة مع الأيقونات
const tilesOf = (rows, kind) => S.sections.map((s) => [s, rows.filter((r) => r.section === s.id)]).filter(([, r]) => r.length)
  .map(([s, items]) => `<h3 class="qgh"><span style="--c:${esc(s.color)}">${ico(s.icon)}</span>${esc(s.title)}</h3>
  <div class="edugrid">${items.map((x) => {
    const t = kind === 'quiz' ? x.title.replace(/^اختبار:\s*/, '') : x.title;
    return `<a class="educard" style="--c:${esc(s.color)}" href="/${kind}/${x.id}" data-link data-k="${esc(x.title)}"><div class="ecrow"><span class="ecico">${kind === 'quiz' ? '📝' : lemoji(x.title)}</span></div><h3 class="ectitle">${esc(t)}</h3><p class="ecdesc">${kind === 'quiz' ? 'اختبار تفاعلي بتصحيح فوري.' : 'درس تفاعلي — اقرأ ثم اختبر نفسك.'}</p><div class="ecfoot"><span class="ecava"><i>🧑</i><i>👩</i></span><span class="ecbtn">${kind === 'quiz' ? 'ابدأ الاختبار' : 'ابدأ الدرس'} ‹</span></div></a>`;
  }).join('')}</div>`).join('');
async function centralContent() {
  if (!S.cache.pub) {
    const [ls, qs] = await Promise.all([
      sb.from('lessons').select('id, section, title, sort').is('tenant_id', null).order('sort'),
      sb.from('quizzes').select('id, section, title').is('tenant_id', null).order('title'),
    ]);
    S.cache.pub = { L: ls.data || [], Q: qs.data || [] };
  }
  return S.cache.pub;
}
async function publicHome() {
  app.innerHTML = '<div class="load">جارٍ التحميل…</div>';
  await sections();
  const { L, Q } = await centralContent();
  const scrollTo = location.hash.slice(1);
  const prof = S.profile?.full_name || '';
  document.documentElement.classList.add('dashmode'); // وضع اللوحة الكامل: يخفي الهيدر والدوك القديمين
  // إيجاد قسم حسب كلمة مفتاحية لربط بطاقات علوم اللغة بمساراتها الحقيقية
  const findSec = (kw) => S.sections.find((x) => x.id !== 'quran' && (x.title || '').includes(kw));
  const secHref = (kw, fb) => { const s = findSec(kw); return s ? '/s/' + s.id : fb; };
  // بطاقة مسطّحة ملوّنة على طراز النموذج المرجعي (أيقونة إيموجي + صفّ متعلّمين + زر إجراء)
  const ecard = (c, emoji, title, desc, btn, href, badge) => `<a class="educard${badge === 'soon' ? ' ecsoon' : ''}" style="--c:${c}" href="${href}"${href[0] === '/' ? ' data-link' : ''} data-k="${esc(title + ' ' + desc)}"><div class="ecrow"><span class="ecico">${emoji}</span>${badge === 'live' ? '<span class="eclive">● بثّ مباشر</span>' : badge === 'soon' ? '<span class="eclive ecsoonb">قريبًا</span>' : ''}</div><h3 class="ectitle">${title}</h3><p class="ecdesc">${desc}</p><div class="ecfoot"><span class="ecava"><i>🧑</i><i>👩</i><i>🧒</i></span><span class="ecbtn">${btn} ‹</span></div></a>`;
  app.innerHTML = `<div class="dashpage"><div class="dashin">

  <div class="eduhdr"><span class="eduhdr-orn">۞</span><div class="eduhdr-t">منصة الامتياز لتعليم اللغة العربية وتحفيظ القرآن الكريم — الصفحة التعليمية التفاعلية</div><span class="eduhdr-orn">۞</span></div>

  <div class="guidehero">${guideHTML({ who: 'ziko', state: 'greet', mood: 'happy', size: 'l', text: `أهلاً${prof ? ' يا ' + esc(prof.split(' ')[0]) : ''}! 👋 أنا <b>زيكو</b>، هنتعلّم ونلعب سوا.<br>اضغط أي بطاقة تحت وابدأ المغامرة! ✨` })}</div>

  <div class="edustat" title="بيانات تجريبية — تُربَط بتتبّع تقدّم الطالب الفعلي لاحقاً">
    <div class="edustat-row"><span class="esi"><b>الطالب:</b> ${prof ? esc(prof) : 'أحمد محمد'}</span><span class="esi"><b>المستوى:</b> المتقدّم</span><span class="esi">🏅 <b>الحفظ:</b> ١٢ جزءًا</span><span class="esi es-xp">XP ١٬٤٥٠</span></div>
    <div class="edustat-row sub"><span class="esi">📘 الدروس المنجزة: ٨٥٪</span><span class="esi">🔊 سورة مراجعة اليوم: الأنفال</span><span class="esi">⏱️ ساعات التفاعل المباشر: ٢٤ ساعة</span><span class="esi">🎤 مستوى النطق والتجويد: ٩٢٪</span></div>
  </div>

  ${fansHTML()}

  <div class="eduwrap" id="learn"><h2 class="edsh">🎒 دروسك وألعابك التفاعلية</h2>
    <div class="edugrid">
      ${ecard('#10b981', '🖥️', 'عرض الشريحة الرئيسي (16:9)', 'واجهة عرضٍ تقديميٍّ أنيقة: لوحة الطالب وزيكو وبطاقات الإجراء بأربع شرائح — مثالية للعرض على السبورة.', 'افتح العرض التقديمي', '/stage', 'live')}
      ${ecard('#e0a30a', '☀️', 'السبّورة الذكية المزدوجة', 'مقارنة الدروس ببطاقات وشخصيات ونطق ونجوم.', 'افتح السبّورة الذكية', '/smart/lam', 'live')}
      ${ecard('#6d4bd8', '🖍️', 'سبورتي الذكية (رسم تفاعلي)', 'سبّورة رسمٍ حر بتصميم محدّث: قلم وألوان وسمك وممحاة وتراجع وحفظ وودجت تشجيع.', 'افتح سبورتي الذكية', '/sboard', 'live')}
      ${ecard('#ff5a4d', '🎨', 'مسرح الكلمات (تلوين الحروف)', 'كروت كلماتٍ تُلوَّن فيها أل التعريف (اللام الشمسية والقمرية) والتاء المربوطة، مع نطقٍ وتنقّل.', 'افتح مسرح الكلمات', '/wordlab', 'live')}
      ${ecard('#D4AF37', '🎬', 'المكتبة السينمائية (٤ أنماط عرض)', 'قصص تفاعلية + دروس نحو وبلاغة ومفردات بأربعة أنماط سينمائية + استوديو المعلّم.', 'افتح المكتبة السينمائية', '/cinemax', 'live')}
      ${ecard('#00D2FF', '🎒', 'حقيبة إنجازاتي (نجوم موحّدة)', 'تجمع نجومك وأوسمتك من كل أنشطة المنصة في مكانٍ واحد مع مراتبِ تقدّم.', 'افتح حقيبة الإنجازات', '/achievements', 'live')}
      ${ecard('#14b8a6', '🤖', 'درس تفاعلي للأطفال (٤ محطّات)', 'قصة ← بطاقات ← تجربة ← تحدّي، يقوده زيكو!', 'العب وتعلّم', '/kids/laam-kids', 'live')}
      ${ecard('#2563eb', '📂', 'مكتبة الملفات (PDF/Word/Excel)', 'ارفع ملف درس وحوّله تلقائيًّا لدرس تفاعلي.', 'ارفع درسًا', '/files', '')}
      ${ecard('#0f5132', '🕌', 'تحفيظ القرآن الكريم', 'طرق الحفظ + الآيات والتفسير + عرض سينمائي.', 'ابدأ الحفظ', '/quran', '')}
      ${ecard('#06b6d4', '🔡', 'الحروف الهجائية (وحدة سينمائية)', '٢٨ حرفًا بوضع سينمائي ونطق وأشكال وحركات وألعاب.', 'ابدأ العرض', '/huruf-unit', 'live')}
      ${ecard('#ef4444', '🎵', 'المدود الطويلة (ا، و، ي)', 'وحدة سينمائية: قصة وحروف وأمثلة ملوّنة وألعاب واختبار.', 'ابدأ الرحلة', '/mad-unit', 'live')}
      ${ecard('#22c55e', '🔤', 'التنوين (فتح، ضم، كسر)', 'وحدة سينمائية بالتلوين + وضع المعلّم لإضافة وتعديل الكلمات والأسئلة.', 'ابدأ الرحلة', '/tanween-unit', 'live')}
      ${ecard('#d97706', '🧪', 'الأدوات التفاعلية (نحو وبلاغة)', 'شجرة الإعراب، الميزان الصرفي، الطبيب النحوي، مختبر الصور البلاغية والمزيد.', 'افتح الأدوات', '/tools', 'live')}
      ${ecard('#14b8a6', '🏠', 'كان وأخواتها (درس تفاعلي)', 'عرض سينمائي وشجرة عائلة وألعاب وبطاقات — بملء الشاشة.', 'ابدأ الدرس', '/flesson/kana', 'live')}
      ${ecard('#f59e0b', '⏳', 'الزمن: الماضي والمضارع والأمر', 'آلة الزمن: سينما وشجرة وألعاب تصنيف وتحويل وبطاقات.', 'ابدأ الدرس', '/flesson/zaman', 'live')}
      ${ecard('#d97706', '✒️', 'النحو التطبيقي (درس شامل)', 'عائلة الكلمة والجملة: سينما وشجرة وألعاب تصنيف وإعراب وبطاقات.', 'ابدأ الدرس', '/flesson/nahw', 'live')}
      ${ecard('#e11d48', '📜', 'النصوص والبلاغة (درس شامل)', 'البيان والبديع: سينما وشجرة جماليات وألعاب تصنيف وبطاقات.', 'ابدأ الدرس', '/flesson/balagha', 'live')}
      ${ecard('#6366f1', '⚖️', 'الإعراب: علاماتُ الكلمة (درس شامل)', 'رفع ونصب وجر وجزم: سينما وشجرة علامات وثلاث ألعاب وإعراب كلمة كلمة وبطاقات.', 'ابدأ الدرس', '/flesson/eraab', 'live')}
      ${ecard('#0ea5e9', '🧪', 'اختبار لغتي (أول متوسط)', 'فهم المقروء والصنف اللغوي والوظيفة النحوية والأسلوب: أسئلة تفاعلية بالدرجات.', 'ابدأ الاختبار', '/flesson/lughati', 'live')}
      ${ecard('#a855f7', '🌙', 'اللام القمرية والشمسية (وحدة متكاملة)', 'قصة وقاعدة وأمثلة وألعاب واختبار وشهادة.', 'ابدأ الوحدة', '/laam-unit', 'live')}
      ${ecard('#2ecc71', '🧠', 'لعبة الذاكرة: المرادفات والأضداد', 'طابِق الكلمة بمرادفها أو بعكسها.', 'العب الآن', '/memory', '')}
      ${ecard('#f6c343', '🔗', 'لعبة التوصيل: الكلمة وصورتها', 'وصّل الكلمة بمرادفها أو عكسها بالصور.', 'العب الآن', '/connect', '')}
      ${ecard('#8b5cf6', '🖊️', 'السبّورة الرقمية الحرّة', 'شرح وكتابة ورسم حرّ مع أدوات المعلّم.', 'افتح السبّورة', '/board', '')}
    </div>
  </div>

  </div>
  </div>`;
  if (scrollTo) document.getElementById(scrollTo)?.scrollIntoView();
  // بحث حيّ يفلتر بطاقات الأقسام
  const dq = document.getElementById('dq');
  if (dq) dq.addEventListener('input', () => {
    const v = dq.value.trim();
    document.querySelectorAll('#dgrid .dsec').forEach((c) => { c.style.display = !v || (c.dataset.k || '').includes(v) || c.textContent.includes(v) ? '' : 'none'; });
  });
}
async function sectionPage(id) {
  app.innerHTML = '<div class="load">جارٍ التحميل…</div>';
  const x = S.sections.find((s) => s.id === id);
  if (!x) return notFound();
  const { L, Q } = await centralContent();
  const l = L.filter((r) => r.section === id), q = Q.filter((r) => r.section === id);
  app.innerHTML = `<div class="page"><a class="btn sm ghost" href="/#sections" data-link>→ كل الأقسام</a>
  ${ph(esc(x.title), esc(x.description || ''))}
  ${l.length ? tilesOf(l, 'lesson') : empty('لا توجد دروس في هذا القسم بعد.')}
  ${q.length ? `<h2 style="font-size:22px;margin-top:26px">${ico('quiz')} اختبارات القسم</h2>${tilesOf(q, 'quiz')}` : ''}</div>`;
}
async function boardPage(type) {
  await sections();
  document.documentElement.classList.add('dashmode');
  // أُلغيت الأنواع الأخرى (كانبان/اللانهائية/المصفوفة) من الواجهة؛ /board يفتح السبّورة التفاعلية مباشرةً.
  // ملفاتها ودوالها (renderKanban/renderMatrix/renderCanvas) باقية كما هي دون حذف، لكن بلا وصول من الواجهة.
  document.documentElement.classList.add('immersive');
  app.innerHTML = `<div class="wbframe"><iframe src="/whiteboard.html" title="السبورة التفاعلية اللانهائية"></iframe><a class="wbexit" href="/" data-link title="رجوع للرئيسية">✕</a></div>`;
}
// منتقي نوع السبورة: المعلم يختار، مع إبقاء السبورة الحالية كخيار
function boardChooser() {
  document.documentElement.classList.add('dashmode');
  const boards = [
    { t: 'teach', ic: '🖊️', c: '#f6c343', title: 'الشرح التفاعلي', d: 'السبورة الحالية: قلم وتمييز وكشف ووضع سينمائي واستقطاب الدرس وبث مباشر.', tags: ['متاحة الآن', 'أدوات المعلم'] },
    { t: 'kanban', ic: '🗂️', c: '#38bdf8', title: 'المهام (كانبان)', d: 'أعمدة وبطاقات بالسحب والإفلات لمتابعة الواجبات والمهام والمراحل.', tags: ['جديدة', 'سحب وإفلات'] },
    { t: 'canvas', ic: '🧠', c: '#a855f7', title: 'اللوحة اللانهائية', d: 'مساحة حرة للعصف الذهني والخرائط الذهنية وربط الأفكار.', tags: ['جديدة', 'ملاحظات لاصقة'] },
    { t: 'matrix', ic: '📊', c: '#2ecc71', title: 'المصفوفة والمقارنة', d: 'شبكة أو أرباع لمقارنة الخيارات وترتيب الأولويات واتخاذ القرار.', tags: ['جديدة', 'سحب للخلايا'] },
  ];
  app.innerHTML = `<div class="dashpage"><div class="dashin">
    <div class="dwelcome"><div class="dwtx"><h1>اختر نوع السبورة 🧩</h1><p>لكل نوع وظيفة وشكل مختلفان. السبورة الحالية باقية كما هي.</p></div></div>
    <div class="dgrid bchoose">${boards.map((b) => `<a class="dsec" style="--c:${b.c}" href="/board/${b.t}" data-link>
      <span class="dglyph">${b.ic}</span>
      <span class="dbody"><b>${b.title}</b><span class="dd">${esc(b.d)}</span>
      <span class="dfoot">${b.tags.map((g) => `<span class="dtag">${esc(g)}</span>`).join('')}</span></span></a>`).join('')}</div>
  </div></div>`;
}
// معلومات الحصة المباشرة للجهة الحالية
function liveInfo() {
  if (!S.tenant) return null;
  return { tenantId: S.tenant.id, tenantName: S.tenant.name, displayName: S.profile?.full_name || '', host: isStaff() };
}
// لوحة الطلاب والمكافآت: تحمّل طلاب الفصل، وتحفظ النقاط في لوحة الشرف
async function openClassSession() {
  if (!S.tenant) return;
  const { data } = await sb.from('memberships').select('user_id, profiles(full_name)').eq('tenant_id', S.tenant.id).eq('role', 'student').eq('status', 'active');
  const students = (data || []).map((m) => ({ id: m.user_id, name: m.profiles?.full_name || 'طالب' }));
  openSession({
    tenantKey: S.tenant.id, students, canSave: isStaff(),
    onSave: async (entries) => {
      const rows = entries.map((e) => ({ tenant_id: S.tenant.id, student_id: e.id, amount: e.points, reason: 'مكافآت الحصة', created_by: S.session.user.id }));
      const { error } = await sb.from('points_ledger').insert(rows);
      if (error) throw error;
    },
  });
}
function liveTab(sec) {
  const host = isStaff();
  sec.innerHTML = ph('الحصة المباشرة', host ? 'ابدأ حصة بالفيديو والصوت ومشاركة الشاشة. شارك الرابط أو اطلب من طلابك فتح نفس التبويب.' : 'ادخل حصة معلمك المباشرة بالفيديو والصوت.')
    + `<div class="card center"><p class="sm mut">${host ? 'أنت المضيف. عند بدء الحصة يمكنك مشاركة شاشتك أو السبورة، وتظهر كاميرات الطلاب وأصواتهم.' : 'فعّل الكاميرا والمايك عند دخولك. إن لم تبدأ الحصة بعد، انتظر معلمك.'}</p>
    <button class="btn gold" id="livego">${ico('video')} ${host ? 'ابدأ الحصة المباشرة' : 'ادخل الحصة'}</button>
    <p class="sm mut" style="margin-top:10px">تعمل الحصة عبر خدمة Jitsi Meet المجانية داخل المنصة.</p></div>`;
  $('#livego').onclick = () => openLive(liveInfo());
}
// يحمّل الدروس المتاحة (مركزية + دروس الجهة إن وُجدت) إلى السبورة
async function loadBoardLessons() {
  const { data } = await sb.from('lessons').select('id, section, title, body').order('sort');
  setBoardLessons(S.sections, data || []);
}

function chooser() {
  if (!S.mems.length && !S.profile?.is_super_admin) return createClass();
  const items = S.mems.map((m) => `<a class="educard" style="--c:#2563eb" href="/${esc(m.slug)}" data-link data-k="${esc(m.name)}"><div class="ecrow"><span class="ecico">🏫</span></div><h3 class="ectitle">${esc(m.name)}</h3><p class="ecdesc">${m.roles.map((r) => ROLE_AR[r]).join('، ')}</p><div class="ecfoot"><span class="ecava"><i>🧑</i><i>👩</i></span><span class="ecbtn">دخول ‹</span></div></a>`).join('');
  const adminCard = S.profile?.is_super_admin ? `<a class="educard" style="--c:#f6c343" href="/admin" data-link><div class="ecrow"><span class="ecico">🛡️</span></div><h3 class="ectitle">لوحة المدير العام</h3><p class="ecdesc">إدارة المنصة والجهات والإحصاءات.</p><div class="ecfoot"><span class="ecava"></span><span class="ecbtn">فتح ‹</span></div></a>` : '';
  app.innerHTML = `<div class="dashpage"><div class="dashin">
    <div class="eduhdr"><span class="eduhdr-orn">۞</span><div class="eduhdr-t">مرحباً ${esc(S.profile?.full_name || '')} — اختر وجهتك</div><span class="eduhdr-orn">۞</span></div>
    <div class="eduwrap"><h2 class="edsh">🏫 جهاتي ولوحاتي</h2>
      <div class="edugrid">${items}${adminCard}</div>
      ${(!items && !adminCard) ? empty('حسابك غير مضاف لأي جهة بعد. اطلب من إدارة مدرستك إضافتك ببريدك.') : ''}
    </div>
  </div></div>`;
}

function createClass() {
  app.innerHTML = `<div class="auth"><form class="card" id="ccf"><div style="text-align:center"><span class="lg">${LOGO}</span><h2 class="ttl">أنشئ فصلك</h2><p class="mut">خطوة واحدة، ثم تضيف طلابك بأسمائهم وتعطي كل طالب كوده.</p></div>
  <label for="myn">اسمك كما يراه الطلاب</label><input id="myn" required value="${esc(S.profile?.full_name || '')}" placeholder="مثال: أ. أحمد محمود">
  <label for="cln">اسم الفصل</label><input id="cln" required placeholder="مثال: فصل التأسيس — الصف الثاني">
  <div class="err" id="cce" role="alert"></div><button class="btn gold wide">إنشاء الفصل</button>
  <p class="sm mut center">لو أضافتك مدرسة كعضو فيها، ستظهر هنا تلقائياً بعد إضافتك.</p></form></div>`;
  $('#ccf').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true;
    const myName = $('#myn').value.trim();
    if (myName && myName !== S.profile?.full_name) await sb.from('profiles').update({ full_name: myName }).eq('id', S.session.user.id);
    const { data, error } = await sb.rpc('teacher_signup', { p_name: $('#cln').value.trim() });
    if (error) { btn.disabled = false; $('#cce').textContent = errMsg(error); return; }
    await loadSession(); toast('تم إنشاء فصلك 🎉'); go('/' + data.slug + '/members');
  };
}

// ---------------------------------------------------------------- لوحة المدير العام
async function adminPage() {
  app.innerHTML = '<div class="load">جارٍ التحميل…</div>';
  const [st, tn, au] = await Promise.all([
    sb.rpc('platform_stats'),
    sb.from('tenants').select('id, slug, name, status, plan, max_students, created_at').order('created_at', { ascending: false }),
    sb.from('audit_log').select('at, action, table_name, tenant_id').order('at', { ascending: false }).limit(30),
  ]);
  const s = st.data || {};
  const T = tn.data || [];
  const mb = (n) => (n / 1048576).toFixed(1) + ' ميجابايت';
  app.innerHTML = `<div class="page">${ph('لوحة المدير العام', 'كل الجهات والمستخدمين في مكان واحد', `<button class="btn gold" id="newT">${ico('home')} جهة جديدة</button>`)}
  <div class="stats">
    <div class="stat"><b>${s.tenants_total ?? 0}</b><span>الجهات</span></div>
    <div class="stat"><b>${s.tenants_active ?? 0}</b><span>نشطة</span></div>
    <div class="stat"><b>${s.tenants_suspended ?? 0}</b><span>موقوفة</span></div>
    <div class="stat"><b>${s.users_total ?? 0}</b><span>المستخدمون</span></div>
    <div class="stat"><b>${s.students_total ?? 0}</b><span>الطلاب</span></div>
    <div class="stat"><b>${mb(s.storage_bytes || 0)}</b><span>الملفات</span></div>
    <div class="stat"><b>${mb(s.db_bytes || 0)}</b><span>قاعدة البيانات</span></div>
  </div>
  <div class="card"><div class="ph"><h3>الجهات</h3><button class="btn sm ghost" id="csvT">${ico('chart')} تصدير CSV</button></div>
  ${T.length ? `<div class="tw"><table class="stack"><thead><tr><th>الجهة</th><th>الرابط</th><th>الحالة</th><th>الباقة</th><th>حد الطلاب</th><th>إجراءات</th></tr></thead><tbody>${T.map((t) => `<tr><td><b>${esc(t.name)}</b></td><td><a class="en" dir="ltr" href="/${esc(t.slug)}" data-link>/${esc(t.slug)}</a></td><td><span class="pill ${t.status === 'active' ? 'ok' : 'off'}">${t.status === 'active' ? 'نشطة' : 'موقوفة'}</span></td><td>${esc(t.plan)}</td><td>${t.max_students}</td><td><button class="btn sm ghost" data-edit="${t.id}">تعديل</button> <button class="btn sm ${t.status === 'active' ? 'ghost' : 'gold'}" data-tog="${t.id}">${t.status === 'active' ? 'إيقاف' : 'تفعيل'}</button></td></tr>`).join('')}</tbody></table></div>` : empty('لا توجد جهات بعد. أضف أول جهة.')}</div>
  <div class="card"><h3>آخر العمليات</h3>${auditTable(au.data || [], true)}</div></div>`;
  $('#newT').onclick = () => tenantForm();
  $('#csvT').onclick = () => download('الجهات.csv', csv([['الاسم', 'الرابط', 'الحالة', 'الباقة', 'حد الطلاب', 'تاريخ الإضافة'], ...T.map((t) => [t.name, t.slug, t.status, t.plan, t.max_students, t.created_at])]));
  app.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = () => tenantForm(T.find((t) => t.id === b.dataset.edit))));
  app.querySelectorAll('[data-tog]').forEach((b) => (b.onclick = async () => {
    const t = T.find((x) => x.id === b.dataset.tog);
    if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'تأكيد؟'; return; }
    const { error } = await sb.from('tenants').update({ status: t.status === 'active' ? 'suspended' : 'active' }).eq('id', t.id);
    if (error) return toast(errMsg(error), 1);
    toast(t.status === 'active' ? 'أُوقفت الجهة' : 'فُعّلت الجهة'); adminPage();
  }));
}
function tenantForm(t) {
  modal(t ? 'تعديل الجهة' : 'جهة جديدة', `<form id="tf"><label for="tn">اسم الجهة</label><input id="tn" required value="${esc(t?.name || '')}">
  <label for="ts">الرابط (حروف إنجليزية صغيرة وأرقام وشرطة)</label><input id="ts" required dir="ltr" pattern="[a-z0-9][a-z0-9-]{1,39}" value="${esc(t?.slug || '')}" ${t ? 'readonly' : ''}>
  <div class="g2"><div><label for="tp">الباقة</label><input id="tp" value="${esc(t?.plan || 'free')}"></div><div><label for="tm">حد الطلاب</label><input id="tm" type="number" min="1" value="${t?.max_students || 200}"></div></div>
  ${t ? '' : `<label for="ta">بريد مدير الجهة</label><input id="ta" type="email" dir="ltr" required><label for="tan">اسم مدير الجهة</label><input id="tan" required>`}
  <div class="err" id="te" role="alert"></div><button class="btn gold wide">${t ? 'حفظ' : 'إنشاء الجهة'}</button></form>`);
  $('#tf').onsubmit = async (e) => {
    e.preventDefault();
    const row = { name: $('#tn').value.trim(), plan: $('#tp').value.trim() || 'free', max_students: Number(toEn($('#tm').value)) || 200 };
    if (t) {
      const { error } = await sb.from('tenants').update(row).eq('id', t.id);
      if (error) { $('#te').textContent = errMsg(error); return; }
    } else {
      row.slug = $('#ts').value.trim().toLowerCase();
      if (RESERVED.has(row.slug)) { $('#te').textContent = 'هذا الرابط محجوز، اختر غيره.'; return; }
      const { data, error } = await sb.from('tenants').insert(row).select('id').single();
      if (error) { $('#te').textContent = /duplicate|unique/i.test(error.message) ? 'هذا الرابط مستخدم لجهة أخرى.' : errMsg(error); return; }
      try { await callFn('invite-member', { tenant_id: data.id, email: $('#ta').value, full_name: $('#tan').value, role: 'tenant_admin' }); }
      catch (err) { toast('أُنشئت الجهة لكن تعذّر إضافة مديرها: ' + (err.userMessage || ''), 1); }
    }
    closeModal(); toast('تم الحفظ'); adminPage();
  };
}
function auditTable(rows, withTenant) {
  const ACT = { insert: 'إضافة', update: 'تعديل', delete: 'حذف' };
  return rows.length ? `<div class="tw"><table class="stack"><thead><tr><th>الوقت</th><th>العملية</th><th>الجدول</th>${withTenant ? '<th>الجهة</th>' : ''}<th>المستخدم</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${fmtDate(r.at)} ${new Date(r.at).toLocaleTimeString('ar-SA-u-nu-arab', { hour: '2-digit', minute: '2-digit' })}</td><td>${ACT[r.action] || esc(r.action)}</td><td class="en" dir="ltr">${esc(r.table_name)}</td>${withTenant ? `<td class="en" dir="ltr">${esc((r.tenant_id || '').slice(0, 8))}</td>` : ''}<td>${esc(r.profiles?.full_name || '—')}</td></tr>`).join('')}</tbody></table></div>` : empty('لا توجد عمليات بعد.');
}

// ---------------------------------------------------------------- لوحة الجهة
function tabsFor() {
  if (isStaff()) {
    return [['home', 'نظرة عامة', 'grid'], ['members', 'الأعضاء', 'users'], ['lessons', 'الدروس', 'book'], ['board', 'السبورة', 'pen'], ['live', 'حصة مباشرة', 'video'], ['quizzes', 'الاختبارات والنتائج', 'quiz'],
      ...(has('tenant_admin') ? [['audit', 'سجل العمليات', 'chart'], ['settings', 'إعدادات الجهة', 'gear']] : [])];
  }
  if (has('student')) return [['home', 'صفحتي', 'home'], ['lessons', 'الدروس', 'book'], ['quizzes', 'الاختبارات', 'quiz'], ['board', 'كراسة التدريب', 'pen'], ['live', 'حصة مباشرة', 'video'], ['honor', 'لوحة الشرف', 'trophy']];
  return [['home', 'أبنائي', 'users']];
}
async function dashboard(tab) {
  const tabs = tabsFor();
  const cur = tabs.find((t) => t[0] === tab) ? tab : 'home';
  const nav = `<nav class="tabsbar" aria-label="أقسام اللوحة">${tabs.map(([id, t, i]) => `<a href="/${esc(S.tenant.slug)}${id === 'home' ? '' : '/' + id}" data-link class="${id === cur ? 'on' : ''}" ${id === cur ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span></a>`).join('')}</nav>`;
  setDock([...tabs.map(([id, t, i]) => ({ href: `/${S.tenant.slug}${id === 'home' ? '' : '/' + id}`, tip: t, ic: i, on: id === cur })), { href: '/', tip: 'الصفحة الرئيسية', ic: 'home' }], (tabs.find((t) => t[0] === cur) || [])[1]);
  app.innerHTML = `<div class="page">${nav}<section id="sec"><div class="load">جارٍ التحميل…</div></section></div>`;
  const sec = $('#sec');
  const T = S.tenant.id;
  try {
    if (cur === 'home') return isStaff() ? staffHome(sec, T) : has('student') ? studentHome(sec, T) : guardianHome(sec, T);
    if (cur === 'members') return membersTab(sec, T);
    if (cur === 'lessons') return lessonsTab(sec, T);
    if (cur === 'quizzes') return quizzesTab(sec, T);
    if (cur === 'honor') return honorTab(sec, T);
    if (cur === 'board') { sec.innerHTML = boardHTML(); setBoardExit(() => go('/' + S.tenant.slug)); setBoardLive(liveInfo()); setBoardSession(openClassSession); setBoardTeacher({ key: S.tenant.id, name: isStaff() ? (S.profile?.full_name || '') : '', canEdit: isStaff() }); setBoardTest((l) => go('/' + S.tenant.slug + '/quizzes')); mountBoard(); loadBoardLessons(); return; }
    if (cur === 'live') return liveTab(sec);
    if (cur === 'audit') return auditTab(sec, T);
    if (cur === 'settings') return settingsTab(sec, T);
  } catch (e) {
    sec.innerHTML = empty(errMsg(e));
  }
}

async function staffHome(sec, T) {
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const [mem, att, lb] = await Promise.all([
    sb.from('memberships').select('role, status').eq('tenant_id', T),
    sb.from('attempts').select('score, total, created_at').eq('tenant_id', T).gte('created_at', since),
    sb.rpc('tenant_leaderboard', { p_tenant: T, p_limit: 5 }),
  ]);
  const M = mem.data || [], A = att.data || [];
  const cnt = (r) => M.filter((m) => m.role === r && m.status === 'active').length;
  const avg = A.length ? Math.round((A.reduce((s, a) => s + a.score / Math.max(a.total, 1), 0) / A.length) * 100) : 0;
  sec.innerHTML = `${ph('مرحباً ' + esc(S.profile?.full_name || ''), 'صورة سريعة عن ' + esc(S.tenant.name))}
  <div class="stats"><div class="stat"><b>${cnt('student')}</b><span>طالب</span></div><div class="stat"><b>${cnt('teacher')}</b><span>معلم</span></div><div class="stat"><b>${A.length}</b><span>محاولة اختبار هذا الأسبوع</span></div><div class="stat"><b>${avg}%</b><span>متوسط الدرجات</span></div></div>
  <div class="card"><h3>${ico('trophy')} لوحة الشرف</h3>${honorList(lb.data || [])}</div>`;
}
function honorList(rows) {
  return rows.length ? `<ol class="honorlist">${rows.map((r, i) => `<li><span class="rk">${i + 1}</span><b>${esc(r.full_name || 'طالب')}</b><span class="pts">${r.points} نقطة</span></li>`).join('')}</ol>` : empty('لا توجد نقاط بعد. تبدأ مع أول اختبار.');
}
async function honorTab(sec, T) {
  const { data } = await sb.rpc('tenant_leaderboard', { p_tenant: T, p_limit: 20 });
  sec.innerHTML = ph('لوحة الشرف', 'أعلى الطلاب نقاطاً في ' + esc(S.tenant.name)) + `<div class="card">${honorList(data || [])}</div>`;
}

async function studentHome(sec, T) {
  const uid = S.session.user.id;
  const [att, pts] = await Promise.all([
    sb.from('attempts').select('score, total, created_at, quizzes(title)').eq('tenant_id', T).eq('student_id', uid).order('created_at', { ascending: false }).limit(8),
    sb.from('points_ledger').select('amount').eq('tenant_id', T).eq('student_id', uid),
  ]);
  const P = (pts.data || []).reduce((s, x) => s + x.amount, 0);
  const A = att.data || [];
  sec.innerHTML = `${ph('أهلاً يا ' + esc((S.profile?.full_name || '').split(' ')[0] || 'بطل'), 'واصل التعلّم، كل اختبار يقرّبك من لوحة الشرف')}
  <div class="stats"><div class="stat"><b>${P}</b><span>نقطة</span></div><div class="stat"><b>${A.length}</b><span>آخر المحاولات</span></div></div>
  <div class="card"><h3>نتائجي الأخيرة</h3>${A.length ? `<div class="list">${A.map((a) => `<div class="item"><span class="aic">${ico('quiz')}</span><div><h4>${esc(a.quizzes?.title || 'اختبار')}</h4><p>${a.score} من ${a.total} · ${fmtDate(a.created_at)}</p></div></div>`).join('')}</div>` : empty('لم تحل أي اختبار بعد.')}
  <a class="btn gold" href="/${esc(S.tenant.slug)}/quizzes" data-link>${ico('quiz')} ابدأ اختباراً</a></div>`;
}

async function guardianHome(sec, T) {
  const { data: kids } = await sb.from('guardians').select('student_id, profiles!guardians_student_id_fkey(full_name)').eq('tenant_id', T).eq('guardian_id', S.session.user.id);
  const K = kids || [];
  if (!K.length) { sec.innerHTML = ph('أبنائي', '') + empty('لم يُربط حسابك بأي طالب بعد. تواصل مع إدارة الجهة.'); return; }
  const { data: att } = await sb.from('attempts').select('student_id, score, total, created_at, quizzes(title)').eq('tenant_id', T).in('student_id', K.map((k) => k.student_id)).order('created_at', { ascending: false }).limit(50);
  sec.innerHTML = ph('أبنائي', 'نتائج الاختبارات أولاً بأول') + K.map((k) => {
    const A = (att || []).filter((a) => a.student_id === k.student_id);
    return `<div class="card"><h3>${esc(k.profiles?.full_name || 'طالب')}</h3>${A.length ? `<div class="list">${A.slice(0, 10).map((a) => `<div class="item"><div><h4>${esc(a.quizzes?.title || 'اختبار')}</h4><p>${a.score} من ${a.total} · ${fmtDate(a.created_at)}</p></div></div>`).join('')}</div>` : empty('لا توجد نتائج بعد.')}</div>`;
  }).join('');
}

// ---------------------------------------------------------------- الأعضاء وكروت الدخول
const realEmail = (e) => (e && !e.endsWith('@students.fatouhtony.workers.dev') ? e : '—');
async function membersTab(sec, T) {
  const { data, error } = await sb.from('memberships').select('id, role, status, user_id, profiles(full_name, email)').eq('tenant_id', T).order('role');
  if (error) throw error;
  const M = data || [];
  const admin = has('tenant_admin');
  sec.innerHTML = `${ph('الأعضاء', toAr(M.filter((m) => m.role === 'student').length) + ' طالب', `<div class="row"><button class="btn gold" id="invS">${ico('users')} إضافة طالب</button>${has('tenant_admin') ? `<button class="btn ghost" id="inv">إضافة معلم أو مشرف</button>` : ''}</div>`)}
  <div class="card">${M.length ? `<div class="tw"><table class="stack"><thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>${M.map((m) => `<tr><td><b>${esc(m.profiles?.full_name || '—')}</b></td><td class="en" dir="ltr">${esc(realEmail(m.profiles?.email))}</td><td>${ROLE_AR[m.role]}</td><td><span class="pill ${m.status === 'active' ? 'ok' : 'off'}">${m.status === 'active' ? 'نشط' : 'موقوف'}</span></td><td>${m.role === 'student' && canTeach() ? `<button class="btn sm ghost" data-card="${m.user_id}" data-name="${esc(m.profiles?.full_name || '')}">🔑 كود الدخول</button> ` : ''}${admin && m.user_id !== S.session.user.id ? `<button class="btn sm ghost" data-st="${m.id}" data-s="${m.status}">${m.status === 'active' ? 'إيقاف' : 'تفعيل'}</button> ` : ''}${admin && m.role === 'student' ? `<button class="btn sm ghost" data-del="${m.id}" data-nm="${esc(m.profiles?.full_name || 'الطالب')}">🗑 حذف</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : empty('لا يوجد أعضاء بعد.')}</div>`;
  $('#invS').onclick = () => studentAddForm(T);
  if ($('#inv')) $('#inv').onclick = () => inviteForm(T, M);
  sec.querySelectorAll('[data-card]').forEach((b) => (b.onclick = () => issueCard(T, b.dataset.card, b.dataset.name)));
  sec.querySelectorAll('[data-st]').forEach((b) => (b.onclick = async () => {
    if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = 'تأكيد؟'; return; }
    const { error: e } = await sb.from('memberships').update({ status: b.dataset.s === 'active' ? 'disabled' : 'active' }).eq('id', b.dataset.st);
    if (e) return toast(errMsg(e), 1);
    toast('تم التحديث'); membersTab(sec, T);
  }));
  sec.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = `تأكيد حذف ${b.dataset.nm}؟`; return; }
    const { error: e } = await sb.from('memberships').delete().eq('id', b.dataset.del);
    if (e) return toast(errMsg(e), 1);
    toast('تم حذف الطالب'); membersTab(sec, T);
  }));
}
// إضافة طالب بالاسم فقط، ثم يظهر كوده مباشرة
function studentAddForm(T) {
  modal('إضافة طالب', `<form id="saf"><label for="sn1">اسم الطالب</label><input id="sn1" required autocomplete="off" placeholder="الاسم الثلاثي">
  <p class="sm mut">لا يحتاج الطالب بريداً ولا كلمة مرور: سيظهر لك كود تعريفي ترسله له أو لولي أمره.</p><div class="err" id="sae" role="alert"></div><button class="btn gold wide">إضافة وإظهار الكود</button></form>`);
  $('#sn1').focus();
  $('#saf').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true;
    const name = $('#sn1').value.trim();
    try {
      const r = await callFn('invite-member', { tenant_id: T, full_name: name, email: '', role: 'student' });
      membersTab($('#sec'), T);
      issueCard(T, r.user_id, name);
    } catch (err) { btn.disabled = false; $('#sae').textContent = err.userMessage || errMsg(err); }
  };
}
function inviteForm(T, M) {
  const roles = ['teacher', 'supervisor', 'guardian', 'tenant_admin'];
  const students = M.filter((m) => m.role === 'student');
  modal('إضافة عضو', `<form id="ivf"><label for="iname">الاسم بالكامل</label><input id="iname" required autocomplete="off"><label for="imail">البريد الإلكتروني</label><input id="imail" type="email" required dir="ltr" autocomplete="off">
  <label for="irole">الدور</label><select id="irole">${roles.map((r) => `<option value="${r}">${ROLE_AR[r]}</option>`).join('')}</select>
  <div id="gwrap" hidden><label for="ikid">ولي أمر الطالب</label><select id="ikid">${students.map((s) => `<option value="${s.user_id}">${esc(s.profiles?.full_name || '')}</option>`).join('')}</select></div>
  <p class="sm mut">يدخل العضو ببريده برمز يصله، بدون كلمة مرور.</p><div class="err" id="ive" role="alert"></div><button class="btn gold wide">إضافة</button></form>`);
  $('#irole').onchange = () => { $('#gwrap').hidden = $('#irole').value !== 'guardian'; };
  $('#ivf').onsubmit = async (e) => {
    e.preventDefault();
    const btn = e.submitter; btn.disabled = true;
    try {
      const role = $('#irole').value;
      const r = await callFn('invite-member', { tenant_id: T, full_name: $('#iname').value, email: $('#imail').value, role, student_id: role === 'guardian' ? $('#ikid').value : null });
      closeModal(); toast(r.existed ? 'العضو موجود بالفعل' : 'تمت الإضافة');
      membersTab($('#sec'), T);
      if (role === 'student' && !r.existed) issueCard(T, r.user_id, $('#iname')?.value || '');
    } catch (err) {
      btn.disabled = false; $('#ive').textContent = err.userMessage || errMsg(err);
    }
  };
}
async function issueCard(T, studentId, name) {
  // كود جديد يلغي السابق؛ الكود يظهر مرة واحدة ولا يُخزَّن إلا بصمته
  const token = studentCode();
  const now = new Date().toISOString();
  const r1 = await sb.from('login_cards').update({ revoked_at: now }).eq('tenant_id', T).eq('student_id', studentId).is('revoked_at', null);
  if (r1.error) return toast(errMsg(r1.error), 1);
  const r2 = await sb.from('login_cards').insert({ tenant_id: T, student_id: studentId, token_hash: await sha256(token), created_by: S.session.user.id });
  if (r2.error) return toast(errMsg(r2.error), 1);
  const link = `${location.origin}/k#${token}`;
  const shown = token.slice(0, 5) + '-' + token.slice(5);
  modal('كود دخول ' + name, `<div class="qrcard" id="qrcard"><div class="qrhead">${esc(S.tenant.name)}</div><div class="kcode" dir="ltr">${shown}</div><div id="qr" class="qrbox"></div><h3>${esc(name)}</h3><p class="sm">يكتب الطالب الكود في «أنا طالب»، أو يصوّر الرمز فيدخل مباشرة</p></div>
  <div class="row center" style="gap:8px;margin-top:12px"><button class="btn sm gold" id="cp">نسخ الرابط</button><a class="btn sm" style="background:#25D366;color:#fff" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('كود دخول ' + name + ' إلى ' + S.tenant.name + ': ' + shown + '\nأو ادخل مباشرة من الرابط (خاص بالطالب، لا تنشره):\n' + link)}">إرسال لولي الأمر</a><button class="btn sm ghost" id="pr">طباعة</button></div>
  <p class="sm mut">هذا الكرت خاص بالطالب. إصدار كرت جديد يُلغي القديم فوراً.</p>`);
  await drawQR($('#qr'), link);
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(link); toast('تم النسخ'); } catch { toast('انسخ الرابط يدوياً', 1); } };
  $('#pr').onclick = () => window.print();
}
// ١٠ خانات من ٣٠ رمزاً واضحاً (بلا 0 O 1 I L U) ≈ ٤٩ بت
function studentCode() {
  const A = '23456789ABCDEFGHJKMNPQRSTVWXYZ', b = crypto.getRandomValues(new Uint8Array(10));
  return [...b].map((x) => A[x % 30]).join('');
}
async function drawQR(el, text) {
  if (!window.QRCode) {
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }).catch(() => null);
  }
  if (window.QRCode) new window.QRCode(el, { text, width: 220, height: 220, colorDark: '#071440', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M });
  else el.textContent = text;
}

// ---------------------------------------------------------------- الدروس
async function lessonsTab(sec, T) {
  const { data, error } = await sb.from('lessons').select('id, section, title, body, tenant_id, hidden, sort').or(`tenant_id.is.null,tenant_id.eq.${T}`).order('sort');
  if (error) throw error;
  const L = data || [];
  const staff = isStaff();
  const groups = S.sections.map((s) => [s, L.filter((l) => l.section === s.id)]).filter(([, l]) => l.length);
  const tile = (s, l) => {
    const mine = staff && l.tenant_id === T;
    return `<div class="stilew">
      <a class="stile${l.hidden ? ' off' : ''}" style="--c:${esc(s.color)}" href="/${esc(S.tenant.slug)}/lesson/${l.id}" data-link><span class="sic">${ico(s.icon)}</span><b>${esc(l.title)}</b>${l.tenant_id ? '<small>درس الجهة</small>' : ''}${l.hidden ? '<small>مخفي</small>' : ''}</a>
      ${mine ? `<div class="lsact"><button class="lsa" data-led="${l.id}" title="تعديل الدرس وملفاته">✎</button><button class="lsa" data-ldel="${l.id}" data-nm="${esc(l.title)}" title="حذف الدرس">🗑</button></div>` : ''}
    </div>`;
  };
  sec.innerHTML = ph('الدروس', toAr(L.length) + ' درساً' + (staff ? ' — أنشئ وعدّل دروس جهتك وارفع لها ملفات Word و Excel و PDF' : ''), staff ? `<button class="btn gold" id="newles">➕ درس جديد</button>` : '')
    + (groups.length ? groups.map(([s, ls]) => `<h3 class="qgh"><span style="--c:${esc(s.color)}">${ico(s.icon)}</span>${esc(s.title)}</h3><div class="stiles">${ls.map((l) => tile(s, l)).join('')}</div>`).join('') : empty('لا توجد دروس.'));
  if (!staff) { sec.onclick = null; return; }
  const ctx = () => ({ tenantId: T, tenantSlug: S.tenant.slug, sections: S.sections, userId: S.session.user.id, onSaved: () => lessonsTab(sec, T) });
  const nb = document.getElementById('newles'); if (nb) nb.onclick = () => openLessonEditor(ctx());
  sec.onclick = (e) => {
    const ed = e.target.closest('[data-led]'); const dl = e.target.closest('[data-ldel]');
    if (ed) { e.preventDefault(); openLessonEditor({ ...ctx(), lesson: L.find((x) => x.id === ed.dataset.led) }); }
    else if (dl) { e.preventDefault(); deleteLesson(dl.dataset.ldel, dl.dataset.nm, () => lessonsTab(sec, T)); }
  };
}
async function lessonPage(id) {
  app.innerHTML = '<div class="load">جارٍ تحميل الدرس…</div>';
  const { data: l } = await sb.from('lessons').select('*').eq('id', id).maybeSingle();
  if (!l) return notFound();
  const s = secOf(l.section);
  const paras = String(l.body || '').split('\n').filter((p) => p.trim());
  const { data: qz } = await sb.from('quizzes').select('id, title').eq('lesson_id', l.id).limit(1);
  const base = S.tenant ? '/' + esc(S.tenant.slug) : '';
  const teach = S.tenant && isStaff();
  app.innerHTML = '<div class="page lessonpage"></div>';
  const lp = app.querySelector('.lessonpage');
  renderLessonExperience(lp, { l, s, base, teach });
  if (S.tenant && l.tenant_id) { const fh = document.createElement('div'); lp.appendChild(fh); lessonFilesView(fh, l.tenant_id, l.id); }
  if (S.tenant && has('student')) {
    sb.from('progress').upsert({ tenant_id: S.tenant.id, student_id: S.session.user.id, lesson_id: l.id, done: true }).then(() => null);
  }
}

// ---------------------------------------------------------------- الاختبارات والنتائج
async function quizzesTab(sec, T) {
  const { data, error } = await sb.from('quizzes').select('id, section, title, tenant_id, lesson_id').or(`tenant_id.is.null,tenant_id.eq.${T}`).order('title');
  if (error) throw error;
  const Q = data || [];
  const groups = S.sections.map((s) => [s, Q.filter((q) => q.section === s.id)]).filter(([, q]) => q.length);
  let results = '';
  if (isStaff()) {
    const { data: A } = await sb.from('attempts').select('score, total, created_at, quiz_id, profiles(full_name), quizzes(title)').eq('tenant_id', T).order('created_at', { ascending: false }).limit(200);
    S.cache.attempts = A || [];
    results = `<div class="card"><div class="ph"><h3>آخر النتائج</h3><button class="btn sm ghost" id="csvA">${ico('chart')} تصدير CSV</button></div>${(A || []).length ? `<div class="tw"><table class="stack"><thead><tr><th>الطالب</th><th>الاختبار</th><th>الدرجة</th><th>التاريخ</th></tr></thead><tbody>${A.slice(0, 50).map((a) => `<tr><td>${esc(a.profiles?.full_name || '')}</td><td>${esc(a.quizzes?.title || '')}</td><td>${a.score} / ${a.total}</td><td>${fmtDate(a.created_at)}</td></tr>`).join('')}</tbody></table></div>` : empty('لا توجد نتائج بعد.')}</div>`;
  }
  sec.innerHTML = ph(isStaff() ? 'الاختبارات والنتائج' : 'الاختبارات', toAr(Q.length) + ' اختباراً') + results + groups.map(([s, qs]) => `<h3 class="qgh"><span style="--c:${esc(s.color)}">${ico(s.icon)}</span>${esc(s.title)}</h3><div class="stiles">${qs.map((q) => `<a class="stile" style="--c:${esc(s.color)}" href="/${esc(S.tenant.slug)}/quiz/${q.id}" data-link><span class="sic">${ico('quiz')}</span><b>${esc(q.title.replace(/^اختبار:\s*/, ''))}</b></a>`).join('')}</div>`).join('');
  const c = $('#csvA');
  if (c) c.onclick = () => download('النتائج.csv', csv([['الطالب', 'الاختبار', 'الدرجة', 'من', 'التاريخ'], ...S.cache.attempts.map((a) => [a.profiles?.full_name, a.quizzes?.title, a.score, a.total, a.created_at])]));
}
async function quizPage(id) {
  app.innerHTML = '<div class="load">جارٍ تحميل الاختبار…</div>';
  const pub = !S.tenant; // زائر أو اختبار مركزي خارج الجهة: يُصحَّح ولا يُحفظ
  const { data: paper, error } = await sb.rpc('quiz_paper', { p_quiz: id, p_tenant: pub ? null : S.tenant.id });
  if (error || !paper) return notFound();
  const back = pub ? '/' : `/${esc(S.tenant.slug)}/quizzes`;
  app.innerHTML = `<div class="page"><a class="btn sm ghost" href="${back}" data-link>→ العودة إلى الاختبارات</a>${quizView(paper, pub || has('student'))}${pub ? '<p class="sm mut center">وضع الزائر: الدرجة تظهر لك ولا تُحفظ.</p>' : ''}</div>`;
  bindQuiz(app, paper, async (answers) => {
    const { data: r, error: e } = pub
      ? await sb.rpc('grade_public', { p_quiz: id, p_answers: answers })
      : await sb.rpc('submit_attempt', { p_tenant: S.tenant.id, p_quiz: id, p_answers: answers });
    if (e) throw e;
    return r;
  });
}

// ---------------------------------------------------------------- مدير الجهة
async function auditTab(sec, T) {
  const { data, error } = await sb.from('audit_log').select('at, action, table_name, actor_id').eq('tenant_id', T).order('at', { ascending: false }).limit(100);
  if (error) throw error;
  const ids = [...new Set((data || []).map((r) => r.actor_id).filter(Boolean))];
  const { data: P } = ids.length ? await sb.from('profiles').select('id, full_name').in('id', ids) : { data: [] };
  const rows = (data || []).map((r) => ({ ...r, profiles: (P || []).find((p) => p.id === r.actor_id) }));
  sec.innerHTML = ph('سجل العمليات', 'كل إضافة وتعديل وحذف في الجهة، لا يمكن تعديله') + `<div class="card">${auditTable(rows, false)}</div>`;
}
function settingsTab(sec, T) {
  sec.innerHTML = ph('إعدادات الجهة', '') + `<form class="card" id="setf"><label for="sn">اسم الجهة</label><input id="sn" required value="${esc(S.tenant.name)}"><p class="sm mut">رابط الجهة: <span class="en" dir="ltr">${esc(location.origin)}/${esc(S.tenant.slug)}</span></p><div class="err" id="se" role="alert"></div><button class="btn gold">حفظ</button></form>`;
  $('#setf').onsubmit = async (e) => {
    e.preventDefault();
    const { error } = await sb.from('tenants').update({ name: $('#sn').value.trim() }).eq('id', T);
    if (error) { $('#se').textContent = errMsg(error); return; }
    S.tenant.name = $('#sn').value.trim(); header(); toast('تم الحفظ');
  };
}

// ---------------------------------------------------------------- البدء
footer();
if (configured) {
  sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { S.session = null; S.profile = null; S.mems = []; } });
  loadSession().then(() => { route(); askPasswordAfterLink(); });
} else {
  route();
}
export { S };

// Parallax: توهّج خلفية اللوحة يتبع المؤشر بنعومة (إحساس العمق) — يعمل في الوضع الداكن الكامل فقط
let _plRaf = 0, _plx = 0.5, _ply = 0.4;
addEventListener('pointermove', (e) => {
  if (!document.documentElement.classList.contains('dashmode')) return;
  _plx = e.clientX / innerWidth; _ply = e.clientY / innerHeight;
  if (_plRaf) return;
  _plRaf = requestAnimationFrame(() => {
    _plRaf = 0; const r = document.documentElement.style;
    r.setProperty('--px', (82 + (_plx - 0.5) * 14).toFixed(1) + '%');
    r.setProperty('--py', (-8 + (_ply - 0.5) * 12).toFixed(1) + '%');
    r.setProperty('--qx', (2 - (_plx - 0.5) * 14).toFixed(1) + '%');
    r.setProperty('--qy', (4 - (_ply - 0.5) * 10).toFixed(1) + '%');
  });
}, { passive: true });
