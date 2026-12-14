// اللوحة اللانهائية (العصف الذهني): سطح لا نهائي بالتحريك والتكبير، وملاحظات لاصقة
// ملوّنة قابلة للسحب والتعديل والحذف. حفظ محلي لكل نطاق. (نسخة أولى: ملاحظات + نص.)
import { esc } from './ui.js';

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = (s) => 'imt_canvas_' + s;
const COLORS = ['#f6c343', '#38bdf8', '#2ecc71', '#fb7185', '#a855f7', '#fff6d6'];
const DEF = () => ({ title: 'لوحة العصف الذهني', view: { x: 60, y: 60, scale: 1 }, notes: [] });

let C = null;
function load(s) { try { const v = JSON.parse(localStorage.getItem(KEY(s)) || 'null'); if (v && v.notes) return v; } catch { /* لا شيء */ } return DEF(); }
let saveT; function save() { try { localStorage.setItem(KEY(C.scope), JSON.stringify(C.data)); } catch { /* لا شيء */ } const m = document.getElementById('cvsave'); if (m) { m.textContent = '✓ تم الحفظ'; clearTimeout(saveT); saveT = setTimeout(() => { m.textContent = ''; }, 1600); } }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function renderCanvas(host, { scope = 'central', canEdit = true } = {}) {
  C = { scope, canEdit, data: load(scope), host };
  host.innerHTML = `<div class="cv">
    <div class="cv-top">
      <div class="mx-ttl"><span class="mx-ico">🧠</span><b data-cv="title" ${canEdit ? 'contenteditable="true"' : ''} spellcheck="false">${esc(C.data.title)}</b></div>
      <div class="mx-tools">
        ${canEdit ? '<button class="kb-btn" data-cv="add">＋ ملاحظة</button>' : ''}
        <button class="kb-btn ghost" data-cv="zin">＋</button><button class="kb-btn ghost" data-cv="zout">－</button><button class="kb-btn ghost" data-cv="reset">⟳</button>
        <span class="kb-savemsg" id="cvsave"></span><a class="kb-btn ghost" href="/board" data-link>→ رجوع</a>
      </div>
    </div>
    <div class="cv-surface" id="cvsurface"><div class="cv-layer" id="cvlayer"></div><div class="cv-hint">${canEdit ? 'انقر نقرًا مزدوجًا لإضافة ملاحظة · اسحب الخلفية للتحريك · عجلة الفأرة للتكبير' : 'اسحب للتحريك · عجلة الفأرة للتكبير'}</div></div>
  </div>`;
  applyView(); paintNotes(); bind();
}

function applyView() { const l = document.getElementById('cvlayer'); if (l) l.style.transform = `translate(${C.data.view.x}px,${C.data.view.y}px) scale(${C.data.view.scale})`; }
function noteHTML(n) {
  return `<div class="cv-note" data-note="${n.id}" style="left:${n.x}px;top:${n.y}px;background:${n.color}">
    <div class="cv-nt" ${C.canEdit ? 'contenteditable="true"' : ''} spellcheck="false" data-cv="ntext" data-id="${n.id}">${esc(n.text || '')}</div>
    ${C.canEdit ? `<div class="cv-nact"><button class="cv-col" data-cv="color" data-id="${n.id}" title="لون"></button><button class="cv-del" data-cv="delnote" data-id="${n.id}" title="حذف">✕</button></div>` : ''}
  </div>`;
}
function paintNotes() { const l = document.getElementById('cvlayer'); if (l) l.innerHTML = C.data.notes.map(noteHTML).join(''); }

const findNote = (id) => C.data.notes.find((n) => n.id === id);
function addNoteAt(wx, wy) { const n = { id: uid(), x: wx - 90, y: wy - 60, text: '', color: COLORS[C.data.notes.length % COLORS.length] }; C.data.notes.push(n); save(); paintNotes(); setTimeout(() => C.host.querySelector(`[data-note="${n.id}"] .cv-nt`)?.focus(), 0); }
const toWorld = (sx, sy) => ({ x: (sx - C.data.view.x) / C.data.view.scale, y: (sy - C.data.view.y) / C.data.view.scale });

function bind() {
  const host = C.host, surface = document.getElementById('cvsurface');
  host.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cv]'); if (!b) return;
    const a = b.dataset.cv;
    if (a === 'add') { const r = surface.getBoundingClientRect(); const w = toWorld(r.width / 2, r.height / 2); addNoteAt(w.x, w.y); }
    else if (a === 'delnote') { C.data.notes = C.data.notes.filter((n) => n.id !== b.dataset.id); save(); paintNotes(); }
    else if (a === 'color') { const n = findNote(b.dataset.id); if (n) { n.color = COLORS[(COLORS.indexOf(n.color) + 1) % COLORS.length]; save(); paintNotes(); } }
    else if (a === 'zin') zoom(1.2); else if (a === 'zout') zoom(1 / 1.2);
    else if (a === 'reset') { C.data.view = { x: 60, y: 60, scale: 1 }; applyView(); save(); }
  });
  host.addEventListener('blur', (e) => {
    const t = e.target, d = t.dataset || {};
    if (d.cv === 'title') { C.data.title = t.textContent.trim() || 'لوحة'; save(); }
    else if (d.cv === 'ntext') { const n = findNote(d.id); if (n) { n.text = t.textContent.trim(); save(); } }
  }, true);
  if (C.canEdit) surface.addEventListener('dblclick', (e) => { if (e.target.closest('.cv-note')) return; const r = surface.getBoundingClientRect(); const w = toWorld(e.clientX - r.left, e.clientY - r.top); addNoteAt(w.x, w.y); });
  // تكبير بعجلة الفأرة حول المؤشر
  surface.addEventListener('wheel', (e) => { e.preventDefault(); const r = surface.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  // تحريك الخلفية + سحب الملاحظات
  surface.addEventListener('pointerdown', (e) => {
    const note = e.target.closest('.cv-note');
    if (note && C.canEdit && !e.target.closest('[data-cv], .cv-nt')) { dragNote(note, e); return; }
    if (note) return;
    const sx = e.clientX, sy = e.clientY, ox = C.data.view.x, oy = C.data.view.y;
    const mv = (ev) => { C.data.view.x = ox + (ev.clientX - sx); C.data.view.y = oy + (ev.clientY - sy); applyView(); };
    const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); save(); };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
  });
}
function dragNote(el, e) {
  const n = findNote(el.dataset.note); if (!n) return; e.preventDefault();
  const sx = e.clientX, sy = e.clientY, ox = n.x, oy = n.y, sc = C.data.view.scale;
  const mv = (ev) => { n.x = ox + (ev.clientX - sx) / sc; n.y = oy + (ev.clientY - sy) / sc; el.style.left = n.x + 'px'; el.style.top = n.y + 'px'; };
  const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); save(); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
}
function zoom(factor, sx, sy) {
  const surface = document.getElementById('cvsurface'); if (sx == null) { const r = surface.getBoundingClientRect(); sx = r.width / 2; sy = r.height / 2; }
  const v = C.data.view, wx = (sx - v.x) / v.scale, wy = (sy - v.y) / v.scale;
  v.scale = clamp(v.scale * factor, 0.3, 2.5); v.x = sx - wx * v.scale; v.y = sy - wy * v.scale;
  applyView(); save();
}
