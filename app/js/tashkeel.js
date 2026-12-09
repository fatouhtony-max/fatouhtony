// أدوات مشتركة لمعالجة النص العربي المشكّل: التلوين الدلالي للحركات والتنوين والمدّ،
// والتفكيك إلى حروف، والنطق اللاتيني التقريبي، ونطق الصوت، وتحليل جسم الدرس إلى
// (مادة علمية + مجموعات أمثلة). تستعملها وحدة العرض الكامل ووحدة عرض الدرس معاً
// لتظهرا بنفس الهوية تماماً.
import { esc } from './ui.js';

// حروف المدّ: الألف والواو والياء وأشكالها، والمدّة والألف المقصورة والخنجرية
export const MADD = /[اويآىٰۖٱ]/;
export const SUKOON = /ْ/; // السكون
export const MARKS = /[ً-ْٰـۖ-ۭ]/; // حركات وعلامات تلتصق بالحرف قبلها
export const TANWIN = /[ًٌٍ]/;
export const SHADDA = 'ّ';
// فتحة/تنوين فتح = ذهبي، كسرة/تنوين كسر = أخضر، ضمة/تنوين ضم ومدّ = أزرق سماوي
export const HARAKA = {
  'َ': 'fat', 'ً': 'fat', // فتحة، تنوين فتح
  'ِ': 'kas', 'ٍ': 'kas', // كسرة، تنوين كسر
  'ُ': 'dam', 'ٌ': 'dam', // ضمة، تنوين ضم
  'ٰ': 'dam', // ألف خنجرية (مدّ)
};

export const isLettersLesson = (title, section, unit) => unit === 'letter' || /حرف|حروف|هجائ|تهجئة|أبجد/.test((section || '') + ' ' + (title || ''));

// تقسيم النص إلى حروف مع إبقاء العلامات ملتصقة بحرفها
export function splitLetters(t) {
  const out = [];
  for (const ch of t) {
    if (/\s/.test(ch)) continue;
    if (MARKS.test(ch) && out.length) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}

// صنف اللون لمجموعة (حرف + حركاته)
export function segClass(base, marks) {
  for (const m of marks) if (HARAKA[m]) return 'h' + HARAKA[m];
  if (MADD.test(base)) return 'hmad';
  if (marks.includes('ْ')) return 'hsuk';
  return '';
}
// تلوين النص دلالياً (كل حرف + حركاته في وسم ملوّن)
export function colorChars(txt, madd = true) {
  if (!madd) return esc(txt);
  const chars = [...txt]; let out = '';
  for (let k = 0; k < chars.length; k++) {
    const ch = chars[k];
    if (/\s/.test(ch)) { out += ch; continue; }
    let marks = '';
    while (k + 1 < chars.length && MARKS.test(chars[k + 1])) { marks += chars[k + 1]; k++; }
    const cls = segClass(ch, marks), seg = esc(ch + marks);
    out += cls ? `<b class="${cls}">${seg}</b>` : seg;
  }
  return out;
}
// اللون الغالب للكلمة (لرأس البطاقة): آخر تنوين، وإلا آخر حركة، وإلا مدّ
export function dominant(txt) {
  let d = '';
  for (const ch of txt) if (TANWIN.test(ch)) d = HARAKA[ch];
  if (!d) for (const ch of txt) if (HARAKA[ch]) d = HARAKA[ch];
  if (!d && [...txt].some((c) => MADD.test(c))) d = 'mad';
  return d || 'dam';
}
// تفكيك الكلمة إلى حروفها (بَـ + ا + ب = باب)
export function decomp(txt) {
  const g = splitLetters(txt);
  if (g.length < 2) return '';
  return g.map((x) => esc(x)).join(' + ') + ' = ' + esc(txt);
}

// نطق لاتيني تقريبي للكلمة المشكّلة
const TR = { 'ا': 'ā', 'أ': 'a', 'إ': 'i', 'آ': 'ā', 'ء': 'ʾ', 'ؤ': 'ʾ', 'ئ': 'ʾ', 'ب': 'b', 'ت': 't', 'ة': 'h', 'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ى': 'ā' };
const VOW = { 'َ': 'a', 'ُ': 'u', 'ِ': 'i', 'ً': 'an', 'ٌ': 'un', 'ٍ': 'in', 'ٰ': 'ā' };
export function translit(txt) {
  const chars = [...txt]; let out = '', prevFat = false, prevTanFat = false;
  for (let k = 0; k < chars.length; k++) {
    const ch = chars[k];
    if (/\s/.test(ch)) { out += ' '; prevFat = prevTanFat = false; continue; }
    let marks = '';
    while (k + 1 < chars.length && MARKS.test(chars[k + 1])) { marks += chars[k + 1]; k++; }
    if (ch === 'ا' || ch === 'ى') { // ألف المدّ أو ألف التنوين الصامتة
      if (prevTanFat) { prevFat = prevTanFat = false; continue; }
      if (prevFat && out.endsWith('a')) { out = out.slice(0, -1) + 'ā'; } else { out += 'ā'; }
      prevFat = prevTanFat = false; continue;
    }
    let c = TR[ch] ?? '';
    if (ch === 'و' && !/[َُِ]/.test(marks)) c = 'ū';
    else if (ch === 'ي' && !/[َُِ]/.test(marks)) c = 'ī';
    if (marks.includes(SHADDA)) c += c;
    let v = ''; for (const m of marks) if (VOW[m]) v = VOW[m];
    out += c + v;
    prevFat = marks.includes('َ'); prevTanFat = marks.includes('ً');
  }
  out = out.trim();
  return out ? out.charAt(0).toUpperCase() + out.slice(1) : '';
}

// ---------------------------------------------------------------- النطق بصوت عربي + موجة
export function speakAr(text, { rate = 0.85, onstart, onend } = {}) {
  if (!text || !window.speechSynthesis) { onend?.(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'ar-SA'; u.rate = rate;
  const v = speechSynthesis.getVoices().find((x) => x.lang?.startsWith('ar')); if (v) u.voice = v;
  u.onstart = () => onstart?.(); u.onend = () => onend?.(); u.onerror = () => onend?.();
  speechSynthesis.speak(u);
}

// ---------------------------------------------------------------- تحليل جسم الدرس
// يفصل المادة العلمية (شرح) عن مجموعات الأمثلة (عنوان + كلمات)، بشكل عام لأي درس.
const SEP = /\s[–—/]\s|،/; // فواصل الأمثلة: شرطة، شرطة طويلة، شَرطة مائلة، فاصلة
const CUE = /^(كلمات فيها|كلمات على|كلمات للتدريب على السطر|كلمات للتدريب|كلمات للقراءة السريعة|كلمات أخرى|وكلمات أخرى|أمثلة على|أمثلة بالأنواع الثلاثة|أمثلة أخرى|أمثلة|كلمات|جمل للتدريب|جمل|وأمثلة قمرية|أمثلة شمسية)\s*/;
const clean = (w) => w.replace(/\([^)]*\)/g, '').replace(/[«».…؟!]/g, '').replace(/ـ+/g, '').trim();
const isWord = (w) => !!w && /[ء-ي]/.test(w) && w.split(/\s+/).length <= 2 && w.replace(/\s/g, '').length <= 14;
const letterCount = (w) => [...w].filter((c) => /[ء-ي]/.test(c)).length;

export function parseLesson(body, { letters = false } = {}) {
  const lines = String(body || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const intro = [], groups = [];
  for (const line of lines) {
    let label = '', rest = line;
    const m = line.match(/^(.{2,42}?)\s*[:：]\s*(.+)$/);
    if (m) { label = m[1].replace(/[«».]/g, '').trim(); rest = m[2]; }
    const toks = rest.split(SEP).map(clean).filter(isWord);
    const singles = line.split(/\s+/).map(clean).filter((t) => /^[ء-ي]$/.test(t));
    if (toks.length >= 3) {
      let lab = (label || '').replace(CUE, '').trim();
      if (!lab || lab.length > 32) lab = label && label.length <= 20 ? label : 'أمثلة';
      const kind = toks.every((t) => letterCount(t) <= 1) ? 'letter' : 'word';
      groups.push({ label: lab, words: toks.slice(0, 24), kind });
    } else if (singles.length >= 8) {
      groups.push({ label: 'حروف الهجاء', words: singles, kind: 'letter' });
    } else {
      intro.push(line.replace(/\s+/g, ' '));
    }
  }
  // درس حروف بلا مجموعات واضحة: استخدم أول سطر فيه حروف مفردة
  if (letters && !groups.some((g) => g.kind === 'letter') && groups.length === 0 && intro.length) {
    const first = intro[0].split(/\s+/).map(clean).filter((t) => /^[ء-ي]$/.test(t));
    if (first.length >= 3) groups.push({ label: 'حروف', words: first, kind: 'letter' });
  }
  return { intro, groups };
}
