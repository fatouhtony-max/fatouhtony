// ================================================================
// حقيبة الإنجازات الموحّدة — نظامُ نجومٍ وأوسمةٍ واحدٌ لكلِّ المنصة
// تخزينٌ محليٌّ مشترك؛ أيُّ وحدةٍ تمنحُ نجومًا عبر award()، والصفحةُ تجمعُها.
// لا قاعدةَ بيانات ولا ترحيل (التزامًا بقواعد المشروع).
// ================================================================
import { esc, toAr } from './ui.js';

const AK = 'imtiaz_ach_v1';
const app = document.getElementById('app');

// أسماءٌ ودّية لمصادرِ النجوم (تُوسَّعُ كلّما رُبِطَت وحدةٌ جديدة)
const SOURCES = {
  cinemax: { name: 'المكتبة السينمائية', icon: '🎬' },
  huruf: { name: 'الحروف الهجائية', icon: '🔤' },
  mad: { name: 'المدود', icon: '🅰️' },
  tanween: { name: 'التنوين', icon: '✦' },
  laam: { name: 'اللام الشمسية والقمرية', icon: '🌙' },
  quran: { name: 'تحفيظ القرآن', icon: '📖' },
  flesson: { name: 'الدروس التفاعلية', icon: '🎓' },
  tools: { name: 'الأدوات التفاعلية', icon: '🧰' },
};

// مراتبُ التقدّم بحسبِ مجموعِ النجوم
const TIERS = [
  { min: 0, name: 'مُستكشِف', icon: '🌱' },
  { min: 10, name: 'نجمٌ صاعد', icon: '🌟' },
  { min: 30, name: 'بطلٌ مُجِدّ', icon: '⭐' },
  { min: 60, name: 'أسطورةُ العربية', icon: '🏆' },
];

function load() { try { return JSON.parse(localStorage.getItem(AK) || '{}'); } catch { return {}; } }
function save(d) { try { localStorage.setItem(AK, JSON.stringify(d)); } catch { /* تجاهل */ } }

// منحُ نجومٍ لإنجازٍ مُعرَّفٍ بمفتاحٍ فريد (idempotent: يأخذُ الأعلى، فلا تكرار)
export function award(source, key, stars, title) {
  const d = load(); d.log = d.log || {};
  const id = source + ':' + key;
  const prev = d.log[id];
  if (!prev || stars > prev.stars) { d.log[id] = { source, stars: +stars || 0, title: title || '', ts: Date.now() }; save(d); }
}

export function summary() {
  const d = load(); const entries = Object.values(d.log || {});
  const total = entries.reduce((a, e) => a + (e.stars || 0), 0);
  const bySource = {};
  entries.forEach((e) => { const b = bySource[e.source] || { stars: 0, count: 0 }; b.stars += e.stars || 0; b.count++; bySource[e.source] = b; });
  const recent = entries.slice().sort((a, b) => b.ts - a.ts).slice(0, 10);
  return { total, count: entries.length, bySource, recent };
}

export function tier(total) {
  let cur = TIERS[0], next = null;
  for (let i = 0; i < TIERS.length; i++) { if (total >= TIERS[i].min) cur = TIERS[i]; else { next = TIERS[i]; break; } }
  return { cur, next };
}

// ================================================================
// صفحة حقيبة الإنجازات
// ================================================================
export function achievementsPage() {
  document.documentElement.classList.add('dashmode', 'immersive');
  const s = summary(); const t = tier(s.total);
  const pctNext = t.next ? Math.min(100, Math.round(((s.total - t.cur.min) / (t.next.min - t.cur.min)) * 100)) : 100;

  const sources = Object.keys(SOURCES).map((k) => {
    const b = s.bySource[k]; if (!b) return '';
    const m = SOURCES[k];
    return `<div class="ach-src"><span class="ic">${m.icon}</span><div><b>${esc(m.name)}</b><small>${toAr(b.count)} إنجاز</small></div><span class="ach-st">⭐ ${toAr(b.stars)}</span></div>`;
  }).filter(Boolean).join('') || '<p class="ach-empty">لا توجد نجومٌ بعد — ابدأ أيَّ درسٍ لتجمعَ نجومَك! ✨</p>';

  const recent = s.recent.map((e) => {
    const m = SOURCES[e.source] || { icon: '✨', name: e.source };
    return `<li><span>${m.icon} ${esc(e.title || m.name)}</span><b>+${toAr(e.stars)} ⭐</b></li>`;
  }).join('') || '<li class="ach-empty">— لا شيء بعد —</li>';

  app.innerHTML = `<div class="ach-screen">
    <div class="ach-top">
      <a class="ach-back" href="/#learn" data-link>⟵ الرئيسية</a>
      <div class="ach-crumb">🏅 حقيبة إنجازاتي</div>
      <a class="ach-cine" href="/#cinemax" data-link>🎬 المكتبة</a>
    </div>
    <div class="ach-hero">
      <div class="ach-medal">${t.cur.icon}</div>
      <div class="ach-total">${toAr(s.total)} <span>نجمة</span></div>
      <div class="ach-tier">مرتبتُك: <b>${esc(t.cur.name)}</b></div>
      ${t.next ? `<div class="ach-nextbar"><span style="width:${pctNext}%"></span></div>
        <small class="ach-nexttxt">تبقّى ${toAr(Math.max(0, t.next.min - s.total))} نجمة للوصول إلى «${esc(t.next.name)}» ${t.next.icon}</small>`
      : `<small class="ach-nexttxt">بلغتَ أعلى مرتبة، أحسنت! 🎉</small>`}
    </div>
    <div class="ach-grid">
      <section class="ach-panel"><h3>📚 نجومي حسب النشاط</h3>${sources}</section>
      <section class="ach-panel"><h3>🕑 أحدث الإنجازات</h3><ul class="ach-recent">${recent}</ul></section>
    </div>
    <div class="ach-tiers">
      ${TIERS.map((tt) => `<div class="ach-tchip${s.total >= tt.min ? ' got' : ''}">${tt.icon} ${esc(tt.name)}<small>${toAr(tt.min)}+ ⭐</small></div>`).join('')}
    </div>
  </div>`;
}
