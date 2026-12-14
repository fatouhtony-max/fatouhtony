// محرّر الدروس للمعلم: إنشاء/تعديل درس للجهة، ورفع ملفات Word/Excel/PDF وإدارتها.
// يستخدم صلاحيات lessons_write (can_teach) ودلو tenant-files الجاهزَين بلا تغيير في المخطط.
import { sb } from './sb.js';
import { esc, toast, errMsg, modal, closeModal } from './ui.js';

const BUCKET = 'tenant-files';
const safeName = (n) => String(n || 'ملف').replace(/[^\p{L}\p{N}. _-]/gu, '_').slice(0, 80);
const prettyName = (path) => decodeURIComponent(path.split('/').pop() || '').replace(/^\d+-/, '');
const fileIcon = (name = '', mime = '') => {
  const x = (name.split('.').pop() || '').toLowerCase();
  if (x === 'pdf' || /pdf/.test(mime)) return '📄';
  if (['doc', 'docx', 'rtf'].includes(x) || /word|msword|officedocument.word/.test(mime)) return '📝';
  if (['xls', 'xlsx', 'csv'].includes(x) || /excel|spreadsheet/.test(mime)) return '📊';
  return '📎';
};
const kb = (b) => (b < 1024 ? b + ' ب' : b < 1048576 ? Math.round(b / 1024) + ' ك.ب' : (b / 1048576).toFixed(1) + ' م.ب');
const ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.csv,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

let CTX = null;

// ctx: { tenantId, tenantSlug, sections, userId, lesson?, onSaved }
export function openLessonEditor(ctx) {
  CTX = { ...ctx, lesson: ctx.lesson ? { ...ctx.lesson } : null };
  render();
}

function render() {
  const l = CTX.lesson, isEdit = !!(l && l.id);
  const opts = CTX.sections.map((s) => `<option value="${esc(s.id)}" ${l && l.section === s.id ? 'selected' : ''}>${esc(s.title)}</option>`).join('');
  modal(isEdit ? 'تعديل الدرس' : 'درس جديد', `<form id="lef" autocomplete="off">
    <label for="le-t">عنوان الدرس</label>
    <input id="le-t" required value="${esc(l?.title || '')}" placeholder="مثال: حرف الباء">
    <label for="le-s">القسم</label>
    <select id="le-s" required>${opts}</select>
    <label for="le-b">محتوى الدرس</label>
    <textarea id="le-b" rows="7" placeholder="اكتب شرح الدرس هنا…\nسطر المثال يُكتب هكذا — مثال: بـ با بـي بو">${esc(l?.body || '')}</textarea>
    <label class="row" style="gap:8px;font-weight:700;cursor:pointer;margin-top:8px"><input type="checkbox" id="le-h" ${l?.hidden ? 'checked' : ''} style="width:18px"> إخفاء الدرس عن الطلاب مؤقتًا</label>
    <div class="err" id="le-e" role="alert"></div>
    <div class="row" style="gap:8px;margin-top:4px"><button class="btn gold" type="submit">${isEdit ? 'حفظ التعديلات' : 'إنشاء الدرس'}</button><button class="btn ghost" type="button" data-close="1">إغلاق</button></div>
  </form>
  ${isEdit ? filesSection() : '<p class="sm mut" style="margin-top:10px">💡 بعد إنشاء الدرس تقدر ترفع له ملفات Word و Excel و PDF.</p>'}`);

  document.getElementById('lef').addEventListener('submit', saveLesson);
  if (isEdit) wireFiles();
}

function filesSection() {
  return `<div class="lefiles"><div class="lefh"><b>📎 ملفات الدرس</b><label class="btn sm gold lefup">⬆ رفع ملف<input type="file" id="le-file" accept="${ACCEPT}" multiple hidden></label></div>
    <div class="lefprog" id="le-prog" hidden></div>
    <div id="le-flist" class="leflist"><div class="sm mut">جارٍ التحميل…</div></div></div>`;
}

async function saveLesson(e) {
  e.preventDefault();
  const err = document.getElementById('le-e');
  const title = document.getElementById('le-t').value.trim();
  const section = document.getElementById('le-s').value;
  const body = document.getElementById('le-b').value;
  const hidden = document.getElementById('le-h').checked;
  if (!title || !section) { err.textContent = 'اكتب العنوان واختر القسم.'; return; }
  const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true;
  try {
    if (CTX.lesson?.id) {
      const { error } = await sb.from('lessons').update({ title, section, body, hidden }).eq('id', CTX.lesson.id);
      if (error) throw error;
      Object.assign(CTX.lesson, { title, section, body, hidden });
      toast('تم حفظ التعديلات');
      CTX.onSaved?.();
    } else {
      const { data, error } = await sb.from('lessons').insert({ tenant_id: CTX.tenantId, section, title, body, hidden, created_by: CTX.userId }).select('id, section, title, body, tenant_id, hidden, sort').single();
      if (error) throw error;
      CTX.lesson = data;
      toast('تم إنشاء الدرس — تقدر ترفع ملفات دلوقتي');
      CTX.onSaved?.();
      render(); // إعادة العرض بوضع التعديل لإظهار قسم الملفات
    }
  } catch (ex) { err.textContent = errMsg(ex); }
  finally { btn.disabled = false; }
}

function wireFiles() {
  const inp = document.getElementById('le-file');
  if (inp) inp.addEventListener('change', () => uploadFiles([...inp.files]));
  const list = document.getElementById('le-flist');
  if (list) list.addEventListener('click', onFileAction);
  loadFiles();
}

const lessonDir = () => `${CTX.tenantId}/lessons/${CTX.lesson.id}`;

async function loadFiles() {
  const list = document.getElementById('le-flist'); if (!list) return;
  const { data, error } = await sb.from('files').select('id, path, size_bytes, mime, created_at').eq('tenant_id', CTX.tenantId).like('path', lessonDir() + '/%').order('created_at', { ascending: false });
  if (error) { list.innerHTML = `<div class="sm err2">تعذّر تحميل الملفات</div>`; return; }
  if (!data || !data.length) { list.innerHTML = `<div class="sm mut">لا توجد ملفات بعد.</div>`; return; }
  list.innerHTML = data.map((f) => { const nm = prettyName(f.path); return `<div class="lefrow" data-id="${f.id}" data-path="${esc(f.path)}">
    <span class="lefic">${fileIcon(nm, f.mime)}</span>
    <span class="lefnm" title="${esc(nm)}">${esc(nm)}</span>
    <span class="lefsz">${esc(kb(f.size_bytes))}</span>
    <button class="btn sm ghost" data-dl="1">تحميل</button>
    <button class="btn sm ghost" data-rm="1" title="حذف">🗑</button>
  </div>`; }).join('');
}

async function uploadFiles(files) {
  if (!files.length) return;
  const prog = document.getElementById('le-prog');
  for (const file of files) {
    if (file.size > 25 * 1048576) { toast('الملف أكبر من ٢٥ م.ب: ' + file.name, true); continue; }
    if (prog) { prog.hidden = false; prog.textContent = 'جارٍ رفع: ' + file.name + ' …'; }
    const path = `${lessonDir()}/${Date.now()}-${safeName(file.name)}`;
    const { error: upErr } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
    if (upErr) { toast('تعذّر رفع ' + file.name, true); continue; }
    const { error: dbErr } = await sb.from('files').insert({ tenant_id: CTX.tenantId, path, size_bytes: file.size, mime: file.type || null, owner_id: CTX.userId });
    if (dbErr) { await sb.storage.from(BUCKET).remove([path]); toast('تعذّر حفظ ' + file.name, true); continue; }
  }
  if (prog) prog.hidden = true;
  const inp = document.getElementById('le-file'); if (inp) inp.value = '';
  toast('تم رفع الملفات');
  loadFiles();
}

async function onFileAction(e) {
  const btn = e.target.closest('button'); if (!btn) return;
  const row = btn.closest('.lefrow'); const path = row.dataset.path, id = row.dataset.id;
  if (btn.dataset.dl) {
    const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) { toast('تعذّر فتح الملف', true); return; }
    window.open(data.signedUrl, '_blank', 'noopener');
  } else if (btn.dataset.rm) {
    if (!confirm('حذف هذا الملف نهائيًا؟')) return;
    await sb.storage.from(BUCKET).remove([path]);
    const { error } = await sb.from('files').delete().eq('id', id);
    if (error) { toast('تعذّر الحذف', true); return; }
    toast('تم حذف الملف'); loadFiles();
  }
}

// حذف درس (للمعلم على دروس الجهة فقط)
export async function deleteLesson(id, name, onDone) {
  if (!confirm(`حذف درس «${name}» وكل ملفاته؟ لا يمكن التراجع.`)) return;
  // حذف ملفات الدرس أولًا (تخزين + سجلات)
  const { data: fs } = await sb.from('files').select('id, path').like('path', `%/lessons/${id}/%`);
  if (fs && fs.length) { await sb.storage.from(BUCKET).remove(fs.map((f) => f.path)); await sb.from('files').delete().in('id', fs.map((f) => f.id)); }
  const { error } = await sb.from('lessons').delete().eq('id', id);
  if (error) { toast(errMsg(error), true); return; }
  toast('تم حذف الدرس'); onDone?.();
}

// قائمة ملفات درس للعرض في صفحة الدرس (للطلاب) — روابط تحميل موقّعة
export async function lessonFilesView(host, tenantId, lessonId) {
  const { data } = await sb.from('files').select('id, path, size_bytes, mime').eq('tenant_id', tenantId).like('path', `${tenantId}/lessons/${lessonId}/%`).order('created_at');
  if (!data || !data.length) { host.innerHTML = ''; return; }
  host.innerHTML = `<div class="lvfiles"><h3 class="lvfh">📎 ملفات الدرس</h3><div class="lvflist">${data.map((f) => { const nm = prettyName(f.path); return `<button class="lvfrow" data-path="${esc(f.path)}"><span class="lefic">${fileIcon(nm, f.mime)}</span><span class="lefnm">${esc(nm)}</span><span class="lefsz">${esc(kb(f.size_bytes))}</span><span class="lvfdl">⬇</span></button>`; }).join('')}</div></div>`;
  host.querySelector('.lvflist').addEventListener('click', async (e) => {
    const b = e.target.closest('.lvfrow'); if (!b) return;
    const { data: d, error } = await sb.storage.from(BUCKET).createSignedUrl(b.dataset.path, 3600);
    if (error || !d?.signedUrl) { toast('تعذّر فتح الملف', true); return; }
    window.open(d.signedUrl, '_blank', 'noopener');
  });
}
