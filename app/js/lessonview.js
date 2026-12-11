// عرض الدرس بالهوية الجديدة (داخل الصفحة، بلا تبويبات قديمة):
//   • بطل الدرس: العنوان + القسم + زر الشرح على الشاشة (كروت).
//   • أقسام الدرس (مجموعات الأمثلة) قابلة للاختيار — يسار الشاشة كما في التصميم.
//   • بؤرة تفصيلية: الكلمة/الحرف كبيراً مع موجة صوتية ونطق وتفكيك وتنقل.
//   • كروت سينمائية لكل كلمات المجموعة مع التلوين والنطق.
//   • المعلم يقدر يزوّد شرائح يدوياً بنفس شكل الكروت (تُحفظ على جهازه).
//   • المادة العلمية الأصلية محفوظة أسفل العرض.
import { esc, toAr } from './ui.js';
import { colorChars, dominant, decomp, translit, speakAr, parseLesson, isLettersLesson } from './tashkeel.js';
import { openCinema } from './cinema.js';

const BOOK = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.5 5 8 4.5 5 4.5v12c3 0 5.5.5 7 2 1.5-1.5 4-2 7-2v-12c-3 0-5.5.5-7 2z"/><path d="M12 6.5v11"/></svg>';
const SPK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>';
const wave = (cls = 'lwave') => `<div class="${cls}" aria-hidden="true">${'<i></i>'.repeat(11)}</div>`;
const ring = (i, n, c) => { const p = n ? (i + 1) / n : 0; return `<svg class="lxring" viewBox="0 0 48 48" width="52" height="52"><circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="5"/><circle cx="24" cy="24" r="20" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="125.6" stroke-dashoffset="${(125.6 * (1 - p)).toFixed(1)}" transform="rotate(-90 24 24)"/></svg>`; };

let LV = null;
const keyOf = (id) => 'imt_lx_' + id;
const keyH = (id) => 'imt_lxh_' + id;
function loadExtras(id) { try { return JSON.parse(localStorage.getItem(keyOf(id)) || '{}'); } catch { return {}; } }
function saveExtras() { try { localStorage.setItem(keyOf(LV.lessonId), JSON.stringify(LV.extras)); } catch { /* لا شيء */ } }
function loadHidden(id) { try { return JSON.parse(localStorage.getItem(keyH(id)) || '{}'); } catch { return {}; } }
function saveHidden() { try { localStorage.setItem(keyH(LV.lessonId), JSON.stringify(LV.hidden)); } catch { /* لا شيء */ } }
// الكلمات الأصلية الظاهرة (بعد استبعاد ما ألغاه المعلم) + إضافات المعلم
function visOrig(gi) { const h = LV.hidden[gi] || []; return LV.groups[gi].words.filter((w) => !h.includes(w)); }
function gWords(gi) { return visOrig(gi).concat(LV.extras[gi] || []); }
const baseLen = (gi) => visOrig(gi).length;

export function renderLessonExperience(host, { l, s, base, teach }) {
  const letters = isLettersLesson(l.title, s.title);
  const parsed = parseLesson(l.body, { letters });
  LV = { gi: 0, wi: 0, groups: parsed.groups, intro: parsed.intro, color: s.color, title: l.title, section: s.title, host, teach, lessonId: l.id, extras: loadExtras(l.id), hidden: loadHidden(l.id), editing: null };
  host.innerHTML = shell({ l, s, base });
  paint();
  bind(host);
}
// مجموعات العرض السينمائي (أمثلة الدرس + إضافات المعلم)
function cinemaGroups() { return LV.groups.map((g, i) => ({ label: g.label, kind: g.kind, words: gWords(i) })); }

function shell({ l, s, base }) {
  const sub = (LV.intro[0] || '').slice(0, 150);
  return `<div class="lx" style="--c:${esc(s.color)}">
    <div class="lx-hero">
      <div class="lx-top"><a class="lxback" href="${base || '/'}${base ? '/lessons' : ''}" data-link>→ العودة إلى الدروس</a><span class="lxchip">${esc(s.title)}</span></div>
      <h1 class="lx-title">${esc(l.title)}</h1>
      ${sub ? `<p class="lx-sub">${esc(sub)}${(LV.intro[0] || '').length > 150 ? '…' : ''}</p>` : ''}
      <div class="lx-actions">
        ${LV.groups.length ? '<button class="lxbtn gold" data-lx="present">🎬 وضع سينمائي</button>' : ''}
        <a class="lxbtn" href="/board" data-link data-lx="board">🖊️ الشرح على السبورة</a>
      </div>
    </div>
    <div id="lxstage"></div>
  </div>`;
}

function focusCard() {
  const g = LV.groups[LV.gi]; if (!g) return '';
  const words = gWords(LV.gi), t = words[LV.wi] || '', isL = g.kind === 'letter';
  const tr = isL ? translit(t) : '', dc = ''; // النطق اللاتيني للحروف فقط، وبدون سطر التفكيك
  return `<div class="lx-focus dom-${dominant(t)} ${isL ? 'lett' : ''}">
    <button class="lx-big" data-lx="sayfocus" title="استمع">${colorChars(t)}</button>
    ${wave()}
    ${tr ? `<div class="lx-tr">[ ${esc(tr)} ]</div>` : ''}
    ${dc ? `<div class="lx-dec">${dc}</div>` : ''}
    <div class="lx-nav"><button class="lxnav" data-lx="prev" ${LV.wi === 0 ? 'disabled' : ''} aria-label="السابق">›</button>
      <span class="lxcount">${toAr(LV.wi + 1)} / ${toAr(words.length)}</span>
      <button class="lxnav" data-lx="next" ${LV.wi >= words.length - 1 ? 'disabled' : ''} aria-label="التالي">‹</button></div>
  </div>`;
}
function cell(t, k) {
  const g = LV.groups[LV.gi], isL = g.kind === 'letter', extra = k >= baseLen(LV.gi);
  if (LV.editing === k) return `<div class="lxcell add editing dom-dam"><input class="lxadd" data-lx="addinput" value="${esc(t)}" placeholder="اكتب الكلمة…" aria-label="شريحة جديدة"></div>`;
  const tr = isL ? translit(t) : '', dc = ''; // النطق اللاتيني للحروف فقط، وبدون سطر التفكيك
  return `<button class="lxcell dom-${dominant(t)} ${isL ? 'lett' : ''} ${k === LV.wi ? 'on' : ''}" data-lx="pick" data-i="${k}">
    <span class="lxc-head"><span class="lxc-au" data-lx="say" data-i="${k}" title="استمع">${SPK}</span>${LV.teach ? `<span class="lxc-del" data-lx="del" data-i="${k}" title="إلغاء البطاقة">✕</span>` : ''}<span class="lxc-n">${toAr(k + 1)}</span></span>
    <span class="lxc-word">${colorChars(t)}</span>
    ${tr ? `<span class="lxc-tr">[ ${esc(tr)} ]</span>` : ''}
    ${dc ? `<span class="lxc-dec">${dc}</span>` : ''}
    <span class="lxc-ico" aria-hidden="true">${BOOK}</span>
  </button>`;
}
function groupsAside() {
  const c = LV.color;
  return `<aside class="lx-groups">
    <h3 class="lx-gh">أقسام الدرس</h3>
    <div class="lx-glist">${LV.groups.map((g, i) => { const n = gWords(i).length; return `<button class="lx-gi ${i === LV.gi ? 'on' : ''}" data-lx="group" data-i="${i}">
      <span class="lx-gbadge">${g.kind === 'letter' ? 'أ' : toAr(i + 1)}</span>
      <span class="lx-gtx"><b>${esc(g.label)}</b><small>${toAr(n)} ${g.kind === 'letter' ? 'حرفاً' : 'كلمة'}</small></span></button>`; }).join('')}</div>
    <div class="lx-prog"><div class="lx-ringwrap">${ring(LV.gi, LV.groups.length, c)}<span>${toAr(LV.gi + 1)}/${toAr(LV.groups.length)}</span></div><span class="lx-pl">القسم الحالي</span></div>
  </aside>`;
}
function material() {
  if (!LV.intro.length) return '';
  return `<section class="lx-material">
    <button class="lx-mh" data-lx="mtog" aria-expanded="true">📚 المادة العلمية<span class="lx-mcar">▾</span></button>
    <div class="lx-mbody"><ol class="lx-mlist">${LV.intro.map((p) => `<li>${colorChars(p)}</li>`).join('')}</ol></div>
  </section>`;
}
function paint() {
  const st = document.getElementById('lxstage'); if (!st) return;
  if (!LV.groups.length) { st.innerHTML = material() || '<p class="dmutp">لا يوجد محتوى أمثلة في هذا الدرس.</p>'; return; }
  const g = LV.groups[LV.gi], words = gWords(LV.gi);
  const head = `<div class="lx-cardshead"><h3>${esc(g.label)}</h3>${LV.teach ? '<button class="lx-addslide" data-lx="addslide">＋ أضف شريحة</button>' : ''}</div>`;
  st.innerHTML = `<div class="lx-stage">${groupsAside()}<div class="lx-main">${focusCard()}${head}<div class="lx-cards">${words.map((t, k) => cell(t, k)).join('')}</div></div></div>${material()}`;
  st.querySelector('.lxcell.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (LV.editing != null) { const inp = st.querySelector('.lxadd'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
}

function waveOn(on) { document.querySelector('#lxstage .lx-focus .lwave')?.classList.toggle('on', on); }
function sayFocus() {
  const g = LV.groups[LV.gi]; if (!g) return;
  speakAr(gWords(LV.gi)[LV.wi], { rate: g.kind === 'letter' ? 0.7 : 0.85, onstart: () => waveOn(true), onend: () => waveOn(false) });
}
function go(k) {
  const words = gWords(LV.gi); if (!words.length) return;
  LV.wi = Math.max(0, Math.min(words.length - 1, k)); paint(); sayFocus();
}
function sayAll() {
  const g = LV.groups[LV.gi]; if (!g || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  let last = null;
  gWords(LV.gi).forEach((w) => { if (!w) return; const u = new SpeechSynthesisUtterance(w); u.lang = 'ar-SA'; u.rate = g.kind === 'letter' ? 0.7 : 0.85; const v = speechSynthesis.getVoices().find((x) => x.lang?.startsWith('ar')); if (v) u.voice = v; last = u; speechSynthesis.speak(u); });
  if (last) { waveOn(true); last.onend = last.onerror = () => waveOn(false); }
}
// كل كلمات الدرس (أمثلة + إضافات المعلم) للعرض الكامل بالكروت
function presentWords() { return LV.groups.flatMap((g, i) => gWords(i)).filter(Boolean); }
// إضافة شريحة يدوية
function addSlide() {
  const gi = LV.gi; (LV.extras[gi] || (LV.extras[gi] = [])).push('');
  LV.editing = gWords(gi).length - 1; LV.wi = LV.editing; paint();
}
function commitEdit(save) {
  const gi = LV.gi, arr = LV.extras[gi] || [], ei = LV.editing - baseLen(gi);
  if (ei >= 0) { if (!save || !String(arr[ei] || '').trim()) arr.splice(ei, 1); }
  if (!arr.length) delete LV.extras[gi];
  LV.editing = null; LV.wi = Math.max(0, gWords(gi).length - 1); saveExtras(); paint();
}

function bind(host) {
  host.onclick = (e) => {
    const b = e.target.closest('[data-lx]'); if (!b) return;
    const a = b.dataset.lx, i = b.dataset.i;
    if (a === 'board') { try { sessionStorage.setItem('imt_pull', LV.lessonId); } catch { /* لا شيء */ } return; } // الرابط ينقل للسبورة ثم تُستقطب تلقائياً
    if (a === 'present') { speechSynthesis?.cancel?.(); openCinema({ title: LV.title, section: LV.section, color: LV.color, groups: cinemaGroups() }); }
    else if (a === 'group') { if (LV.editing != null) commitEdit(true); LV.gi = Number(i); LV.wi = 0; paint(); }
    else if (a === 'pick') { e.stopPropagation(); go(Number(i)); }
    else if (a === 'say') { e.stopPropagation(); LV.wi = Number(i); paint(); sayFocus(); }
    else if (a === 'sayfocus') sayFocus();
    else if (a === 'prev') go(LV.wi - 1);
    else if (a === 'next') go(LV.wi + 1);
    else if (a === 'addslide') addSlide();
    else if (a === 'del') { e.stopPropagation(); const gi = LV.gi, vis = visOrig(gi), k = Number(i);
      if (k >= vis.length) { const ei = k - vis.length; (LV.extras[gi] || []).splice(ei, 1); if (!(LV.extras[gi] || []).length) delete LV.extras[gi]; saveExtras(); } // إلغاء بطاقة أضافها المعلم
      else { const w = vis[k]; (LV.hidden[gi] || (LV.hidden[gi] = [])).push(w); saveHidden(); } // إخفاء بطاقة أصلية
      LV.wi = 0; paint(); }
    else if (a === 'mtog') { const body = b.parentElement.querySelector('.lx-mbody'); const open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', String(!open)); body.style.display = open ? 'none' : ''; b.querySelector('.lx-mcar').style.transform = open ? 'rotate(-90deg)' : ''; }
  };
  host.addEventListener('input', (e) => {
    if (e.target.dataset.lx === 'addinput') { const gi = LV.gi, ei = LV.editing - baseLen(gi); if (ei >= 0) LV.extras[gi][ei] = e.target.value; }
  });
  host.addEventListener('keydown', (e) => {
    if (e.target.dataset.lx !== 'addinput') return;
    if (e.key === 'Enter') { e.preventDefault(); commitEdit(true); }
    else if (e.key === 'Escape') { e.preventDefault(); commitEdit(false); }
  });
}
