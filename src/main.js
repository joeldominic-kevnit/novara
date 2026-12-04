/**
 * Novara — site entry.
 * The homepage intro is loaded on demand so inner pages stay light; every
 * other ScrollTrigger is created *after* the intro pin so positions include
 * its spacer.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initHeader } from './modules/header.js';
import { initMotion } from './modules/motion.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

// Lets the inline head guard know the app booted (see index.html).
window.__novaraBoot = true;

const root = document.documentElement;
const hasIntro = !!document.querySelector('[data-intro]');

async function boot() {
  initHeader();

  // Remember the visitor's language choice (read by the inline script in <head>).
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('[data-lang-switch]');
    if (!link) return;
    try { localStorage.setItem('novara-lang', link.dataset.langSwitch); } catch { /* private mode */ }
  });

  // Guided assistant: code loads on first open, so pages stay light.
  const assistantToggle = document.querySelector('[data-assistant-toggle]');
  assistantToggle?.addEventListener(
    'click',
    async () => {
      const { openAssistant } = await import('./modules/assistant.js');
      openAssistant();
    },
    { once: true },
  );

  if (hasIntro) {
    try {
      const { initIntro } = await import('./modules/intro.js');
      initIntro();
    } catch (err) {
      // Never let the cinematic layer block the website.
      console.warn('[novara] intro unavailable, showing static entrance', err);
      root.classList.remove('intro-play');
      root.classList.add('intro-static');
    }
  }

  initMotion();

  if (document.querySelector('[data-enquiry-form]')) {
    const { initEnquiryForm } = await import('./modules/enquiry-form.js');
    initEnquiryForm();
  }
  if (document.querySelector('[data-filter]')) {
    const { initFilters } = await import('./modules/filters.js');
    initFilters();
  }
}

boot();
