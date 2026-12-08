// بطاقة المعلم: صورة دائرية بإطار ذهبي + الاسم + المادة + نبذة، قابلة للتعديل،
// محفوظة على الجهاز لكل جهة (localStorage)، مع إمكانية تثبيتها على السبورة كبطاقة قابلة للسحب.
// الهوية: كحلي + ذهبي، RTL، الأرقام الهندية (نفس أسلوب المنصة).
import { $, toast, modal, closeModal, esc } from './ui.js';

const KEY = (k) => 'imt_teacher_' + (k || 'global');
const PINKEY = (k) => 'imt_teacherpin_' + (k || 'global');

function load(k) {
  try { return JSON.parse(localStorage.getItem(KEY(k)) || 'null') || {}; } catch { return {}; }
}
function save(k, data) {
  try { localStorage.setItem(KEY(k), JSON.stringify(data)); } catch { /* لا شيء */ }
}
const isEmpty = (d) => !d || (!d.photo && !d.name && !d.subject && !d.desc);

// يصغّر الصورة ويحوّلها إلى Data URL مربّع (حتى لا تثقل التخزين)
function toSquareDataURL(file, side = 320) {
  return new Promise((resolve, reject) => {
    if (!file) return reject();
    if (file.size > 6 * 1024 * 1024) return reject('big');
    const rd = new FileReader();
    rd.onerror = () => reject();
    rd.onload = () => {
      const img = new Image();
      img.onerror = () => reject();
      img.onload = () => {
        const s = Math.min(img.width, img.height);
        const sx = (img.width - s) / 2, sy = (img.height - s) / 2;
        const cv = document.createElement('canvas'); cv.width = cv.height = side;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, sx, sy, s, s, 0, 0, side, side);
        resolve(cv.toDataURL('image/jpeg', 0.85));
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  });
}

function initials(name) {
  const p = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!p.length) return 'أ';
  return (p[0][0] || '') + (p.length > 1 ? (p[1][0] || '') : '');
}

// بطاقة العرض الكاملة (داخل نافذة منبثقة)
function cardHTML(d) {
  const photo = d.photo
    ? `<img src="${d.photo}" alt="صورة المعلم">`
    : `<span class="tc-ini">${esc(initials(d.name))}</span>`;
  return `<div class="teachcard">
    <div class="tc-ph">${photo}</div>
    <h3 class="tc-name">${esc(d.name || 'اسم المعلم')}</h3>
    ${d.subject ? `<div class="tc-sub">${esc(d.subject)}</div>` : ''}
    ${d.desc ? `<p class="tc-desc">${esc(d.desc)}</p>` : ''}
  </div>`;
}

// عرض البطاقة مع أزرار (تعديل / تثبيت على السبورة)
export function openTeacherCard({ key, name = '', canEdit = true, onPin } = {}) {
  const d = load(key);
  if (isEmpty(d)) {
    if (d && !d.name && name) d.name = name;
    if (canEdit) return openTeacherEditor({ key, name, canEdit, onPin });
    return toast('لم يتم إعداد بطاقة المعلم بعد', 1);
  }
  modal('بطاقة المعلم', `${cardHTML(d)}
    <div class="row gap" style="margin-top:16px;justify-content:center">
      ${canEdit ? '<button class="btn gold" data-tcact="edit">✎ تعديل البطاقة</button>' : ''}
      ${onPin ? '<button class="btn" data-tcact="pin">📌 اعرض على السبورة</button>' : ''}
    </div>`);
  const box = $('#modal');
  box.querySelector('[data-tcact="edit"]')?.addEventListener('click', () => openTeacherEditor({ key, name, canEdit, onPin }));
  box.querySelector('[data-tcact="pin"]')?.addEventListener('click', () => { closeModal(); onPin && onPin(load(key)); });
}

// محرّر البطاقة: رفع صورة + معاينة، الاسم، المادة، النبذة
export function openTeacherEditor({ key, name = '', canEdit = true, onPin } = {}) {
  const d = load(key); if (!d.name && name) d.name = name;
  modal('إعداد بطاقة المعلم', `
    <div class="teachedit">
      <div class="tc-ph tc-edit" id="tcprev">${d.photo ? `<img src="${d.photo}" alt="معاينة">` : `<span class="tc-ini">${esc(initials(d.name))}</span>`}</div>
      <label class="btn sm ghost" style="cursor:pointer">📷 اختر صورة
        <input type="file" id="tcfile" accept="image/*" hidden>
      </label>
      <p class="sm mut" style="margin:2px 0 10px">الحد ٦ ميجابايت — تُقصّ مربّعة تلقائياً.</p>
      <label class="fld"><span>الاسم</span><input id="tcname" type="text" value="${esc(d.name || '')}" placeholder="مثال: أ. أبوالفتوح خفاجة" maxlength="60"></label>
      <label class="fld"><span>المادة / التخصص</span><input id="tcsub" type="text" value="${esc(d.subject || '')}" placeholder="مثال: اللغة العربية والتأسيس" maxlength="60"></label>
      <label class="fld"><span>نبذة قصيرة</span><textarea id="tcdesc" rows="3" placeholder="خبرة، منهج، أو كلمة تشجيع للطلاب" maxlength="240">${esc(d.desc || '')}</textarea></label>
      <div class="row gap" style="margin-top:12px;justify-content:center">
        <button class="btn gold" id="tcsave">حفظ</button>
        ${!isEmpty(d) ? '<button class="btn ghost" id="tcview">عرض البطاقة</button>' : ''}
        ${!isEmpty(d) ? '<button class="btn danger sm" id="tcdel">حذف</button>' : ''}
      </div>
    </div>`);
  const box = $('#modal');
  let photo = d.photo || '';
  box.querySelector('#tcfile').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      photo = await toSquareDataURL(f);
      box.querySelector('#tcprev').innerHTML = `<img src="${photo}" alt="معاينة">`;
    } catch (err) { toast(err === 'big' ? 'الصورة كبيرة (الحد ٦ ميجابايت)' : 'تعذّرت قراءة الصورة', 1); }
  });
  box.querySelector('#tcsave').addEventListener('click', () => {
    const nd = {
      photo,
      name: box.querySelector('#tcname').value.trim(),
      subject: box.querySelector('#tcsub').value.trim(),
      desc: box.querySelector('#tcdesc').value.trim(),
    };
    if (isEmpty(nd)) return toast('أضف صورة أو اسماً على الأقل', 1);
    save(key, nd);
    toast('تم حفظ بطاقة المعلم');
    openTeacherCard({ key, name, canEdit, onPin });
  });
  box.querySelector('#tcview')?.addEventListener('click', () => openTeacherCard({ key, name, canEdit, onPin }));
  box.querySelector('#tcdel')?.addEventListener('click', () => {
    try { localStorage.removeItem(KEY(key)); } catch { /* لا شيء */ }
    toast('تم حذف البطاقة'); closeModal();
  });
}

// ---------------------------------------------------------------- تثبيت بطاقة مصغّرة على السبورة (قابلة للسحب)
const loadPin = (k) => { try { return JSON.parse(localStorage.getItem(PINKEY(k)) || 'null'); } catch { return null; } };
const savePin = (k, v) => { try { v ? localStorage.setItem(PINKEY(k), JSON.stringify(v)) : localStorage.removeItem(PINKEY(k)); } catch { /* لا شيء */ } };

// يرسم/يزيل البطاقة المصغّرة داخل الحاوية المعطاة؛ تُستدعى عند تركيب السبورة
export function mountTeacherPin(host, key) {
  if (!host) return;
  host.querySelector('.teachpin')?.remove();
  const pin = loadPin(key); if (!pin) return;
  const d = load(key); if (isEmpty(d)) { savePin(key, null); return; }
  const el = document.createElement('div');
  el.className = 'teachpin';
  el.style.left = (pin.x ?? 70) + '%'; el.style.top = (pin.y ?? 4) + '%';
  const ph = d.photo ? `<img src="${d.photo}" alt="المعلم">` : `<span class="tc-ini">${esc(initials(d.name))}</span>`;
  el.innerHTML = `<button class="tp-x" data-tpx aria-label="إخفاء">×</button>
    <div class="tp-ph">${ph}</div>
    <div class="tp-tx"><b>${esc(d.name || 'المعلم')}</b>${d.subject ? `<span>${esc(d.subject)}</span>` : ''}</div>`;
  host.appendChild(el);
  el.querySelector('[data-tpx]').addEventListener('click', (e) => { e.stopPropagation(); savePin(key, null); el.remove(); });
  // سحب البطاقة داخل حدود السبورة
  let drag = null;
  const onDown = (e) => {
    if (e.target.closest('[data-tpx]')) return;
    const r = host.getBoundingClientRect();
    drag = { r }; el.setPointerCapture?.(e.pointerId); e.preventDefault();
  };
  const onMove = (e) => {
    if (!drag) return;
    const x = Math.min(92, Math.max(0, ((e.clientX - drag.r.left) / drag.r.width) * 100 - 6));
    const y = Math.min(88, Math.max(0, ((e.clientY - drag.r.top) / drag.r.height) * 100 - 4));
    el.style.left = x + '%'; el.style.top = y + '%';
  };
  const onUp = () => {
    if (!drag) return;
    savePin(key, { x: parseFloat(el.style.left), y: parseFloat(el.style.top) });
    drag = null;
  };
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
}

// يثبّت البطاقة على السبورة (يُستدعى من زر «اعرض على السبورة»)
export function pinTeacherCard(host, key) {
  const d = load(key);
  if (isEmpty(d)) return toast('أعدّ البطاقة أولاً', 1);
  savePin(key, loadPin(key) || { x: 86, y: 4 });
  mountTeacherPin(host, key);
  toast('ثُبّتت بطاقة المعلم — اسحبها لتغيير مكانها');
}
