// لوحة الحصة والمكافآت: طلاب الحصة، اختيار طالب عشوائي، نقاط ونجوم،
// واستيكرات وكلمات تشجيع مع تأثير احتفالي. تُحفظ نقاط الحصة محلياً، ويمكن حفظها في لوحة الشرف.
import { $, esc, toast } from './ui.js';

const STICKERS = [['🌟', 'نجم الحصة'], ['🏆', 'بطل'], ['🎖️', 'متميز'], ['👏', 'أحسنت'], ['🚀', 'إجابة خارقة'], ['💡', 'مفكر مبدع'], ['🥇', 'الأول'], ['❤️', 'مجتهد'], ['🔥', 'نشيط'], ['🎯', 'دقيق']];
const WORDS = ['أحسنت! 👏', 'ممتاز! 🌟', 'إجابة رائعة', 'مبدع ما شاء الله', 'بطل الحصة!', 'عمل رائع', 'استمر يا نجم', 'متميز دائماً'];
let S = null;

const key = () => 'imt_sess_' + (S.tenantKey || 'x');
function load() { try { return JSON.parse(localStorage.getItem(key()) || '{}'); } catch { return {}; } }
function persist() { try { localStorage.setItem(key(), JSON.stringify({ roster: S.roster })); } catch { /* لا شيء */ } }

export function openSession({ tenantKey, students = [], canSave = false, onSave = null }) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem('imt_sess_' + tenantKey) || '{}'); } catch { return {}; } })();
  const prev = saved.roster || [];
  const byId = new Map(prev.map((r) => [r.id || r.name, r]));
  // دمج طلاب الفصل مع ما حُفظ من نقاط، مع الإبقاء على المُضافين يدوياً
  const roster = students.map((st) => { const p = byId.get(st.id) || {}; byId.delete(st.id); return { id: st.id, name: st.name, points: p.points || 0, stickers: p.stickers || [] }; });
  for (const r of byId.values()) if (!r.id) roster.push(r); // مُضافون بالاسم فقط
  S = { tenantKey, canSave, onSave, roster, picked: null };
  let el = document.getElementById('sess'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'sess'; el.className = 'sesswrap'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'لوحة الحصة والمكافآت');
  document.body.appendChild(el);
  render();
}
function close() { document.getElementById('sess')?.remove(); document.getElementById('celebrate')?.remove(); S = null; }

function sorted() { return [...S.roster].sort((a, b) => b.points - a.points); }
function render() {
  const el = document.getElementById('sess'); if (!el || !S) return;
  const list = sorted();
  const top = list[0] && list[0].points > 0 ? list[0] : null;
  el.innerHTML = `<div class="sesshead"><b>🎓 طلاب الحصة</b><button class="btn sm red" data-ss="close">✕</button></div>
  <div class="sessbtns"><button class="btn sm gold" data-ss="pick" ${S.roster.length < 2 ? 'disabled' : ''}>🎲 اختيار عشوائي</button><button class="btn sm" data-ss="add">＋ اسم</button>${S.canSave ? `<button class="btn sm" data-ss="save" title="حفظ نقاط الحصة في لوحة الشرف">💾 حفظ النقاط</button>` : ''}<button class="btn sm ghost" data-ss="reset">تصفير</button></div>
  ${top ? `<div class="sesstop">⭐ نجم الحصة الآن: <b>${esc(top.name)}</b> (${toAr(top.points)})</div>` : ''}
  <div class="sesslist">${list.length ? list.map((r) => rowHTML(r)).join('') : '<p class="mut center sm" style="padding:20px">أضف أسماء الطلاب أو افتح اللوحة من داخل الفصل لتحميلهم.</p>'}</div>`;
  $('#sess') && bind();
}
function rowHTML(r) {
  return `<div class="sessrow" data-id="${esc(r.id || r.name)}">
    <div class="sessnm"><b>${esc(r.name)}</b>${r.stickers.length ? `<span class="sesstk">${r.stickers.slice(-6).join('')}</span>` : ''}</div>
    <div class="sesspts"><button class="ptbtn" data-ss="pt" data-v="-1" aria-label="إنقاص">−</button><span class="ptn">${toAr(r.points)}</span><button class="ptbtn" data-ss="pt" data-v="1" aria-label="زيادة">＋</button></div>
    <button class="btn sm gold rwd" data-ss="reward" title="مكافأة واحتفال">🎁</button></div>`;
}
const toAr = (n) => String(n).replace(/-?\d/g, (d) => (d === '-' ? '−' : '٠١٢٣٤٥٦٧٨٩'[d]));
function findRow(idName) { return S.roster.find((r) => (r.id || r.name) === idName); }

function bind() {
  const el = $('#sess');
  el.onclick = (e) => {
    const b = e.target.closest('[data-ss]'); if (!b) return;
    const act = b.dataset.ss, row = b.closest('.sessrow'), r = row ? findRow(row.dataset.id) : null;
    if (act === 'close') close();
    else if (act === 'add') addName();
    else if (act === 'reset') { if (confirm('تصفير نقاط الحصة؟')) { S.roster.forEach((x) => { x.points = 0; x.stickers = []; }); persist(); render(); } }
    else if (act === 'pick') randomPick();
    else if (act === 'save') saveToHonor();
    else if (act === 'pt' && r) { r.points = Math.max(0, r.points + Number(b.dataset.v)); persist(); render(); }
    else if (act === 'reward' && r) rewardFor(r);
  };
}
function addName() {
  const n = prompt('اسم الطالب:'); if (!n || !n.trim()) return;
  S.roster.push({ name: n.trim(), points: 0, stickers: [] }); persist(); render();
}
function randomPick() {
  const names = S.roster.map((r) => r.name); if (names.length < 2) return;
  let ov = document.createElement('div'); ov.className = 'pickov'; ov.innerHTML = `<div class="pickbox"><p>دور الطالب…</p><div class="pickname" id="pkn">—</div></div>`;
  document.body.appendChild(ov);
  let t = 0, dur = 1600, iv = setInterval(() => { $('#pkn').textContent = names[Math.floor(Math.random() * names.length)]; t += 80; if (t >= dur) { clearInterval(iv); const win = names[Math.floor(Math.random() * names.length)]; $('#pkn').textContent = win; ov.querySelector('.pickbox').classList.add('done'); ov.querySelector('p').textContent = '🎉 اختير:'; confetti(); setTimeout(() => ov.remove(), 2600); } }, 80);
  ov.onclick = () => ov.remove();
}
function rewardFor(r) {
  let ov = document.createElement('div'); ov.className = 'rwdov';
  ov.innerHTML = `<div class="rwdbox"><h3>مكافأة ${esc(r.name)}</h3>
    <div class="stks">${STICKERS.map(([s, n]) => `<button class="stk" data-s="${s}" title="${n}">${s}</button>`).join('')}</div>
    <label class="sm">كلمة تشجيع</label>
    <div class="wrds">${WORDS.map((w) => `<button class="wrd" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>
    <input id="rwtxt" placeholder="أو اكتب كلمتك…" maxlength="60">
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn gold" id="rwgo" disabled>🎉 امنح المكافأة (+٣)</button><button class="btn ghost" id="rwx">إلغاء</button></div></div>`;
  document.body.appendChild(ov);
  let sticker = '', word = '';
  const upd = () => { $('#rwgo').disabled = !sticker; };
  ov.querySelectorAll('.stk').forEach((b) => (b.onclick = () => { sticker = b.dataset.s; ov.querySelectorAll('.stk').forEach((x) => x.classList.toggle('on', x === b)); upd(); }));
  ov.querySelectorAll('.wrd').forEach((b) => (b.onclick = () => { word = b.dataset.w; $('#rwtxt').value = word; }));
  $('#rwx').onclick = () => ov.remove();
  $('#rwgo').onclick = () => {
    word = $('#rwtxt').value.trim() || word || 'أحسنت!';
    r.stickers.push(sticker); r.points += 3; persist(); ov.remove(); render();
    celebrate(r.name, sticker, word);
  };
}
function celebrate(name, sticker, word) {
  let c = document.getElementById('celebrate'); if (c) c.remove();
  c = document.createElement('div'); c.id = 'celebrate'; c.className = 'celebrate';
  c.innerHTML = `<div class="celbox"><div class="celstk">${sticker}</div><div class="celname">${esc(name)}</div><div class="celword">${esc(word)}</div></div>`;
  document.body.appendChild(c); confetti();
  setTimeout(() => c.classList.add('out'), 2200); setTimeout(() => c.remove(), 2700);
}
async function saveToHonor() {
  const entries = S.roster.filter((r) => r.id && r.points > 0).map((r) => ({ id: r.id, points: r.points }));
  if (!entries.length) { toast('لا نقاط للطلاب المسجّلين في الفصل', 1); return; }
  if (!S.onSave) { toast('الحفظ غير متاح هنا', 1); return; }
  try { await S.onSave(entries); toast('حُفظت نقاط ' + toAr(entries.length) + ' طالب في لوحة الشرف ✓'); }
  catch (e) { toast('تعذّر الحفظ', 1); }
}
// احتفال خفيف: قصاصات ملوّنة
function confetti() {
  const cv = document.createElement('canvas'); cv.className = 'conf'; cv.width = innerWidth; cv.height = innerHeight;
  document.body.appendChild(cv); const x = cv.getContext('2d');
  const cols = ['#F6D365', '#C9971C', '#1D3FA8', '#D62828', '#15803d', '#ffffff'];
  const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight / 2, vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 12, g: 0.3 + Math.random() * 0.2, s: 4 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 }));
  let t = 0;
  const tick = () => {
    x.clearRect(0, 0, cv.width, cv.height); t++;
    for (const p of P) { p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - t / 90); x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); x.restore(); }
    if (t < 90) requestAnimationFrame(tick); else cv.remove();
  };
  requestAnimationFrame(tick);
}
