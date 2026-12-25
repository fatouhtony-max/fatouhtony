// ================================================================
// لوحة تحكم سينمائي مشتركة لجميع الوحدات (الحروف، اللام، المدود، التنوين)
// - تحكم يدوي افتراضي 100% + زر تبديل (يدوي 🖐️ / تلقائي ⏱️).
// - أسهم جانبية بارزة (السابق ➔ يمين · التالي ➔ يسار) + لوحة مفاتيح.
// - لوحة تخصيص: حجم المربع، حجم الحرف، لون الحرف، لون المربع، خلفية المسرح.
// - حفظ كل الإعدادات في localStorage + زر إعادة الضبط الافتراضي.
// الاستخدام في كل وحدة:
//   markup داخل المسرح: CC.arrowsHTML() + CC.panelHTML()  (وزر CC.autoBtn() في الشريط)
//   بعد كل رسم: CC.applyVars(overlayEl)
//   في موزّع الأحداث: if (CC.handle(action, ctx)) return;  حيث
//     ctx = { overlay, onNav(dir), redraw(), interval }
//   عند الإغلاق: CC.stopAuto()
// ================================================================
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

const KEY = 'cinema_prefs_v1';
const LETTER_SW = [['#FBBF24', 'أصفر'], ['#38BDF8', 'سماوي'], ['#34D399', 'أخضر'], ['#F43F5E', 'أحمر'], ['#FB923C', 'برتقالي']];
const CARDBG_SW = [['#0e1830', 'كحلي'], ['#1e1b4b', 'بنفسجي ليلي'], ['#111827', 'فحمي'], ['#0f3b3a', 'بترولي'], ['rgba(255,255,255,.08)', 'زجاجي']];
const STAGE_SW = [['night', 'ليلي هادئ'], ['gold', 'ذهبي دافئ'], ['twilight', 'شفق متدرّج']];
// أسماء أصناف الإضاءة تختلف بين سينما الحروف ومشغّل المشاهد
const STAGE_CLASS = {
  huruf: { night: 'light-night-calm', gold: 'light-warm-gold', twilight: 'light-twilight' },
  scene: { night: 'light-night', gold: 'light-gold', twilight: 'light-twilight' },
};
const ALL_LIGHT = ['light-night', 'light-gold', 'light-twilight', 'light-night-calm', 'light-warm-gold'];

function defaults() { return { manual: true, cardScale: 1, glyphScale: 1, letter: '', cardBg: '', stage: '' }; }

export const CC = {
  _open: false, _timer: null, _ov: null, _inp: false, prefs: null,
  get() { if (!this.prefs) { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); this.prefs = (s && typeof s === 'object') ? { ...defaults(), ...s } : defaults(); } catch { this.prefs = defaults(); } } return this.prefs; },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.prefs)); } catch { /* تجاهل */ } },

  // ---- تطبيق المتغيّرات على مسرح السينما ----
  applyVars(ov) {
    if (!ov) return; this._ov = ov; this.ensureInput();
    const p = this.get();
    ov.style.setProperty('--cin-card-scale', p.cardScale);
    ov.style.setProperty('--cin-glyph-scale', p.glyphScale);
    ov.classList.toggle('cin-has-letter', !!p.letter);
    ov.classList.toggle('cin-has-cardbg', !!p.cardBg);
    if (p.letter) ov.style.setProperty('--cin-letter', p.letter); else ov.style.removeProperty('--cin-letter');
    if (p.cardBg) ov.style.setProperty('--cin-card-bg', p.cardBg); else ov.style.removeProperty('--cin-card-bg');
    // خلفية المسرح
    const kind = ov.id === 'hz-cine' ? 'huruf' : 'scene';
    ov.classList.remove('cin-stage-custom');
    ov.style.removeProperty('--cin-stage');
    if (p.stage) {
      ALL_LIGHT.forEach((c) => ov.classList.remove(c));
      if (p.stage[0] === '#' || p.stage.startsWith('rgb')) { ov.classList.add('cin-stage-custom'); ov.style.setProperty('--cin-stage', p.stage); }
      else { ov.classList.add(STAGE_CLASS[kind][p.stage] || STAGE_CLASS[kind].night); }
    }
  },

  // ---- عناصر الواجهة ----
  arrowsHTML() {
    return `<button class="cin-arrow prev" data-cc="nav-prev" title="السابق (→)" aria-label="السابق">﹥</button>
      <button class="cin-arrow next" data-cc="nav-next" title="التالي (←)" aria-label="التالي">﹤</button>`;
  },
  autoBtn() { const p = this.get(); return `<button class="luc-b hzc-b cin-automode" data-cc="automode" title="تبديل التقليب">${p.manual ? '🖐️ تقليب يدوي' : '⏱️ تشغيل تلقائي'}</button>`; },
  // إغلاق لوحة التخصيص عند النقر خارجها
  ensureOutside() {
    if (this._out) return; this._out = true;
    document.addEventListener('pointerdown', (e) => {
      if (!this._open) return;
      if (e.target.closest('.cin-panel')) return;      // نقرٌ داخل اللوحة
      if (e.target.closest('[data-cc="gear"]')) return; // زرُّ الترس يتكفّل بالتبديل
      this._open = false;
      const panel = document.querySelector('.cin-panel.open');
      if (panel) panel.classList.remove('open');
    });
  },
  panelHTML() {
    this.ensureOutside();
    const p = this.get();
    const sw = (pre, cur, list) => list.map(([v, n]) => `<button class="cinp-sw${cur === v ? ' on' : ''}" style="background:${v}" data-cc="${pre}:${v}" title="${esc(n)}" aria-label="${esc(n)}"></button>`).join('')
      + `<button class="cinp-def${!cur ? ' on' : ''}" data-cc="${pre}:def">افتراضي</button>`;
    return `<button class="cin-gear" data-cc="gear" title="تخصيص السينما ⚙️" aria-label="تخصيص">⚙️</button>
    <div class="cin-panel${this._open ? ' open' : ''}">
      <div class="cinp-h">🎛️ تخصيص السينما<button class="cinp-x" data-cc="gear" title="إغلاق">✕</button></div>
      <div class="cinp-sec"><label>التقليب</label>
        <button class="cinp-toggle${p.manual ? ' on' : ''}" data-cc="automode">${p.manual ? '🖐️ يدوي (مفعّل)' : '⏱️ تلقائي'}</button></div>
      <div class="cinp-sec"><label>حجم المربع <span>${Math.round(p.cardScale * 100)}٪</span></label>
        <input type="range" class="cin-slider" data-cc-range="cardScale" min="50" max="120" value="${Math.round(p.cardScale * 100)}"></div>
      <div class="cinp-sec"><label>حجم الحرف <span>${Math.round(p.glyphScale * 100)}٪</span></label>
        <input type="range" class="cin-slider" data-cc-range="glyphScale" min="60" max="260" value="${Math.round(p.glyphScale * 100)}"></div>
      <div class="cinp-sec"><label>لون الحرف</label><div class="cinp-sw-row">${sw('letter', p.letter, LETTER_SW)}
        <label class="cinp-custom">🎨<input type="color" data-cc-color="letter" value="${p.letter && p.letter[0] === '#' ? p.letter : '#FBBF24'}"></label></div></div>
      <div class="cinp-sec"><label>لون المربع</label><div class="cinp-sw-row">${sw('cardbg', p.cardBg, CARDBG_SW)}
        <label class="cinp-custom">🎨<input type="color" data-cc-color="cardBg" value="${p.cardBg && p.cardBg[0] === '#' ? p.cardBg : '#0e1830'}"></label></div></div>
      <div class="cinp-sec"><label>خلفية المسرح</label><div class="cinp-sw-row">${STAGE_SW.map(([v, n]) => `<button class="cinp-stage${p.stage === v ? ' on' : ''}" data-cc="stage:${v}">${esc(n)}</button>`).join('')}
        <label class="cinp-custom">🎨<input type="color" data-cc-color="stage" value="${p.stage && p.stage[0] === '#' ? p.stage : '#0b1020'}"></label>
        <button class="cinp-def${!p.stage ? ' on' : ''}" data-cc="stage:def">افتراضي</button></div></div>
      <button class="cinp-reset" data-cc="cin-reset">↩️ إعادة الضبط الافتراضي</button>
    </div>`;
  },

  // ---- التشغيل التلقائي ----
  startAuto(onNav, interval) { this.stopAuto(); this._timer = setInterval(() => { try { onNav(1); } catch { /* تجاهل */ } }, interval || 5000); },
  stopAuto() { if (this._timer) { clearInterval(this._timer); this._timer = null; } },

  // ---- موزّع الأحداث المشترك ----
  handle(a, ctx) {
    if (!a) return false; const p = this.get();
    if (a === 'gear') { this._open = !this._open; ctx.redraw(); return true; }
    if (a === 'automode') { p.manual = !p.manual; this.save(); if (p.manual) this.stopAuto(); else this.startAuto(ctx.onNav, ctx.interval); ctx.redraw(); return true; }
    if (a === 'nav-prev') { ctx.onNav(-1); return true; }
    if (a === 'nav-next') { ctx.onNav(1); return true; }
    if (a === 'cin-reset') { this.prefs = defaults(); this.save(); this.stopAuto(); if (this._ov) this.applyVars(this._ov); ctx.redraw(); return true; }
    if (a.startsWith('letter:')) { const v = a.slice(7); p.letter = v === 'def' ? '' : v; this.save(); ctx.redraw(); return true; }
    if (a.startsWith('cardbg:')) { const v = a.slice(7); p.cardBg = v === 'def' ? '' : v; this.save(); ctx.redraw(); return true; }
    if (a.startsWith('stage:')) { const v = a.slice(6); p.stage = v === 'def' ? '' : v; this.save(); ctx.redraw(); return true; }
    return false;
  },

  // الوضع الغامر: إظهار/إخفاء الشريطين العلوي والسفلي تلقائيًا عند حافتي الشاشة
  immersiveBars(ov) {
    if (!ov || ov._bars) return; ov._bars = true;
    const TOP = 90, BOT = 100;
    const onMove = (e) => {
      const y = e.clientY, h = window.innerHeight;
      if (!ov._pinTop) ov.classList.toggle('cin-top-show', y < TOP);
      if (!ov._pinBot) ov.classList.toggle('cin-bottom-show', y > h - BOT);
    };
    ov.addEventListener('pointermove', onMove);
    ov.addEventListener('pointerleave', () => { if (!ov._pinTop) ov.classList.remove('cin-top-show'); if (!ov._pinBot) ov.classList.remove('cin-bottom-show'); });
    ov.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; const y = e.clientY, h = window.innerHeight; if (y < TOP) ov.classList.toggle('cin-top-show'); else if (y > h - BOT) ov.classList.toggle('cin-bottom-show'); });
    // لمحة ترحيبية ثم إخفاء
    ov.classList.add('cin-top-show', 'cin-bottom-show');
    setTimeout(() => { if (!ov._pinTop) ov.classList.remove('cin-top-show'); if (!ov._pinBot) ov.classList.remove('cin-bottom-show'); }, 2800);
  },
  // تثبيت/فكّ الشريط من المقبض (يعمل باللمس والفأرة)
  pinBar(ov, which) {
    if (!ov) return;
    if (which === 'top') { ov._pinTop = !ov._pinTop; ov.classList.toggle('cin-top-show', ov._pinTop); }
    else { ov._pinBot = !ov._pinBot; ov.classList.toggle('cin-bottom-show', ov._pinBot); }
  },

  // مستمع تمرير/لون حيّ (مرّة واحدة) — تحديث فوري دون إعادة رسم كامل
  ensureInput() {
    if (this._inp) return; this._inp = true;
    document.addEventListener('input', (e) => {
      const r = e.target.closest('[data-cc-range]'); if (r) { const k = r.dataset.ccRange; this.get()[k] = (+r.value) / 100; this.save(); if (this._ov) this.applyVars(this._ov); const lab = r.parentElement.querySelector('label span'); if (lab) lab.textContent = r.value + '٪'; return; }
      const c = e.target.closest('[data-cc-color]'); if (c) { const k = c.dataset.ccColor; this.get()[k] = c.value; this.save(); if (this._ov) this.applyVars(this._ov); return; }
    });
  },
};
