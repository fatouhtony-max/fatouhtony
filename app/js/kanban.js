// سبورة الكانبان (المهام والجدولة): أعمدة + بطاقات بالسحب والإفلات، فلتر فوري،
// عدّاد لكل عمود، إضافة/حذف أعمدة وبطاقات، وأولوية ملوّنة. تُحفظ محليًّا لكل نطاق
// (جهة/مركزي) — والخطوة التالية ربطها بجدول boards في Supabase.
import { esc, toAr } from './ui.js';

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = (s) => 'imt_kanban_' + s;
const PRI = { none: '', low: 'منخفضة', high: 'عالية' };
const DEF = () => ({ title: 'لوحة المهام', cols: [
  { id: uid(), title: 'للعمل', cards: [] },
  { id: uid(), title: 'قيد الحل', cards: [] },
  { id: uid(), title: 'للمراجعة', cards: [] },
  { id: uid(), title: 'تمّ', cards: [] },
] });

let K = null;
function load(scope) { try { const v = JSON.parse(localStorage.getItem(KEY(scope)) || 'null'); if (v && v.cols) return v; } catch { /* لا شيء */ } return DEF(); }
function save() { try { localStorage.setItem(KEY(K.scope), JSON.stringify(K.data)); } catch { /* لا شيء */ } mark(); }
let saveT; const mark = () => { const m = document.getElementById('kbsave'); if (m) { m.textContent = '✓ تم الحفظ'; clearTimeout(saveT); saveT = setTimeout(() => { if (m) m.textContent = ''; }, 1600); } };

export function renderKanban(host, { scope = 'central', canEdit = true } = {}) {
  K = { scope, canEdit, data: load(scope), host, filter: '', drag: null };
  host.innerHTML = `<div class="kb">
    <div class="kb-top">
      <div class="kb-ttl"><span class="kb-ico">🗂️</span><b data-kb="title" ${canEdit ? 'contenteditable="true"' : ''} spellcheck="false">${esc(K.data.title)}</b></div>
      <div class="kb-tools">
        <div class="kb-search"><span>🔍</span><input id="kbq" type="search" placeholder="ابحث في البطاقات…" aria-label="بحث"></div>
        ${canEdit ? '<button class="kb-btn" data-kb="addcol">＋ عمود</button>' : ''}
        <span class="kb-savemsg" id="kbsave"></span>
        <a class="kb-btn ghost" href="/board" data-link>→ رجوع</a>
      </div>
    </div>
    <div class="kb-board" id="kbboard"></div>
  </div>`;
  paint();
  bind();
}

function colCards(c) {
  const f = K.filter;
  return c.cards.filter((x) => !f || (x.title || '').includes(f));
}
function cardHTML(card, ci) {
  const dot = card.priority && card.priority !== 'none' ? `<span class="kb-pri p-${card.priority}" title="${PRI[card.priority]}"></span>` : '';
  return `<div class="kb-card p-${card.priority || 'none'}" data-card="${card.id}" ${K.canEdit ? 'draggable="true"' : ''}>
    ${dot}
    <div class="kb-ctx" ${K.canEdit ? 'contenteditable="true"' : ''} spellcheck="false" data-kb="ctext" data-ci="${ci}" data-id="${card.id}">${esc(card.title || '')}</div>
    ${K.canEdit ? `<div class="kb-cact"><button class="kb-pbtn" data-kb="pri" data-id="${card.id}" title="الأولوية">◉</button><button class="kb-del" data-kb="delcard" data-id="${card.id}" title="حذف">✕</button></div>` : ''}
  </div>`;
}
function paint() {
  const b = document.getElementById('kbboard'); if (!b) return;
  b.innerHTML = K.data.cols.map((c) => {
    const cards = colCards(c);
    return `<section class="kb-col" data-col="${c.id}">
      <div class="kb-ch"><b data-kb="coltitle" data-id="${c.id}" ${K.canEdit ? 'contenteditable="true"' : ''} spellcheck="false">${esc(c.title)}</b>
        <span class="kb-cn">${toAr(cards.length)}</span>
        ${K.canEdit ? `<button class="kb-colx" data-kb="delcol" data-id="${c.id}" title="حذف العمود">✕</button>` : ''}</div>
      <div class="kb-list" data-drop="${c.id}">${cards.map((x) => cardHTML(x, c.cards.indexOf(x))).join('')}</div>
      ${K.canEdit ? `<button class="kb-add" data-kb="addcard" data-id="${c.id}">＋ أضف بطاقة</button>` : ''}
    </section>`;
  }).join('');
}

const colById = (id) => K.data.cols.find((c) => c.id === id);
const findCard = (id) => { for (const c of K.data.cols) { const i = c.cards.findIndex((x) => x.id === id); if (i >= 0) return { col: c, i, card: c.cards[i] }; } return null; };

function bind() {
  const host = K.host;
  const q = document.getElementById('kbq');
  if (q) q.addEventListener('input', () => { K.filter = q.value.trim(); paint(); });
  host.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kb]'); if (!b) return;
    const a = b.dataset.kb;
    if (a === 'addcol') { K.data.cols.push({ id: uid(), title: 'عمود جديد', cards: [] }); save(); paint(); }
    else if (a === 'delcol') { if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = '؟'; return; } K.data.cols = K.data.cols.filter((c) => c.id !== b.dataset.id); save(); paint(); }
    else if (a === 'addcard') { const c = colById(b.dataset.id); if (c) { c.cards.push({ id: uid(), title: '', priority: 'none' }); save(); paint(); const el = host.querySelector(`[data-id="${c.cards[c.cards.length - 1].id}"] .kb-ctx, .kb-card[data-card="${c.cards[c.cards.length - 1].id}"] .kb-ctx`); el?.focus(); } }
    else if (a === 'delcard') { const f = findCard(b.dataset.id); if (f) { f.col.cards.splice(f.i, 1); save(); paint(); } }
    else if (a === 'pri') { const f = findCard(b.dataset.id); if (f) { const order = ['none', 'low', 'high']; f.card.priority = order[(order.indexOf(f.card.priority || 'none') + 1) % 3]; save(); paint(); } }
  });
  // تحرير النصوص (العناوين والبطاقات) عند فقد التركيز
  host.addEventListener('blur', (e) => {
    const t = e.target; if (!t.dataset) return;
    if (t.dataset.kb === 'title') { K.data.title = t.textContent.trim() || 'لوحة المهام'; save(); }
    else if (t.dataset.kb === 'coltitle') { const c = colById(t.dataset.id); if (c) { c.title = t.textContent.trim() || 'عمود'; save(); } }
    else if (t.dataset.kb === 'ctext') { const f = findCard(t.dataset.id); if (f) { f.card.title = t.textContent.trim(); if (!f.card.title) { f.col.cards.splice(f.i, 1); paint(); } save(); } }
  }, true);
  host.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.kb === 'ctext') { e.preventDefault(); e.target.blur(); } });
  // السحب والإفلات
  host.addEventListener('dragstart', (e) => { const c = e.target.closest('.kb-card'); if (c) { K.drag = c.dataset.card; c.classList.add('dragging'); } });
  host.addEventListener('dragend', (e) => { e.target.closest('.kb-card')?.classList.remove('dragging'); host.querySelectorAll('.kb-list.over').forEach((l) => l.classList.remove('over')); });
  host.addEventListener('dragover', (e) => { const l = e.target.closest('.kb-list'); if (l) { e.preventDefault(); l.classList.add('over'); } });
  host.addEventListener('dragleave', (e) => { const l = e.target.closest('.kb-list'); if (l && !l.contains(e.relatedTarget)) l.classList.remove('over'); });
  host.addEventListener('drop', (e) => {
    const l = e.target.closest('.kb-list'); if (!l || !K.drag) return; e.preventDefault();
    const f = findCard(K.drag), to = colById(l.dataset.drop); if (!f || !to) return;
    f.col.cards.splice(f.i, 1); to.cards.push(f.card); K.drag = null; save(); paint();
  });
}
