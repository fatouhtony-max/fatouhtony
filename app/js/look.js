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
const FONTS = [['Cairo', 'القاهرة'], ['Tajawal', 'تجوال'], ['Almarai', 'المراعي'], ['IBM Plex Sans Arabic', 'بلكس'], ['El Messiri', 'المسيري'],
  ['Changa', 'شانجا'], ['Noto Naskh Arabic', 'النسخ'], ['Amiri', 'أميري'], ['Scheherazade New', 'نسخ تقليدي'], ['Aref Ruqaa', 'الرقعة'],
  ['Marhey', 'مرهي'], ['Lemonada', 'ليموناضة'], ['Baloo Bhaijaan 2', 'بالو']];
const LOOK0 = { skin: 'royal', font: 'Cairo', z: 100, aura: true, lg: 130 };
const KEY = 'imt_look';

export function lookNow() {
  let L = {};
  try { L = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* المتصفح يمنع التخزين */ }
  return { ...LOOK0, ...L };
}
export function applyLook() {
  const L = lookNow(), r = document.documentElement;
  r.dataset.skin = L.skin;
  r.style.setProperty('--font', `'${L.font}', Cairo, Tahoma, sans-serif`);
  r.style.setProperty('--z', String(L.z / 100));
  r.style.setProperty('--lg', String((L.lg || 130) / 100));
  const coarse = matchMedia('(pointer:coarse)').matches, rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  r.classList.toggle('aura', !!L.aura && !coarse && !rm);
}
function setLook(p) {
  const L = { ...lookNow(), ...p };
  try { localStorage.setItem(KEY, JSON.stringify(L)); } catch { /* لا شيء */ }
  applyLook(); lookPanel(true);
}
export function lookPanel(keep) {
  const el = $('#lookp');
  if (!keep && el) { el.remove(); return; }
  const L = lookNow();
  const host = el || document.createElement('div');
  host.id = 'lookp'; host.className = 'lookp'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'الخط والمظهر');
  host.innerHTML = `<div class="row" style="gap:8px"><b style="font-size:16px">الخط والمظهر</b><button class="btn sm ghost sp" data-look="x" style="min-height:32px;padding:0 12px">إخفاء ×</button></div>
  <div class="lk">الثيم: لون الصفحة والخط</div><div class="sws">${SKINS.map(([k, n, bg, nv, gd]) => `<button class="sw2 ${L.skin === k ? 'on' : ''}" data-look="skin" data-id="${k}" data-tip="${n}" aria-label="${n}" style="background:linear-gradient(135deg,${bg} 0 46%,${nv} 46% 78%,${gd} 78%)"></button>`).join('')}</div>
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
      x.globalAlpha = p.l * 0.9; x.fillStyle = p.h ? '#F6D365' : '#ffffff';
      x.beginPath(); x.arc(p.x, p.y, p.r * p.l + 0.4, 0, 7); x.fill();
    }
    raf = P.length ? requestAnimationFrame(tick) : 0;
  };
  document.addEventListener('pointermove', (e) => {
    if (!document.documentElement.classList.contains('aura') || e.pointerType === 'touch') return;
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
