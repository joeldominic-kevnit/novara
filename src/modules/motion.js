/**
 * Restrained, purposeful motion for the rest of the site.
 * Everything here is skipped under prefers-reduced-motion (content is
 * rendered visible by CSS in that case).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initMotion() {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    /* ---- text & block reveals (batched for natural staggering) -------- */
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length) gsap.set(reveals, { opacity: 0, y: 28 });
    if (reveals.length) ScrollTrigger.batch(reveals, {
      start: 'top 88%',
      once: true,
      onEnter: (els) =>
        gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09, overwrite: true }),
    });

    /* ---- staggered children (service cards, lists, card rows) --------- */
    document.querySelectorAll('[data-stagger]').forEach((group) => {
      const items = group.children;
      gsap.set(items, { opacity: 0, y: 36 });
      ScrollTrigger.create({
        trigger: group,
        start: 'top 85%',
        once: true,
        onEnter: () =>
          gsap.to(items, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1 }),
      });
    });

    /* ---- architectural image reveals (clip + settle) ------------------ */
    document.querySelectorAll('.reveal-clip').forEach((frame) => {
      const img = frame.querySelector('img');
      const parallax = frame.hasAttribute('data-parallax');
      gsap.fromTo(frame, { clipPath: 'inset(12% 0% 12% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.5,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: frame, start: 'top 85%', once: true },
      });
      if (img) {
        gsap.fromTo(img, { scale: parallax ? 1.3 : 1.14 }, {
          scale: parallax ? 1.14 : 1,
          duration: 1.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: frame, start: 'top 85%', once: true },
        });
      }
    });

    /* ---- gentle parallax -------------------------------------------- */
    document.querySelectorAll('[data-parallax] img').forEach((img) => {
      gsap.fromTo(img, { yPercent: -5 }, {
        yPercent: 5,
        ease: 'none',
        scrollTrigger: { trigger: img.closest('[data-parallax]'), start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    document.querySelectorAll('[data-parallax-inner]').forEach((layer) => {
      gsap.set(layer, { scale: 1.12 });
      gsap.fromTo(layer, { yPercent: -4 }, {
        yPercent: 4,
        ease: 'none',
        scrollTrigger: { trigger: layer.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    /* ---- inner-page hero: settle the image, stagger the copy ---------- */
    const pageHero = document.querySelector('.page-hero');
    if (pageHero) {
      const img = pageHero.querySelector('.page-hero__media img');
      const items = pageHero.querySelectorAll('[data-hero-in]');
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (img) tl.fromTo(img, { scale: 1.1 }, { scale: 1, duration: 2.4 }, 0);
      if (items.length) tl.fromTo(items, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.12 }, 0.2);
      if (img) {
        gsap.to(img, {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: pageHero, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
    }

    /* ---- process timeline draws as you read it ------------------------ */
    const process = document.querySelector('[data-process]');
    if (process) {
      const track = process.querySelector('.process__track span');
      gsap.fromTo(track, { '--p': 0 }, {
        '--p': 1,
        ease: 'none',
        scrollTrigger: { trigger: process, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 },
      });
    }
  });

  /* ---- smooth in-page anchors (respects reduced motion via CSS) -------- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('novara:intro-skip', { detail: { keepScroll: true } }));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    history.pushState(null, '', `#${id}`);
  });

  // Images that finish loading late can shift trigger positions.
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
