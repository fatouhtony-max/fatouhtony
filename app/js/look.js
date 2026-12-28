// المظهر: ٩ ثيمات داكنة فاخرة، ١٣ خطاً، حجم الخط والشعار، وطيف الماوس التفاعلي.
// الاختيار يُحفظ على جهاز الزائر فقط (localStorage).
import { $, toAr } from './ui.js';

// ثيمات داكنة فاخرة (زجاجية) — الهوية الجديدة. [المفتاح، الاسم، لون داكن، لون متوسط، لون مميّز]
export const SKINS3 = [
  ['midnight', 'ألوان الواجهة الأصلية', '#0f1d38', '#0b9560', '#38bdf8'],
  ['amberdark', 'الكهرمان الذهبي', '#140f08', '#2a2112', '#f59e0b'],
  ['emab', 'الزمرد الليلي', '#07140f', '#0e2a22', '#10b981'],
  ['cviolet', 'السديم البنفسجي', '#0d0a18', '#201634', '#a855f7'],
  ['rose', 'الوردي القرمزي', '#15080f', '#3a1424', '#fb7185'],
  ['teal', 'الفيروزي الصافي', '#07141a', '#0e2a33', '#2dd4bf'],
  ['indigo', 'النيلي الملكي', '#0a0d1f', '#171d3f', '#818cf8'],
  ['sunset', 'الغروب الدافئ', '#190c07', '#331a0e', '#fb923c'],
  ['slate', 'الرمادي الفاخر', '#0b0e14', '#1a2030', '#94a3b8'],
  // ثيمات فاتحة (نهارية)
  ['daylight', 'النهار السماوي', '#eef4ff', '#cfe0ff', '#2563eb'],
  ['cream', 'الكريمي الدافئ', '#faf3e6', '#efdcc0', '#c2730c'],
  ['mint', 'النعناع الفاتح', '#eafaf1', '#c9eed9', '#059669'],
  ['rosy', 'الوردي الفاتح', '#fdeef5', '#f8cfe0', '#db2777'],
  ['lavender', 'الأرجواني الفاتح', '#f2ecfd', '#dcd0f8', '#7c3aed'],
  // ثيمات داكنة إضافية
  ['deepsea', 'أعماق البحر', '#0d1b1e', '#123236', '#4fd1c5'],
  ['dusk', 'الشفق البنفسجي', '#17141f', '#2b2440', '#c792ea'],
  ['forest', 'الغابة الليلية', '#0f1a14', '#1b2e23', '#9ccc65'],
  // ثيمات فاتحة إضافية
  ['marble', 'الرخام الوردي', '#f6f5f2', '#2b2f36', '#b76e79'],
  ['olive', 'الزيتون الدافئ', '#f6f4ea', '#3f4a2a', '#c0673f'],
  ['nordic', 'الشمالي الهادئ', '#eef2f5', '#2e3a46', '#5fa8a0'],
  ['sakura', 'أزهار الكرز', '#fbf3f4', '#5a2a3a', '#e08ea0'],
  ['coffee', 'القهوة الكريمية', '#f5efe8', '#4b3426', '#c08552'],
  ['graphite', 'الجرافيت الفاتح', '#f3f4f6', '#1f2937', '#6366f1'],
  ['clay', 'الطين الدافئ', '#fbf1ea', '#6b3e2e', '#e07a5f'],
  ['silver', 'الفضي السماوي', '#f8fafc', '#334155', '#0ea5e9'],
  ['orchid', 'الأوركيد الفاتح', '#faf5ff', '#581c87', '#db2777'],
  ['coral', 'المرجان الفاتح', '#fff7f2', '#264653', '#e76f51'],
  // ثيمات متباينة الألوان: داكنة ثم فاتحة
  ['royalgold', 'الذهب الأسود', '#100d07', '#2b2412', '#e6b422'],
  ['ruby', 'الياقوت الأحمر', '#180609', '#3d1119', '#f43f5e'],
  ['neon', 'نيون المدينة', '#0a0714', '#231742', '#22e3e6'],
  ['ocean', 'المحيط والمرجان', '#04181f', '#0c3a4a', '#ff8a70'],
  ['wine', 'العنب والورد', '#150a18', '#3a1b43', '#f0a6ca'],
  ['jungle', 'الغابة الاستوائية', '#07150b', '#17402a', '#facc15'],
  ['volcano', 'البركان', '#120c0b', '#371d18', '#ff5722'],
  ['polar', 'الشفق القطبي', '#071220', '#123a4a', '#5eead4'],
  ['choco', 'الشوكولاتة والنعناع', '#17100d', '#3a2a23', '#8fe0bf'],
  ['cosmic', 'الكون الأزرق', '#080b22', '#1c2561', '#ffb54d'],
  ['steel', 'الفولاذ والليمون', '#0e1214', '#26323a', '#c5e648'],
  ['peach', 'الخوخ', '#ffe9dc', '#f3c6ae', '#d9623f'],
  ['candy', 'حلوى الأطفال', '#ffe3f1', '#f6b9da', '#e0398c'],
  ['lemon', 'الليمون', '#fdf6c9', '#e6d886', '#8a7400'],
  ['sky', 'السماء والشمس', '#dff3ff', '#a9d6ef', '#d97706'],
  ['pistachio', 'الفستق', '#e9f3d8', '#c4d9a4', '#5f8f2f'],
  ['desert', 'الصحراء', '#f3e2cd', '#d9bb93', '#b8632b'],
  ['turquoise', 'الفيروز الفاتح', '#d5f5f1', '#9adad2', '#0d8c83'],
  ['berry', 'التوت', '#ece3f8', '#cbb6e8', '#b0268f'],
];
// الثيمات الفاتحة (تحتاج قلب ألوان الأسطح والنصوص)
export const LIGHT_SKINS = new Set(['daylight', 'cream', 'mint', 'rosy', 'lavender', 'marble', 'olive', 'nordic', 'sakura', 'coffee', 'graphite', 'clay', 'silver', 'orchid', 'coral', 'peach', 'candy', 'lemon', 'sky', 'pistachio', 'desert', 'turquoise', 'berry']);
// الخلفيات المتحركة (خفيفة: تحريك transform و opacity فقط، وتتوقف لمن يفضّل تقليل الحركة)
const BGFX = [['none', 'بدون'], ['aurora', 'شفق'], ['waves', 'أمواج'], ['stars', 'نجوم'], ['pattern', 'زخرفة'], ['letters', 'حروف عربية'], ['bubbles', 'فقاعات'], ['grid', 'شبكة'], ['rain', 'مطر'], ['confetti', 'قصاصات'], ['glow', 'توهّج'], ['dots', 'نقاط'],
  ['snow', 'ثلج'], ['fireflies', 'يراعات'], ['lanterns', 'فوانيس'], ['leaves', 'أوراق شجر'], ['school', 'أدوات مدرسية'], ['nums', 'أرقام'], ['meteors', 'شهب'], ['orbit', 'مدارات']];
// خلفية الصفحة الثابتة: كلها مبنية من ألوان الثيم فتتغيّر معه (تنسيقاتها .pb-* في app.css)
export const PBG = [['auto', 'سادة'], ['aurora', 'شفق'], ['mesh', 'ألوان متداخلة'], ['spot', 'إضاءة مسرح'], ['corners', 'أركان مضيئة'], ['sunset', 'غروب'], ['emerald', 'زمردي'], ['violet', 'بنفسجي'], ['space', 'فضاء'], ['geo', 'شبكة هندسية'], ['arabesque', 'زخرفة إسلامية'], ['hex', 'خلايا'], ['rings', 'دوائر'], ['diag', 'شرائح مائلة'], ['zigzag', 'زجزاج'], ['paper', 'كرّاسة'], ['dotsoft', 'منقّطة'], ['ribbon', 'أشرطة ملوّنة'], ['tri', 'مثلثات']];
// أيقونات البطاقات: الشكل ولوحة الألوان
const TSHAPES = [['round', 'مدوّر'], ['circle', 'دائرة'], ['square', 'مربع'], ['squircle', 'وسادة'], ['leaf', 'ورقة'], ['drop', 'قطرة'], ['hexa', 'سداسي'], ['octa', 'ثماني'], ['diamond', 'معيّن'], ['shield', 'درع'], ['flower', 'زهرة'], ['star8', 'نجمة ثمانية']];
const TPALS = [['multi', 'متعددة'], ['theme', 'ألوان الثيم'], ['one', 'لون واحد'], ['pastel', 'باستيل'], ['neon', 'نيون'], ['gold', 'ذهبي'], ['glass', 'زجاجي'], ['line', 'إطار فقط'], ['duo', 'متدرّجة لونين'], ['bare', 'بلا خلفية']];
const FONTS = [['Cairo', 'القاهرة'], ['Tajawal', 'تجوال'], ['Almarai', 'المراعي'], ['IBM Plex Sans Arabic', 'بلكس'], ['El Messiri', 'المسيري'],
  ['Changa', 'شانجا'], ['Noto Naskh Arabic', 'النسخ'], ['Amiri', 'أميري'], ['Scheherazade New', 'نسخ تقليدي'], ['Aref Ruqaa', 'الرقعة'],
  ['Marhey', 'مرهي'], ['Lemonada', 'ليموناضة'], ['Baloo Bhaijaan 2', 'بالو'],
  ['Noto Kufi Arabic', 'كوفي نوتو'], ['Reem Kufi Fun', 'ريم مرِح'], ['Lateef', 'لطيف'], ['Markazi Text', 'مركزي'], ['Lalezar', 'لاله‌زار'],
  ['Readex Pro', 'ريدكس'], ['Rakkas', 'ركّاس'], ['Mada', 'مدى'], ['Harmattan', 'هرمتّان'], ['Gulzar', 'كلزار']];
// ألوان جاهزة لخيارات لون الخلفية/النص/الإطار
const UCOLORS = ['#0b1222', '#10233f', '#1a132e', '#0f2a22', '#2a1012', '#13161d', '#ffffff', '#f5efe0', '#e8f0ff', '#fde9f1', '#eafaf1'];
const LOOK0 = { skin: 'midnight', font: 'Cairo', z: 100, aura: true, lg: 130, bgfx: 'none', logoPos: 'tr', dockPos: 'br', dockSize: 'm', dockMode: 'reveal', bg: '', ink: '', line: '', ishape: 'circle', cardshape: 'round', cardstyle: 'slide', slideW: 0, pbg: 'auto', tshape: 'round', tpal: 'multi' };
// مقاس شريحة الرئيسية: 0 = تلقائي (تناسب الشاشة)، وإلا نسبة من عرض الصفحة
const SLIDE_MIN = 50, SLIDE_MAX = 100;
const slideClamp = (v) => Math.max(SLIDE_MIN, Math.min(SLIDE_MAX, Math.round(+v / 5) * 5));
// النسبة الظاهرة فعلاً الآن، ليبدأ التكبير والتصغير منها في الوضع التلقائي
function slideShown() {
  const v = lookNow().slideW; if (v) return v;
  const a = document.querySelector('#ix'), b = document.querySelector('#ix .ix-in');
  return a && b ? slideClamp((b.getBoundingClientRect().width / a.getBoundingClientRect().width) * 100) : 100;
}
function applySlide(v) {
  const r = document.documentElement;
  r.classList.toggle('ixsized', !!v);
  if (v) r.style.setProperty('--ixp', String(v / 100)); else r.style.removeProperty('--ixp');
}
const KEY = 'imt_look';
export let auraColor = '#38bdf8'; // لون طيف الماوس يتبع الثيم النشط

export function lookNow() {
  let L = {};
  try { L = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* المتصفح يمنع التخزين */ }
  // «ممتلئ» كان الافتراضي القديم ويُحفظ تلقائيًا مع أي إعداد؛ يتحوّل مرة واحدة لنمط الواجهة، ومن يختاره بعدها يبقى له (cs: 1)
  if (L.cardstyle === 'filled' && !L.cs) delete L.cardstyle;
  L = { ...LOOK0, ...L };
  // الهوية الجديدة فقط: أي ثيم قديم محفوظ يتحوّل تلقائياً للثيم الداكن الافتراضي
  if (!SKINS3.some((s) => s[0] === L.skin)) L.skin = LOOK0.skin;
  return L;
}
export function applyLook() {
  const L = lookNow(), r = document.documentElement;
  r.dataset.skin = L.skin;
  r.classList.toggle('lightskin', LIGHT_SKINS.has(L.skin)); // قلب الأسطح للثيمات الفاتحة
  auraColor = (getComputedStyle(r).getPropertyValue('--gold2') || '').trim() || '#38bdf8';
  r.style.setProperty('--font', `'${L.font}', Cairo, Tahoma, sans-serif`);
  r.style.setProperty('--z', String(L.z / 100));
  r.style.setProperty('--lg', String((L.lg || 130) / 100));
  // تحكّم المستخدم: موضع الشعار، وموضع أيقونات المهام وحجمها وطريقة عرضها
  r.dataset.logo = L.logoPos || 'tr';
  r.dataset.dock = L.dockPos || 'br';
  r.dataset.docksize = L.dockSize || 'm';
  r.dataset.dockmode = L.dockMode || 'reveal';
  r.dataset.tshape = L.tshape; r.dataset.tpal = L.tpal;
  r.dataset.ishape = L.ishape || 'circle';
  r.dataset.cardshape = L.cardshape || 'round'; // شكل بطاقات العرض
  r.dataset.cardstyle = L.cardstyle || 'slide'; // نمط ألوان بطاقات العرض
  // تجاوزات ألوان المستخدم: الخلفية والنص والإطارات (فارغ = حسب الثيم)
  const ov = (name, cls, val) => { if (val) { r.style.setProperty(name, val); r.classList.add(cls); } else { r.style.removeProperty(name); r.classList.remove(cls); } };
  ov('--ubg', 'ubg', L.bg); ov('--uink', 'uink', L.ink); ov('--uline', 'uline', L.line);
  applySlide(L.slideW);
  const coarse = matchMedia('(pointer:coarse)').matches, rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  r.classList.toggle('aura', !!L.aura && !coarse && !rm);
  setPbg(L.pbg);
  setBgfx(L.bgfx || 'none');
  dispatchEvent(new Event('lookchange'));
}
// طبقة الخلفية الثابتة خلف كل الصفحات
function setPbg(k) {
  let el = document.getElementById('pbg');
  if (!el) { el = document.createElement('div'); el.id = 'pbg'; el.setAttribute('aria-hidden', 'true'); document.body.prepend(el); }
  el.className = 'pb-' + (PBG.some((x) => x[0] === k) ? k : 'auto');
}
export function nextPbg() {
  const i = PBG.findIndex((x) => x[0] === lookNow().pbg); const n = PBG[(i + 1) % PBG.length];
  setLook({ pbg: n[0] }); return n[1];
}
// طبقة الخلفية المتحركة خلف المحتوى
function setBgfx(kind) {
  let el = document.getElementById('abg');
  if (kind === 'none') { el?.remove(); return; }
  if (el && el.dataset.k === kind) return;
  if (!el) { el = document.createElement('div'); el.id = 'abg'; el.setAttribute('aria-hidden', 'true'); document.getElementById('pbg').after(el); }
  el.dataset.k = kind; el.className = 'abg abg-' + kind;
  const rnd = (a, b) => a + Math.random() * (b - a);
  if (kind === 'aurora') el.innerHTML = '<i></i><i></i><i></i>';
  else if (kind === 'waves') el.innerHTML = [0, 1, 2].map((i) => `<svg class="wv wv${i}" viewBox="0 0 1440 160" preserveAspectRatio="none"><path d="M0 80 C 240 20 480 140 720 80 C 960 20 1200 140 1440 80 L 1440 160 L 0 160 Z"/></svg>`).join('');
  else if (kind === 'stars') el.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;--s:${rnd(1.5, 4).toFixed(1)}px;animation-delay:${rnd(-6, 0).toFixed(1)}s;animation-duration:${rnd(3, 7).toFixed(1)}s"></i>`).join('');
  else if (kind === 'pattern') el.innerHTML = '';
  else if (kind === 'letters') { const L = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي'; el.innerHTML = Array.from({ length: 22 }, () => `<i style="left:${rnd(0, 96)}%;font-size:${rnd(28, 72).toFixed(0)}px;animation-duration:${rnd(18, 34).toFixed(0)}s;animation-delay:${rnd(-34, 0).toFixed(0)}s">${L[Math.floor(Math.random() * L.length)]}</i>`).join(''); }
  else if (kind === 'bubbles') el.innerHTML = Array.from({ length: 18 }, () => { const d = rnd(14, 70); return `<i style="left:${rnd(0, 96)}%;width:${d}px;height:${d}px;animation-duration:${rnd(14, 28).toFixed(0)}s;animation-delay:${rnd(-28, 0).toFixed(0)}s"></i>`; }).join('');
  else if (kind === 'snow') el.innerHTML = Array.from({ length: 46 }, () => `<i style="left:${rnd(0, 100)}%;--s:${rnd(3, 9).toFixed(1)}px;animation-duration:${rnd(9, 20).toFixed(1)}s;animation-delay:${rnd(-20, 0).toFixed(1)}s"></i>`).join('');
  else if (kind === 'fireflies') el.innerHTML = Array.from({ length: 26 }, () => `<i style="left:${rnd(2, 97)}%;top:${rnd(4, 95)}%;animation-duration:${rnd(5, 12).toFixed(1)}s;animation-delay:${rnd(-12, 0).toFixed(1)}s"></i>`).join('');
  else if (kind === 'meteors') el.innerHTML = Array.from({ length: 9 }, () => `<i style="left:${rnd(10, 115)}%;top:${rnd(-10, 45)}%;animation-duration:${rnd(5, 11).toFixed(1)}s;animation-delay:${rnd(-11, 0).toFixed(1)}s"></i>`).join('');
  else if (kind === 'orbit') el.innerHTML = [38, 60, 84].map((d, i) => `<i style="--d:${d}vmin;animation-duration:${26 + i * 14}s"></i>`).join('');
  else if (['lanterns', 'leaves', 'school', 'nums'].includes(kind)) { const set = { lanterns: ['🏮', '🌙', '⭐'], leaves: ['🍃', '🍂', '🌿'], school: ['✏️', '📖', '📐', '🎨', '🖍️'], nums: [...'٠١٢٣٤٥٦٧٨٩'] }[kind]; el.innerHTML = Array.from({ length: kind === 'nums' ? 22 : 14 }, (_, i) => `<i style="left:${rnd(0, 96)}%;font-size:${rnd(20, 46).toFixed(0)}px;animation-duration:${rnd(18, 34).toFixed(0)}s;animation-delay:${rnd(-34, 0).toFixed(0)}s">${set[i % set.length]}</i>`).join(''); }
  else if (kind === 'glow') el.innerHTML = '<i></i><i></i><i></i>';
  else if (kind === 'grid' || kind === 'dots') el.innerHTML = '';
  else if (kind === 'rain') el.innerHTML = Array.from({ length: 50 }, () => `<i style="left:${rnd(0, 100)}%;height:${rnd(40, 100).toFixed(0)}px;animation-duration:${rnd(0.6, 1.4).toFixed(2)}s;animation-delay:${rnd(-2, 0).toFixed(2)}s"></i>`).join('');
  else if (kind === 'confetti') { const cs = ['var(--gold)', 'var(--gold2)', 'var(--royal)', '#fb7185', '#38bdf8', '#2ecc71']; el.innerHTML = Array.from({ length: 36 }, () => `<i style="left:${rnd(0, 100)}%;background:${cs[Math.floor(Math.random() * cs.length)]};animation-duration:${rnd(4, 9).toFixed(1)}s;animation-delay:${rnd(-9, 0).toFixed(1)}s;transform:rotate(${rnd(0, 360).toFixed(0)}deg)"></i>`).join(''); }
}
function setLook(p) {
  const L = { ...lookNow(), ...p };
  try { localStorage.setItem(KEY, JSON.stringify(L)); } catch { /* لا شيء */ }
  applyLook();
  if ($('#lookp')) lookPanel(true); // حدّث لوحة المظهر فقط إن كانت مفتوحة (لا تفتحها من منتقي الرصيف)
}
const sw = (L) => ([k, n, bg, nv, gd]) => `<button class="sw2 ${L.skin === k ? 'on' : ''}" data-look="skin" data-id="${k}" data-tip="${n}" aria-label="${n}" style="background:linear-gradient(135deg,${bg} 0 46%,${nv} 46% 78%,${gd} 78%)"></button>`;
export function lookPanel(keep) {
  const el = $('#lookp');
  if (!keep && el) { el.remove(); return; }
  const L = lookNow();
  const host = el || document.createElement('div');
  host.id = 'lookp'; host.className = 'lookp'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'الخط والمظهر');
  host.innerHTML = `<div class="row" style="gap:8px"><b style="font-size:16px">الخط والمظهر</b><button class="btn sm ghost sp" data-look="x" style="min-height:32px;padding:0 12px">إخفاء ×</button></div>
  ${document.getElementById('ix') ? `<div class="lk">مقاس الواجهة الرئيسية</div>
  <div class="lrow ixsz"><button class="nc2 sm2" data-look="slide" data-id="-5" aria-label="تصغير الواجهة">−</button><input type="range" min="${SLIDE_MIN}" max="${SLIDE_MAX}" step="5" value="${slideShown()}" data-look="slider" aria-label="مقاس الواجهة الرئيسية"><button class="nc2 sm2" data-look="slide" data-id="5" aria-label="تكبير الواجهة">+</button><b id="ixszv">${toAr(slideShown())}٪</b></div>
  <div class="fws">${[[0, 'تلقائي (يناسب الشاشة)'], [60, 'صغير'], [75, 'متوسط'], [100, 'بعرض الصفحة']].map(([v, n]) => `<button class="fw ${L.slideW === v ? 'on' : ''}" data-look="slideset" data-id="${v}">${n}</button>`).join('')}</div>` : ''}
  <div class="lk">الثيمات</div><div class="sws">${SKINS3.map(sw(L)).join('')}</div>
  <div class="lk">خلفية الصفحة</div><div class="pvs">${PBG.map(([k, n]) => `<button class="pv ${L.pbg === k ? 'on' : ''}" data-look="pbg" data-id="${k}"><i class="pb-${k}"></i><span>${n}</span></button>`).join('')}</div>
  <div class="lk">شكل أيقونات البطاقات</div><div class="pvs pvi">${TSHAPES.map(([k, n], i) => `<button class="pv ${L.tshape === k ? 'on' : ''}" data-look="tshape" data-id="${k}"><i class="ts-${k}" style="--c:${['#12a869', '#dc4450', '#3a7bd5', '#8450cf'][i % 4]}"></i><span>${n}</span></button>`).join('')}</div>
  <div class="lk">ألوان أيقونات البطاقات</div><div class="fws">${TPALS.map(([k, n]) => `<button class="fw ${L.tpal === k ? 'on' : ''}" data-look="tpal" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">خلفية متحركة</div><div class="fws">${BGFX.map(([k, n]) => `<button class="fw ${(L.bgfx || 'none') === k ? 'on' : ''}" data-look="bgfx" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">خط المنصة</div><select data-look="font" aria-label="خط المنصة" style="min-height:40px;font-family:'${L.font}'">${FONTS.map(([f, n]) => `<option value="${f}" ${L.font === f ? 'selected' : ''} style="font-family:'${f}'">${n}</option>`).join('')}</select>
  <div class="lrow"><span class="lk" style="margin:0">حجم الخط</span><button class="nc2 sm2" data-look="z" data-id="-5" aria-label="تصغير الخط">−</button><b>${toAr(L.z)}٪</b><button class="nc2 sm2" data-look="z" data-id="5" aria-label="تكبير الخط">+</button></div>
  <div class="lrow"><span class="lk" style="margin:0">حجم الشعار</span><button class="nc2 sm2" data-look="lg" data-id="-10" aria-label="تصغير الشعار">−</button><b>${toAr(L.lg || 130)}٪</b><button class="nc2 sm2" data-look="lg" data-id="10" aria-label="تكبير الشعار">+</button></div>
  <div class="lk">موضع الشعار</div><div class="fws">${[['tr', 'يمين أعلى'], ['tl', 'يسار أعلى'], ['tc', 'منتصف أعلى'], ['off', 'إخفاء']].map(([k, n]) => `<button class="fw ${(L.logoPos || 'tr') === k ? 'on' : ''}" data-look="logopos" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">موضع أيقونات المهام</div><div class="fws">${[['br', 'يمين أسفل'], ['cr', 'يمين وسط'], ['bl', 'يسار أسفل'], ['tr', 'يمين أعلى']].map(([k, n]) => `<button class="fw ${(L.dockPos || 'br') === k ? 'on' : ''}" data-look="dockpos" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">حجم أيقونات المهام</div><div class="fws">${[['s', 'صغير'], ['m', 'متوسط'], ['l', 'كبير']].map(([k, n]) => `<button class="fw ${(L.dockSize || 'm') === k ? 'on' : ''}" data-look="docksize" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">طريقة عرض الأيقونات</div><div class="fws">${[['reveal', 'عند قرب الماوس'], ['always', 'ثابتة دائمًا'], ['hidden', 'بالمقبض فقط']].map(([k, n]) => `<button class="fw ${(L.dockMode || 'reveal') === k ? 'on' : ''}" data-look="dockmode" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">شكل الأيقونات</div><div class="fws">${[['circle', 'دائرة'], ['round', 'مربع مدوّر'], ['square', 'مربع']].map(([k, n]) => `<button class="fw ${(L.ishape || 'circle') === k ? 'on' : ''}" data-look="ishape" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">شكل البطاقات</div><div class="fws">${[['round', 'مربع مدوّر'], ['sharp', 'مربع حاد'], ['pill', 'منحنى كبير']].map(([k, n]) => `<button class="fw ${(L.cardshape || 'round') === k ? 'on' : ''}" data-look="cardshape" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">نمط ألوان البطاقات</div><div class="fws">${[['slide', 'مثل الواجهة'], ['filled', 'ممتلئ'], ['soft', 'ناعم'], ['outline', 'محدّد']].map(([k, n]) => `<button class="fw ${L.cardstyle === k ? 'on' : ''}" data-look="cardstyle" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">لون الخلفية</div><div class="lcol"><input type="color" class="lci" data-look="bgc" value="${L.bg || '#0b1222'}" aria-label="لون الخلفية"><button class="fw ${!L.bg ? 'on' : ''}" data-look="bgreset">تلقائي</button></div>
  <div class="lk">لون النص في الصفحة كلها</div><div class="lcol"><input type="color" class="lci" data-look="inkc" value="${L.ink || '#eaf0ff'}" aria-label="لون النص"><button class="fw ${!L.ink ? 'on' : ''}" data-look="inkreset">تلقائي</button></div>
  <div class="lk">لون الإطارات</div><div class="lcol"><input type="color" class="lci" data-look="linec" value="${L.line || '#2a3a6a'}" aria-label="لون الإطارات"><button class="fw ${!L.line ? 'on' : ''}" data-look="linereset">تلقائي</button></div>
  <label class="row" style="font-weight:700;margin-top:10px;cursor:pointer;font-size:14px"><input type="checkbox" data-look="aura" ${L.aura ? 'checked' : ''} style="width:18px;min-height:18px"> الطيف التفاعلي مع الماوس</label>
  <div class="row" style="margin-top:10px;gap:6px"><button class="btn sm ghost" data-look="reset" style="min-height:34px">الافتراضي</button></div><span class="lpar" aria-hidden="true"></span>`;
  if (!el) document.body.appendChild(host);
  placeLook();
}
export function placeLook() {
  const host = $('#lookp'), b = document.querySelector('.dock [data-dock="look"]');
  if (!host) return;
  if (!b) { host.style.right = '84px'; host.style.bottom = '16px'; host.style.top = 'auto'; return; }
  const r = b.getBoundingClientRect(), h = host.offsetHeight;
  const top = Math.max(10, Math.min(innerHeight - h - 10, r.top + r.height / 2 - h / 2));
  host.style.top = top + 'px'; host.style.bottom = 'auto'; host.style.right = (innerWidth - r.left + 14) + 'px';
  const ar = host.querySelector('.lpar');
  if (ar) ar.style.top = Math.max(14, Math.min(h - 28, r.top + r.height / 2 - top - 8)) + 'px';
}
addEventListener('resize', () => placeLook());
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-look]');
  if (!b || b.tagName === 'SELECT' || b.type === 'checkbox' || b.type === 'color') return;
  const k = b.dataset.look, id = b.dataset.id;
  if (k === 'x') lookPanel();
  else if (k === 'skin') setLook({ skin: id });
  else if (k === 'pbg' || k === 'tshape' || k === 'tpal') setLook({ [k]: id });
  else if (k === 'bgfx') setLook({ bgfx: id });
  else if (k === 'z') setLook({ z: Math.max(85, Math.min(140, lookNow().z + Number(id))) });
  else if (k === 'slide') setLook({ slideW: slideClamp(slideShown() + Number(id)) });
  else if (k === 'slideset') setLook({ slideW: Number(id) });
  else if (k === 'lg') setLook({ lg: Math.max(80, Math.min(220, (lookNow().lg || 130) + Number(id))) });
  else if (k === 'logopos') setLook({ logoPos: id });
  else if (k === 'dockpos') setLook({ dockPos: id });
  else if (k === 'docksize') setLook({ dockSize: id });
  else if (k === 'dockmode') setLook({ dockMode: id });
  else if (k === 'ishape') setLook({ ishape: id });
  else if (k === 'cardshape') setLook({ cardshape: id });
  else if (k === 'cardstyle') setLook({ cardstyle: id, cs: 1 });
  else if (k === 'bgreset') setLook({ bg: '' });
  else if (k === 'inkreset') setLook({ ink: '' });
  else if (k === 'linereset') setLook({ line: '' });
  else if (k === 'reset') { try { localStorage.removeItem(KEY); } catch { /* لا شيء */ } applyLook(); lookPanel(true); }
});
// أثناء السحب: معاينة فورية دون إعادة رسم اللوحة، والحفظ عند الإفلات
document.addEventListener('input', (e) => {
  if (e.target.dataset?.look !== 'slider') return;
  applySlide(+e.target.value);
  const o = document.getElementById('ixszv'); if (o) o.textContent = toAr(e.target.value) + '٪';
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.look === 'slider') { setLook({ slideW: slideClamp(t.value) }); document.querySelector('#lookp [data-look=slider]')?.focus(); }
  if (t.dataset.look === 'font') setLook({ font: t.value });
  if (t.dataset.look === 'aura') setLook({ aura: t.checked });
  if (t.dataset.look === 'bgc') setLook({ bg: t.value });
  if (t.dataset.look === 'inkc') setLook({ ink: t.value });
  if (t.dataset.look === 'linec') setLook({ line: t.value });
});

// ---------------------------------------------------------------- طيف الماوس: هالة ذهبية + شرارات
{
  const au = document.createElement('div'); au.id = 'aura'; au.setAttribute('aria-hidden', 'true');
  const cv = document.createElement('canvas'); cv.id = 'spark'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(au, cv);
  const P = []; let mx = -999, my = -999, raf = 0, lx = 0, ly = 0;
  const fit = () => { cv.width = innerWidth; cv.height = innerHeight; };
  addEventListener('resize', fit); fit();
  const tick = () => {
    const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.x += p.vx; p.y += p.vy; p.l -= 0.022;
      if (p.l <= 0) { P.splice(i, 1); continue; }
      x.globalAlpha = p.l * 0.9; x.fillStyle = p.h ? auraColor : '#ffffff';
      x.beginPath(); x.arc(p.x, p.y, p.r * p.l + 0.4, 0, 7); x.fill();
    }
    raf = P.length ? requestAnimationFrame(tick) : 0;
  };
  document.addEventListener('pointermove', (e) => {
    if (!document.documentElement.classList.contains('aura') || e.pointerType === 'touch') return;
    if (e.target.closest && e.target.closest('.board,.pslide')) return; // لا شرارات فوق السبورة والعرض
    mx = e.clientX; my = e.clientY;
    au.style.setProperty('--mx', mx + 'px'); au.style.setProperty('--my', my + 'px');
    if (Math.hypot(mx - lx, my - ly) > 14 && P.length < 46) {
      lx = mx; ly = my;
      P.push({ x: mx, y: my, vx: (Math.random() - 0.5) * 0.6, vy: -0.3 - Math.random() * 0.6, l: 1, r: 1.2 + Math.random() * 2.2, h: Math.random() < 0.7 });
    }
    const c = e.target.closest && e.target.closest('.card,.sec,.item');
    if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--cx', (e.clientX - r.left) + 'px'); c.style.setProperty('--cy', (e.clientY - r.top) + 'px'); }
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
}
applyLook();
