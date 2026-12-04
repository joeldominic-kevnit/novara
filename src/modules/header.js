/**
 * Header: transparent over the opening imagery, refined solid bar once the
 * first section has scrolled away. Plus the accessible mobile drawer.
 */
import { t } from '../lib/i18n.js';

export function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  /* ---- solid-on-scroll ------------------------------------------------ */
  const first = document.querySelector('main > :first-child');
  let ticking = false;
  const update = () => {
    ticking = false;
    const limit = first ? first.getBoundingClientRect().bottom - header.offsetHeight - 1 : 80 - window.scrollY;
    header.classList.toggle('is-solid', limit <= 0);
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();

  /* ---- mobile drawer --------------------------------------------------- */
  const toggle = header.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-mobile-nav]');
  if (!toggle || !drawer) return;

  drawer.setAttribute('inert', '');
  let lastFocus = null;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? t('Close menu', 'إغلاق القائمة') : t('Menu', 'القائمة');
    drawer.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    if (open) {
      drawer.removeAttribute('inert');
      lastFocus = document.activeElement;
      drawer.querySelector('a')?.focus({ preventScroll: true });
    } else {
      drawer.setAttribute('inert', '');
      if (lastFocus && drawer.contains(document.activeElement)) toggle.focus();
    }
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  drawer.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false);
    // keep Tab focus within header toggle + drawer while open
    if (e.key === 'Tab' && drawer.classList.contains('is-open')) {
      const items = [toggle, ...drawer.querySelectorAll('a, button')];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items.at(-1).focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });
  window.matchMedia('(min-width: 1200px)').addEventListener('change', (m) => m.matches && setOpen(false));
}
