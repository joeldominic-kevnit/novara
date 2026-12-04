/**
 * Simple, accessible filter chips (Properties & Insights pages).
 *   <div data-filter="group">  <button data-value="all|dubai|…" aria-pressed>
 *   items: <article data-tags="dubai residential">
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { t } from '../lib/i18n.js';

export function initFilters() {
  document.querySelectorAll('[data-filter]').forEach((bar) => {
    const target = document.querySelector(bar.dataset.filter);
    if (!target) return;
    const items = [...target.querySelectorAll('[data-tags]')];
    const status = bar.parentElement.querySelector('[data-filter-status]');

    const apply = (value) => {
      let shown = 0;
      items.forEach((item) => {
        const match = value === 'all' || item.dataset.tags.split(' ').includes(value);
        item.hidden = !match;
        if (match) {
          shown++;
          item.style.opacity = '';
          item.style.transform = '';
        }
      });
      bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === value)));
      if (status) status.textContent = t(`${shown} ${shown === 1 ? 'item' : 'items'} shown`, `عدد العناصر المعروضة: ${shown}`);
      ScrollTrigger.refresh();
    };

    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-value]');
      if (btn) apply(btn.dataset.value);
    });

    // Deep links such as /properties/#villas pre-select a filter.
    const fromHash = location.hash.slice(1);
    if (fromHash && bar.querySelector(`[data-value="${CSS.escape(fromHash)}"]`)) apply(fromHash);
  });
}
