// ================================================================
// المرحلة ٤: رفع ومعالجة ملفات الدروس (PDF / Word / Excel)
// سحب وإفلات + استخراج المحتوى داخل المتصفح عبر مكتبات من cdnjs وقت التشغيل:
//   pdf.js (PDF) · mammoth.js (Word .docx) · SheetJS/xlsx (Excel/CSV)
// ثم عارض داخل المنصة + تحويل تلقائي لدرس أطفال + إرسال للسبّورة.
// لا تُرفع الملفات لأي خادم؛ المعالجة محلية بالكامل.
// ================================================================
import { guideHTML, setGuide } from './characters.js';
import { registerKidsLesson } from './kidslesson.js';

const CDN = {
  pdf: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  pdfWorker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  mammoth: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',
  xlsx: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
};
function loadScript(src) { return new Promise((res, rej) => { if ([...document.scripts].some((s) => s.src === src)) return res(); const s = document.createElement('script'); s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error('تعذّر تحميل المكتبة')); document.head.appendChild(s); }); }
async function ensurePdf() { if (!window.pdfjsLib) { await loadScript(CDN.pdf); } window.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN.pdfWorker; return window.pdfjsLib; }
async function ensureMammoth() { if (!window.mammoth) await loadScript(CDN.mammoth); return window.mammoth; }
async function ensureXLSX() { if (!window.XLSX) await loadScript(CDN.xlsx); return window.XLSX; }

const $ = (s, r = document) => r.querySelector(s);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function fmtSize(b) { return b < 1024 ? b + ' ب' : b < 1048576 ? (b / 1024).toFixed(1) + ' ك.ب' : (b / 1048576).toFixed(1) + ' م.ب'; }
const BLOBS = new Map(); // ملفات الجلسة (للعرض الغني) — غير دائمة

function kind(name, type) {
  const n = (name || '').toLowerCase();
  if (n.endsWith('.pdf') || type === 'application/pdf') return 'pdf';
  if (n.endsWith('.docx') || n.endsWith('.doc')) return 'word';
  if (n.endsWith('.xlsx') || n.endsWith('.xls') || n.endsWith('.csv')) return 'excel';
  return 'other';
}
const ICON = { pdf: '📕', word: '📘', excel: '📗', other: '📄' };

function store() { try { return JSON.parse(localStorage.getItem('imt_files') || '[]'); } catch { return []; } }
function setStore(a) { try { localStorage.setItem('imt_files', JSON.stringify(a)); } catch { /* قد تمتلئ */ } }

export function fileLibraryPage() {
  document.documentElement.classList.add('dashmode', 'immersive');
  const app = $('#app');
  app.innerHTML = `<div class="dashpage"><div class="dashin filib">
    <div class="eduhdr"><span class="eduhdr-orn">۞</span><div class="eduhdr-t">📚 مكتبة الملفات — ارفع درسًا بصيغة PDF أو Word أو Excel</div><span class="eduhdr-orn">۞</span></div>
    <div class="fi-top">${guideHTML({ who: 'ziko', state: 'point', mood: 'happy', text: 'ارفع ملف الدرس (PDF/Word/Excel) وأنا هاستخرج محتواه وأحوّله لدرس تفاعلي! 📂✨' })}</div>
    <label class="fi-drop" id="fidrop">
      <input type="file" id="fiinput" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" multiple hidden />
      <div class="fi-drop-ic">⬆️</div>
      <b>اسحب الملفات هنا أو اضغط للاختيار</b>
      <span>PDF · Word (.doc/.docx) · Excel (.xls/.xlsx/.csv)</span>
    </label>
    <div class="fi-prog" id="fiprog" hidden><div class="fi-prog-bar"><i id="fibar"></i></div><span id="fiprogt"></span></div>
    <h3 class="edsh" style="margin-top:18px">📂 ملفاتك المستوردة</h3>
    <div class="fi-list" id="filist"></div>
  </div></div>`;
  renderList();
  bindDrop();
}

function renderList() {
  const el = $('#filist'); if (!el) return;
  const files = store();
  if (!files.length) { el.innerHTML = `<p class="khint">لا توجد ملفات بعد. ارفع أول ملف لتبدأ! 📥</p>`; return; }
  el.innerHTML = files.map((f) => `<div class="fi-item" data-id="${f.id}" style="--c:${f.kind === 'pdf' ? '#e11d48' : f.kind === 'word' ? '#2563eb' : f.kind === 'excel' ? '#16a34a' : '#64748b'}">
    <span class="fi-ic">${ICON[f.kind]}</span>
    <div class="fi-meta"><b>${esc(f.name)}</b><span>${f.kindLabel} · ${fmtSize(f.size)} · ${toArNum(f.words || 0)} كلمة</span></div>
    <div class="fi-acts">
      <button class="sbt" data-view="${f.id}">👁️ عرض</button>
      <button class="sbt" data-lesson="${f.id}">✨ حوّل لدرس</button>
      <button class="sbt" data-board="${f.id}">🖊️ للسبّورة</button>
      <button class="sbt" data-del="${f.id}">🗑️</button>
    </div>
  </div>`).join('');
}

function bindDrop() {
  const drop = $('#fidrop'), input = $('#fiinput');
  if (!drop) return;
  input.addEventListener('change', () => { handleFiles([...input.files]); input.value = ''; });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => { if (e.dataTransfer?.files?.length) handleFiles([...e.dataTransfer.files]); });
}

async function handleFiles(list) {
  const prog = $('#fiprog'), bar = $('#fibar'), pt = $('#fiprogt');
  const g = $('.fi-top .guide');
  for (let i = 0; i < list.length; i++) {
    const file = list[i];
    prog.hidden = false; pt.textContent = `جارٍ معالجة: ${file.name}`; bar.style.width = '15%';
    try {
      const k = kind(file.name, file.type);
      const buf = await file.arrayBuffer(); bar.style.width = '45%';
      let extracted = { text: '', html: '', kindLabel: '' };
      if (k === 'pdf') extracted = await parsePdf(buf);
      else if (k === 'word') extracted = await parseWord(buf);
      else if (k === 'excel') extracted = await parseExcel(buf, file.name);
      else extracted = { text: '', html: '<p>صيغة غير مدعومة للاستخراج.</p>', kindLabel: 'ملف' };
      bar.style.width = '90%';
      const id = 'f' + Date.now() + Math.floor(Math.random() * 1000);
      BLOBS.set(id, { blob: file, html: extracted.html, text: extracted.text });
      const words = (extracted.text.match(/[\u0600-\u06FF]{3,}/g) || []).length;
      const rec = { id, name: file.name, size: file.size, kind: k, kindLabel: extracted.kindLabel, words, text: extracted.text.slice(0, 20000), ts: Date.now() };
      const all = store(); all.unshift(rec); setStore(all);
      bar.style.width = '100%';
      if (g) { setGuide(g, { state: 'celebrate', mood: 'love', text: `تمّ استيراد «${esc(file.name)}»! 🎉 دوسّ «حوّل لدرس» نبدأ.` }); setTimeout(() => setGuide(g, { state: 'point', mood: 'happy' }), 1600); }
    } catch (err) {
      if (g) setGuide(g, { state: 'think', mood: 'think', text: `تعذّرت معالجة «${esc(file.name)}» (${esc(err.message)}). جرّب ملفًا آخر أو تأكّد من الاتصال.` });
    }
    setTimeout(() => { prog.hidden = true; bar.style.width = '0'; }, 500);
  }
  renderList();
}

async function parsePdf(buf) {
  const lib = await ensurePdf();
  const pdf = await lib.getDocument({ data: buf.slice(0) }).promise;
  let text = ''; const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const pg = await pdf.getPage(n);
    const tc = await pg.getTextContent();
    const t = tc.items.map((it) => it.str).join(' ');
    text += t + '\n\n'; pages.push(t);
  }
  const html = pages.map((t, i) => `<div class="fv-pdfpage"><div class="fv-pageh">صفحة ${toArNum(i + 1)}</div><p>${esc(t)}</p></div>`).join('');
  return { text, html, kindLabel: `PDF · ${toArNum(pdf.numPages)} صفحة`, pages: pdf.numPages };
}
async function parseWord(buf) {
  const m = await ensureMammoth();
  const r = await m.convertToHtml({ arrayBuffer: buf });
  const tmp = document.createElement('div'); tmp.innerHTML = r.value;
  return { text: tmp.textContent || '', html: `<div class="fv-word" dir="rtl">${r.value}</div>`, kindLabel: 'مستند Word' };
}
async function parseExcel(buf, name) {
  const X = await ensureXLSX();
  const wb = X.read(buf, { type: 'array' });
  let text = ''; const tabs = [];
  wb.SheetNames.forEach((sn) => {
    const ws = wb.Sheets[sn];
    text += X.utils.sheet_to_csv(ws).replace(/,/g, ' ') + '\n';
    tabs.push({ name: sn, html: X.utils.sheet_to_html(ws, { editable: false }) });
  });
  const html = `<div class="fv-xlsx"><div class="fv-tabs">${tabs.map((t, i) => `<button class="fv-tab${i === 0 ? ' on' : ''}" data-tab="${i}">${esc(t.name)}</button>`).join('')}</div>${tabs.map((t, i) => `<div class="fv-sheet${i === 0 ? ' on' : ''}" data-sheet="${i}">${t.html}</div>`).join('')}</div>`;
  return { text, html, kindLabel: `Excel · ${toArNum(wb.SheetNames.length)} ورقة` };
}

// ---------------- العارض + التحويل + الإرسال ----------------
let bound = false;
export function initFileImport() {
  if (bound) return; bound = true;
  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'); if (v) return openViewer(v.dataset.view);
    const l = e.target.closest('[data-lesson]'); if (l) return makeLesson(l.dataset.lesson);
    const bd = e.target.closest('[data-board]'); if (bd) return sendToBoard(bd.dataset.board);
    const d = e.target.closest('[data-del]'); if (d) { setStore(store().filter((f) => f.id !== d.dataset.del)); BLOBS.delete(d.dataset.del); renderList(); return; }
    const tb = e.target.closest('.fv-tab'); if (tb) { const i = tb.dataset.tab, root = tb.closest('.fv-xlsx'); root.querySelectorAll('.fv-tab').forEach((x) => x.classList.toggle('on', x === tb)); root.querySelectorAll('.fv-sheet').forEach((x) => x.classList.toggle('on', x.dataset.sheet === i)); return; }
    if (e.target.closest('.fv-close') || e.target.classList?.contains('fv')) { $('#fviewer')?.remove(); return; }
  });
}

function openViewer(id) {
  const rec = store().find((f) => f.id === id); if (!rec) return;
  const blob = BLOBS.get(id);
  const html = blob?.html || `<p class="khint">${esc((rec.text || '').slice(0, 4000)) || 'لا توجد معاينة محفوظة لهذا الملف في هذه الجلسة — أعد رفعه للعرض الكامل.'}</p>`;
  const ov = document.createElement('div'); ov.id = 'fviewer'; ov.className = 'fv';
  ov.innerHTML = `<div class="fv-card"><div class="fv-bar"><b>${ICON[rec.kind]} ${esc(rec.name)}</b><div class="fv-barbtns"><button class="sbt" data-board="${id}">🖊️ للسبّورة</button><button class="sbt" data-lesson="${id}">✨ درس</button><button class="sbt fv-close">✕</button></div></div><div class="fv-body">${html}</div></div>`;
  document.body.appendChild(ov);
}

// تحويل تلقائي لدرس أطفال بأربع محطّات كاملة (قصة/بطاقات/قراءة/تحدّي)
function makeLesson(id) {
  const rec = store().find((f) => f.id === id); if (!rec) return;
  const text = (BLOBS.get(id)?.text || rec.text || '');
  const words = [...new Set((text.match(/[\u0600-\u06FF]{3,}/g) || []).filter((w) => !STOP.has(w)))].slice(0, 8);
  if (words.length < 3) { toast('لم أجد كلمات عربية كافية في الملف 🤔'); return; }
  const gid = 'auto-' + id;
  const lesson = {
    title: 'درس من: ' + rec.name.replace(/\.[^.]+$/, ''), color: '#2563eb', emoji: '📄',
    story: [
      { who: 'ziko', mood: 'happy', text: 'جمعت لك كلمات من ملفك! 📄✨ يلا نقرأها ونلعب بيها سوا.' },
      { who: 'faseeh', mood: 'normal', text: 'هنعرف الكلمات، نقرأها بصوت واضح، وبعدين نتحدّى في النهاية! 🚀' },
    ],
    discovery: words.slice(0, 6).map((w) => ({ emoji: '✨', front: w, back: 'كلمة من درسك — اقرأها بصوت واضح وتذكّرها جيدًا.' })),
    lab: { type: 'read', prompt: 'اقرأ كل كلمة بصوت عالٍ ثم اضغط «قرأتها ✔️»', items: words.slice(0, 6).map((w) => ({ t: w })) },
    challenge: genChallenge(words),
  };
  registerKidsLesson(gid, lesson);
  go('/kids/' + gid);
}
function genChallenge(words) {
  const qs = [];
  const used = new Set();
  for (const w of words) {
    if (qs.length >= 5) break;
    const letter = w[0];
    const others = words.filter((x) => x !== w && x[0] !== letter);
    if (others.length < 2 || used.has(letter)) continue;
    used.add(letter);
    const opts = shuffle([w, ...sample(others, 2)]);
    qs.push({ q: `أيُّ كلمة تبدأ بحرف «${letter}»؟`, opts, a: opts.indexOf(w) });
  }
  if (!qs.length) { // بديل: اختر الكلمة التي سمعتها (تظهر الكلمة نفسها)
    words.slice(0, 4).forEach((w) => { const opts = shuffle([w, ...sample(words.filter((x) => x !== w), Math.min(2, words.length - 1))]); qs.push({ q: `اقرأ واختر: «${w}»`, opts, a: opts.indexOf(w) }); });
  }
  return qs;
}
function sample(arr, n) { const a = [...arr]; const out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return out; }
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function go(href) { history.pushState({}, '', href); dispatchEvent(new PopStateEvent('popstate')); }
const STOP = new Set(['الذي', 'التي', 'هذا', 'هذه', 'ذلك', 'على', 'إلى', 'من', 'عن', 'في', 'كان', 'كانت', 'وقد', 'مع', 'لكن', 'أو', 'ثم', 'كما', 'قد', 'بعد', 'قبل']);

// إرسال محتوى الملف للسبّورة الذكية (يظهر ككلمات مضافة في البطاقة الأولى)
function sendToBoard(id) {
  const rec = store().find((f) => f.id === id); if (!rec) return;
  const text = (BLOBS.get(id)?.text || rec.text || '');
  const words = [...new Set((text.match(/[\u0600-\u06FF]{3,}/g) || []).filter((w) => !STOP.has(w)))].slice(0, 8);
  try { localStorage.setItem('imt_smart_pending', JSON.stringify({ from: rec.name, words })); } catch { /* ممتلئ */ }
  toast('تم الإرسال للسبّورة الذكية 🖊️');
  location.assign('/smart/lam');
}

function speak(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* تجاهل */ } }
function toArNum(n) { return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
let tt;
function toast(msg) { if (!tt) { tt = document.createElement('div'); tt.className = 'fantoast'; document.body.appendChild(tt); } tt.textContent = msg; tt.classList.add('show'); setTimeout(() => tt.classList.remove('show'), 2200); }

initFileImport();
