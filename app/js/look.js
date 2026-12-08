// المظهر كما في المنصة الأصلية: ١٠ ثيمات، ١٣ خطاً، حجم الخط والشعار، وطيف الماوس التفاعلي.
// الاختيار يُحفظ على جهاز الزائر فقط (localStorage).
import { $, toAr } from './ui.js';

export const SKINS = [
  ['royal', 'الملكي', '#f5f1e6', '#0B1F5C', '#C9971C'], ['emerald', 'الزمردي', '#eef6f1', '#0b4d36', '#C9971C'],
  ['turq', 'الفيروزي', '#ecf7f8', '#0e5a6b', '#d4a017'], ['pome', 'الرمّاني', '#fbf0f2', '#7a1f3d', '#C9971C'],
  ['sky', 'السماوي', '#eef6ff', '#1e5fa8', '#f59e0b'], ['sand', 'الرملي', '#f7efe1', '#5b3a1e', '#C9971C'],
  ['lav', 'الخزامى', '#f4f1fb', '#3b2d73', '#C9971C'], ['sun', 'الشروق', '#fff6ee', '#9a3412', '#d97706'],
  ['night', 'الليلي', '#0b1020', '#111827', '#C9971C'], ['coal', 'الفحمي الذهبي', '#121212', '#1f1c16', '#d4a72c'],
];
// ثيمات داكنة فاخرة (زجاجية) — الهوية الجديدة
export const SKINS3 = [
  ['midnight', 'الليل الفيروزي', '#0b1222', '#0f2747', '#38bdf8'],
  ['amberdark', 'الكهرمان الذهبي', '#140f08', '#2a2112', '#f59e0b'],
  ['emab', 'الزمرد الليلي', '#07140f', '#0e2a22', '#10b981'],
  ['cviolet', 'السديم البنفسجي', '#0d0a18', '#201634', '#a855f7'],
];
// ثيمات راقية جديدة بألوان مستقلة عن الذهبي والأزرق
export const SKINS2 = [
  ['marble', 'الرخام', '#f6f5f2', '#2b2f36', '#b76e79'],
  ['olive', 'الزيتون', '#f6f4ea', '#3f4a2a', '#c0673f'],
  ['nordic', 'الشمال', '#eef2f5', '#2e3a46', '#5fa8a0'],
  ['sakura', 'الكرز', '#fbf3f4', '#5a2a3a', '#e08ea0'],
  ['mint', 'النعناع', '#f0f8f5', '#1f4e47', '#2fb48f'],
  ['coffee', 'القهوة', '#f5efe8', '#4b3426', '#c08552'],
  ['graphite', 'الجرافيت', '#f3f4f6', '#1f2937', '#6366f1'],
  ['clay', 'الطين', '#fbf1ea', '#6b3e2e', '#e07a5f'],
  ['silver', 'الفضي', '#f8fafc', '#334155', '#0ea5e9'],
  ['orchid', 'الأوركيد', '#faf5ff', '#581c87', '#db2777'],
  ['coral', 'المرجان', '#fff7f2', '#264653', '#e76f51'],
  ['dusk', 'الغسق', '#17141f', '#2b2440', '#c792ea'],
  ['deepsea', 'أعماق البحر', '#0d1b1e', '#123236', '#4fd1c5'],
  ['forest', 'الغابة', '#0f1a14', '#1b2e23', '#9ccc65'],
];
// الخلفيات المتحركة (خفيفة: تحريك transform و opacity فقط، وتتوقف لمن يفضّل تقليل الحركة)
const BGFX = [['none', 'بدون'], ['aurora', 'شفق'], ['waves', 'أمواج'], ['stars', 'نجوم'], ['pattern', 'زخرفة'], ['letters', 'حروف عربية'], ['bubbles', 'فقاعات']];
const FONTS = [['Cairo', 'القاهرة'], ['Tajawal', 'تجوال'], ['Almarai', 'المراعي'], ['IBM Plex Sans Arabic', 'بلكس'], ['El Messiri', 'المسيري'],
  ['Changa', 'شانجا'], ['Noto Naskh Arabic', 'النسخ'], ['Amiri', 'أميري'], ['Scheherazade New', 'نسخ تقليدي'], ['Aref Ruqaa', 'الرقعة'],
  ['Marhey', 'مرهي'], ['Lemonada', 'ليموناضة'], ['Baloo Bhaijaan 2', 'بالو']];
const LOOK0 = { skin: 'midnight', font: 'Cairo', z: 100, aura: true, lg: 130, bgfx: 'none' };
const KEY = 'imt_look';
export let auraColor = '#38bdf8'; // لون طيف الماوس يتبع الثيم النشط

export function lookNow() {
  let L = {};
  try { L = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* المتصفح يمنع التخزين */ }
  return { ...LOOK0, ...L };
}
export function applyLook() {
  const L = lookNow(), r = document.documentElement;
  r.dataset.skin = L.skin;
  auraColor = (getComputedStyle(r).getPropertyValue('--gold2') || '').trim() || '#38bdf8';
  r.style.setProperty('--font', `'${L.font}', Cairo, Tahoma, sans-serif`);
  r.style.setProperty('--z', String(L.z / 100));
  r.style.setProperty('--lg', String((L.lg || 130) / 100));
  const coarse = matchMedia('(pointer:coarse)').matches, rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  r.classList.toggle('aura', !!L.aura && !coarse && !rm);
  setBgfx(L.bgfx || 'none');
}
// طبقة الخلفية المتحركة خلف المحتوى
function setBgfx(kind) {
  let el = document.getElementById('abg');
  if (kind === 'none') { el?.remove(); return; }
  if (el && el.dataset.k === kind) return;
  if (!el) { el = document.createElement('div'); el.id = 'abg'; el.setAttribute('aria-hidden', 'true'); document.body.prepend(el); }
  el.dataset.k = kind; el.className = 'abg abg-' + kind;
  const rnd = (a, b) => a + Math.random() * (b - a);
  if (kind === 'aurora') el.innerHTML = '<i></i><i></i><i></i>';
  else if (kind === 'waves') el.innerHTML = [0, 1, 2].map((i) => `<svg class="wv wv${i}" viewBox="0 0 1440 160" preserveAspectRatio="none"><path d="M0 80 C 240 20 480 140 720 80 C 960 20 1200 140 1440 80 L 1440 160 L 0 160 Z"/></svg>`).join('');
  else if (kind === 'stars') el.innerHTML = Array.from({ length: 60 }, () => `<i style="left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;--s:${rnd(1.5, 4).toFixed(1)}px;animation-delay:${rnd(-6, 0).toFixed(1)}s;animation-duration:${rnd(3, 7).toFixed(1)}s"></i>`).join('');
  else if (kind === 'pattern') el.innerHTML = '';
  else if (kind === 'letters') { const L = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي'; el.innerHTML = Array.from({ length: 22 }, () => `<i style="left:${rnd(0, 96)}%;font-size:${rnd(28, 72).toFixed(0)}px;animation-duration:${rnd(18, 34).toFixed(0)}s;animation-delay:${rnd(-34, 0).toFixed(0)}s">${L[Math.floor(Math.random() * L.length)]}</i>`).join(''); }
  else if (kind === 'bubbles') el.innerHTML = Array.from({ length: 18 }, () => { const d = rnd(14, 70); return `<i style="left:${rnd(0, 96)}%;width:${d}px;height:${d}px;animation-duration:${rnd(14, 28).toFixed(0)}s;animation-delay:${rnd(-28, 0).toFixed(0)}s"></i>`; }).join('');
}
function setLook(p) {
  const L = { ...lookNow(), ...p };
  try { localStorage.setItem(KEY, JSON.stringify(L)); } catch { /* لا شيء */ }
  applyLook(); lookPanel(true);
}
const sw = (L) => ([k, n, bg, nv, gd]) => `<button class="sw2 ${L.skin === k ? 'on' : ''}" data-look="skin" data-id="${k}" data-tip="${n}" aria-label="${n}" style="background:linear-gradient(135deg,${bg} 0 46%,${nv} 46% 78%,${gd} 78%)"></button>`;
export function lookPanel(keep) {
  const el = $('#lookp');
  if (!keep && el) { el.remove(); return; }
  const L = lookNow();
  const host = el || document.createElement('div');
  host.id = 'lookp'; host.className = 'lookp'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'الخط والمظهر');
  host.innerHTML = `<div class="row" style="gap:8px"><b style="font-size:16px">الخط والمظهر</b><button class="btn sm ghost sp" data-look="x" style="min-height:32px;padding:0 12px">إخفاء ×</button></div>
  <div class="lk">ثيمات داكنة فاخرة</div><div class="sws">${SKINS3.map(sw(L)).join('')}</div>
  <div class="lk">ثيمات راقية</div><div class="sws">${SKINS2.map(sw(L)).join('')}</div>
  <div class="lk">الثيمات الكلاسيكية</div><div class="sws">${SKINS.map(sw(L)).join('')}</div>
  <div class="lk">خلفية متحركة</div><div class="fws">${BGFX.map(([k, n]) => `<button class="fw ${(L.bgfx || 'none') === k ? 'on' : ''}" data-look="bgfx" data-id="${k}">${n}</button>`).join('')}</div>
  <div class="lk">خط المنصة</div><select data-look="font" aria-label="خط المنصة" style="min-height:40px;font-family:'${L.font}'">${FONTS.map(([f, n]) => `<option value="${f}" ${L.font === f ? 'selected' : ''} style="font-family:'${f}'">${n}</option>`).join('')}</select>
  <div class="lrow"><span class="lk" style="margin:0">حجم الخط</span><button class="nc2 sm2" data-look="z" data-id="-5" aria-label="تصغير الخط">−</button><b>${toAr(L.z)}٪</b><button class="nc2 sm2" data-look="z" data-id="5" aria-label="تكبير الخط">+</button></div>
  <div class="lrow"><span class="lk" style="margin:0">حجم الشعار</span><button class="nc2 sm2" data-look="lg" data-id="-10" aria-label="تصغير الشعار">−</button><b>${toAr(L.lg || 130)}٪</b><button class="nc2 sm2" data-look="lg" data-id="10" aria-label="تكبير الشعار">+</button></div>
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
  if (!b || b.tagName === 'SELECT' || b.type === 'checkbox') return;
  const k = b.dataset.look, id = b.dataset.id;
  if (k === 'x') lookPanel();
  else if (k === 'skin') setLook({ skin: id });
  else if (k === 'bgfx') setLook({ bgfx: id });
  else if (k === 'z') setLook({ z: Math.max(85, Math.min(140, lookNow().z + Number(id))) });
  else if (k === 'lg') setLook({ lg: Math.max(80, Math.min(220, (lookNow().lg || 130) + Number(id))) });
  else if (k === 'reset') { try { localStorage.removeItem(KEY); } catch { /* لا شيء */ } applyLook(); lookPanel(true); }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.look === 'font') setLook({ font: t.value });
  if (t.dataset.look === 'aura') setLook({ aura: t.checked });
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
