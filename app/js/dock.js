// شريط المهام الدائري كما في المنصة الأصلية: أزرار دائرية عائمة تتغيّر حسب الصفحة والدور،
// وتنطوي في زر واحد. setDock(items) تستدعيها كل صفحة بقائمة مهامها.
import { ico, toAr, esc } from './ui.js';
import { lookPanel, placeLook } from './look.js';

let open = true;
try { const v = localStorage.getItem('imt_dock'); if (v === '0' || (v === null && innerWidth < 760)) open = false; } catch { /* لا شيء */ }
let items = [], current = '';

function item(o) {
  const cls = `dk ${o.on ? 'on' : ''} ${o.hot ? 'hot' : ''}`;
  const dot = o.n ? `<span class="dot">${toAr(o.n)}</span>` : '';
  if (o.href) return `<a class="${cls}" href="${esc(o.href)}" ${o.ext ? 'target="_blank" rel="noopener"' : o.anchor && location.pathname === '/' ? '' : 'data-link'} data-tip="${esc(o.tip)}" aria-label="${esc(o.tip)}"${o.on ? ' aria-current="page"' : ''}>${o.svg || ico(o.ic)}${dot}</a>`;
  return `<button class="${cls}" data-dock="${esc(o.act)}" data-tip="${esc(o.tip)}" aria-label="${esc(o.tip)}">${ico(o.ic)}${dot}</button>`;
}
function render() {
  let el = document.getElementById('dock');
  if (!el) { el = document.createElement('nav'); el.id = 'dock'; el.setAttribute('aria-label', 'المهام'); document.body.appendChild(el); }
  el.className = 'dock' + (open ? ' open' : '');
  document.documentElement.classList.add('dockon');
  el.innerHTML = `<button class="dk tog" data-dock="toggle" data-tip="${open ? 'إخفاء المهام' : 'إظهار المهام' + (current ? ' — ' + esc(current) : '')}" aria-expanded="${open}" aria-label="المهام">${open ? '<span style="font-size:22px;line-height:1">×</span>' : ico('grid')}</button><div class="dks">${items.map(item).join('')}</div>`;
  setTimeout(placeLook, 0);
}
export function setDock(list, cur = '') {
  items = [...list, { act: 'look', tip: 'الخط والمظهر', ic: 'type' }];
  current = cur;
  render();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-dock]');
  if (b) {
    if (b.dataset.dock === 'toggle') { open = !open; try { localStorage.setItem('imt_dock', open ? '1' : '0'); } catch { /* لا شيء */ } if (!open) document.getElementById('lookp')?.remove(); render(); }
    if (b.dataset.dock === 'look') lookPanel();
    return;
  }
  // على الجوال: الضغط خارج الشريط يطويه
  if (open && innerWidth < 760 && !e.target.closest('#dock') && !e.target.closest('#lookp')) {
    open = false; document.getElementById('lookp')?.remove(); render();
  }
});
