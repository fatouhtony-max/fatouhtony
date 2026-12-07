// عرض الاختبار وجمع الإجابات. التصحيح يتم في الخادم (submit_attempt)،
// والورقة القادمة من quiz_paper لا تحوي الإجابات الصحيحة.
import { $, esc, ico, toAr, toast, errMsg } from './ui.js';

const TYPE_AR = { mcq: 'اختر الإجابة', tf: 'صح أم خطأ', fill: 'أكمل الفراغ', order: 'رتّب الكلمات', match: 'صِل' };

export function quizView(p, canSubmit) {
  const qs = p.questions.map((q, i) => {
    let body = '';
    if (q.t === 'mcq') {
      body = `<div class="opts">${q.o.map((o, k) => `<label class="opt"><input type="radio" name="q${i}" value="${k}"><span>${esc(o)}</span></label>`).join('')}</div>`;
    } else if (q.t === 'tf') {
      body = `<div class="opts tf"><label class="opt"><input type="radio" name="q${i}" value="true"><span>صح ✓</span></label><label class="opt"><input type="radio" name="q${i}" value="false"><span>خطأ ✗</span></label></div>`;
    } else if (q.t === 'fill') {
      body = `<input name="q${i}" autocomplete="off" aria-label="الإجابة">`;
    } else if (q.t === 'order') {
      body = `<div class="ordpick" data-q="${i}"><div class="ordline" aria-live="polite"></div><div class="ordbank">${q.w.map((x) => `<button type="button" class="chip" data-i="${x.i}">${esc(x.w)}</button>`).join('')}</div><button type="button" class="btn sm ghost ordreset">إعادة الترتيب</button></div>`;
    } else if (q.t === 'match') {
      body = `<div class="matchgrid">${q.left.map((l, k) => `<label class="mrow"><span>${esc(l)}</span><select name="q${i}_${k}"><option value="">اختر…</option>${q.right.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}</select></label>`).join('')}</div>`;
    }
    return `<fieldset class="qcard" data-i="${i}"><legend><span class="qn">${i + 1}</span> <small>${TYPE_AR[q.t] || ''}</small></legend><p class="qq">${esc(q.q)}</p>${body}<div class="qfb" aria-live="polite"></div></fieldset>`;
  }).join('');
  return `<form class="card quizform" id="quizf"><h1>${esc(p.title)}</h1>${p.passage ? `<div class="passage">${esc(p.passage)}</div>` : ''}${qs}
  <div class="err" id="qerr" role="alert"></div>
  ${canSubmit ? `<button class="btn gold wide" id="qsend">${ico('check')} تسليم الإجابات</button>` : '<p class="mut center">معاينة للكادر: التسليم والتصحيح للطلاب فقط.</p>'}
  <div id="qres" aria-live="polite"></div></form>`;
}

export function bindQuiz(root, p, submit) {
  const form = $('#quizf', root);
  // الترتيب: الضغط على الكلمة ينقلها إلى السطر بالترتيب
  root.querySelectorAll('.ordpick').forEach((box) => {
    const line = $('.ordline', box);
    box.querySelectorAll('.ordbank .chip').forEach((c) => (c.onclick = () => { line.appendChild(c); }));
    $('.ordreset', box).onclick = () => line.querySelectorAll('.chip').forEach((c) => $('.ordbank', box).appendChild(c));
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    const answers = p.questions.map((q, i) => {
      if (q.t === 'mcq') { const v = form.querySelector(`[name=q${i}]:checked`); return v ? Number(v.value) : null; }
      if (q.t === 'tf') { const v = form.querySelector(`[name=q${i}]:checked`); return v ? v.value === 'true' : null; }
      if (q.t === 'fill') return form.querySelector(`[name=q${i}]`).value || null;
      if (q.t === 'order') { const c = [...form.querySelectorAll(`.ordpick[data-q="${i}"] .ordline .chip`)]; return c.length ? c.map((x) => Number(x.dataset.i)) : null; }
      if (q.t === 'match') { const o = {}; q.left.forEach((_, k) => { o[k] = form.querySelector(`[name=q${i}_${k}]`).value; }); return o; }
      return null;
    });
    const missing = answers.filter((a) => a === null || a === '').length;
    if (missing && !form.dataset.confirm) {
      form.dataset.confirm = '1';
      $('#qerr', root).textContent = `لم تُجب عن ${toAr(missing)} سؤال. اضغط «تسليم» مرة أخرى للتسليم على أي حال.`;
      return;
    }
    const btn = $('#qsend', root); btn.disabled = true;
    try {
      const r = await submit(answers);
      $('#qerr', root).textContent = '';
      r.per.forEach((x, i) => {
        const card = form.querySelector(`.qcard[data-i="${i}"]`);
        card.classList.add(x.ok ? 'right' : 'wrong');
        card.querySelector('.qfb').innerHTML = x.ok ? '✓ إجابة صحيحة' : `✗ الإجابة الصحيحة: <b>${esc(x.right)}</b>`;
      });
      form.querySelectorAll('input,select,.chip,.ordreset').forEach((x) => (x.disabled = true));
      btn.remove();
      $('#qres', root).innerHTML = `<div class="result"><b>${r.score} من ${r.total}</b><span>${r.pct}%</span><p>${r.pct >= 90 ? 'ممتاز! أحسنت 🌟' : r.pct >= 50 ? 'أحسنت! استمر في التقدم' : 'لا تستسلم، المحاولة القادمة أفضل'}</p></div>`;
      $('#qres', root).scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast('تم تسليم الاختبار');
    } catch (err) {
      btn.disabled = false;
      $('#qerr', root).textContent = errMsg(err);
    }
  };
}
