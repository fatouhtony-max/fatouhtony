// سبورة المصفوفة والمقارنة: شبكة صفوف × أعمدة (افتراضيًا ٢×٢) مع عناوين قابلة للتعديل،
// بطاقات تُسحب من المخزن إلى الخلايا لتوضيح الأولويات/المقارنة، وملخّص سريع. حفظ محلي لكل نطاق.
import { esc, toAr } from './ui.js';

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = (s) => 'imt_matrix_' + s;
const DEF = () => ({
  title: 'مصفوفة الأولويات',
  cols: [{ id: uid(), label: 'مهم' }, { id: uid(), label: 'غير مهم' }],
  rows: [{ id: uid(), label: 'سهل' }, { id: uid(), label: 'صعب' }],
  cards: [{ id: uid(), title: 'خيار مثال', col: null, row: null }],
});

let M = null;
function load(s) { try { const v = JSON.parse(localStorage.getItem(KEY(s)) || 'null'); if (v && v.cols) return v; } catch { /* لا شيء */ } return DEF(); }
let saveT; function save() { try { localStorage.setItem(KEY(M.scope), JSON.stringify(M.data)); } catch { /* لا شيء */ } const m = document.getElementById('mxsave'); if (m) { m.textContent = '✓ تم الحفظ'; clearTimeout(saveT); saveT = setTimeout(() => { m.textContent = ''; }, 1600); } }

export function renderMatrix(host, { scope = 'central', canEdit = true } = {}) {
  M = { scope, canEdit, data: load(scope), host, drag: null };
  host.innerHTML = `<div class="mx">
    <div class="mx-top">
      <div class="mx-ttl"><span class="mx-ico">📊</span><b data-mx="title" ${canEdit ? 'contenteditable="true"' : ''} spellcheck="false">${esc(M.data.title)}</b></div>
      <div class="mx-tools">${canEdit ? '<button class="kb-btn" data-mx="addcard">＋ خيار</button>' : ''}<span class="kb-savemsg" id="mxsave"></span><a class="kb-btn ghost" href="/board" data-link>→ رجوع</a></div>
    </div>
    <div id="mxbody"></div>
  </div>`;
  paint();
  bind();
}

const card = (c) => `<div class="mx-card" data-card="${c.id}" ${M.canEdit ? 'draggable="true"' : ''}>
  <span class="mx-ctx" ${M.canEdit ? 'contenteditable="true"' : ''} spellcheck="false" data-mx="ctext" data-id="${c.id}">${esc(c.title || '')}</span>
  ${M.canEdit ? `<button class="kb-del" data-mx="delcard" data-id="${c.id}" title="حذف">✕</button>` : ''}</div>`;

function inCell(ci, ri) { return M.data.cards.filter((c) => c.col === ci && c.row === ri); }
function tray() { return M.data.cards.filter((c) => c.col == null || c.row == null); }

function paint() {
  const b = document.getElementById('mxbody'); if (!b) return;
  const cols = M.data.cols, rows = M.data.rows, ce = M.canEdit;
  let grid = `<div class="mx-grid" style="--cols:${cols.length}">`;
  grid += '<div class="mx-corner"></div>';
  cols.forEach((c, ci) => { grid += `<div class="mx-colh"><b data-mx="collabel" data-i="${ci}" ${ce ? 'contenteditable="true"' : ''} spellcheck="false">${esc(c.label)}</b></div>`; });
  rows.forEach((r, ri) => {
    grid += `<div class="mx-rowh"><b data-mx="rowlabel" data-i="${ri}" ${ce ? 'contenteditable="true"' : ''} spellcheck="false">${esc(r.label)}</b></div>`;
    cols.forEach((c, ci) => {
      const cards = inCell(ci, ri);
      grid += `<div class="mx-cell" data-drop="${ci}-${ri}">${cards.map(card).join('')}</div>`;
    });
  });
  grid += '</div>';
  const t = tray();
  const trayHTML = `<div class="mx-tray"><div class="mx-trh">الخيارات غير الموزّعة <span class="kb-cn">${toAr(t.length)}</span></div><div class="mx-trlist" data-drop="tray">${t.map(card).join('') || '<span class="mx-empty">اسحب الخيارات هنا</span>'}</div></div>`;
  b.innerHTML = grid + trayHTML;
}

const findCard = (id) => M.data.cards.find((c) => c.id === id);
function bind() {
  const host = M.host;
  host.addEventListener('click', (e) => {
    const b = e.target.closest('[data-mx]'); if (!b) return;
    const a = b.dataset.mx;
    if (a === 'addcard') { M.data.cards.push({ id: uid(), title: '', col: null, row: null }); save(); paint(); host.querySelector('.mx-tray .mx-ctx[data-id]')?.focus(); const last = M.data.cards[M.data.cards.length - 1]; host.querySelector(`[data-card="${last.id}"] .mx-ctx`)?.focus(); }
    else if (a === 'delcard') { M.data.cards = M.data.cards.filter((c) => c.id !== b.dataset.id); save(); paint(); }
  });
  host.addEventListener('blur', (e) => {
    const t = e.target, d = t.dataset || {};
    if (d.mx === 'title') { M.data.title = t.textContent.trim() || 'مصفوفة'; save(); }
    else if (d.mx === 'collabel') { M.data.cols[+d.i].label = t.textContent.trim() || 'عمود'; save(); }
    else if (d.mx === 'rowlabel') { M.data.rows[+d.i].label = t.textContent.trim() || 'صف'; save(); }
    else if (d.mx === 'ctext') { const c = findCard(d.id); if (c) { c.title = t.textContent.trim(); if (!c.title) { M.data.cards = M.data.cards.filter((x) => x.id !== c.id); paint(); } save(); } }
  }, true);
  host.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.mx === 'ctext') { e.preventDefault(); e.target.blur(); } });
  host.addEventListener('dragstart', (e) => { const c = e.target.closest('.mx-card'); if (c) { M.drag = c.dataset.card; c.classList.add('dragging'); } });
  host.addEventListener('dragend', (e) => { e.target.closest('.mx-card')?.classList.remove('dragging'); host.querySelectorAll('.over').forEach((l) => l.classList.remove('over')); });
  host.addEventListener('dragover', (e) => { const l = e.target.closest('[data-drop]'); if (l) { e.preventDefault(); l.classList.add('over'); } });
  host.addEventListener('dragleave', (e) => { const l = e.target.closest('[data-drop]'); if (l && !l.contains(e.relatedTarget)) l.classList.remove('over'); });
  host.addEventListener('drop', (e) => {
    const l = e.target.closest('[data-drop]'); if (!l || !M.drag) return; e.preventDefault();
    const c = findCard(M.drag); if (!c) return;
    if (l.dataset.drop === 'tray') { c.col = null; c.row = null; }
    else { const [ci, ri] = l.dataset.drop.split('-').map(Number); c.col = ci; c.row = ri; }
    M.drag = null; save(); paint();
  });
}
