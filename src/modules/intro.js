/**
 * ───────────────────────────────────────────────────────────────────────────
 *  THE GRAND DOORS OF NOVARA — cinematic entrance
 * ───────────────────────────────────────────────────────────────────────────
 *
 *  The visitor arrives at the closed doors. Their first intent to move on —
 *  a scroll, swipe, click/tap, or Enter / Space / ↓ — opens the doors: the
 *  door-to-Dubai film plays once, start to finish, and the sequence lands on
 *  the homepage hero. Page scrolling is held only while the film plays.
 *
 *  A GSAP timeline expressed in film-seconds choreographs the layers around
 *  the film and is locked to video.currentTime every frame, so the overlays
 *  stay in sync even if playback stutters:
 *
 *    0.0–1.2 s   Anticipation   camera push-in, light gathers at the seam
 *    1.2–2.6 s   First opening  golden daylight, doors part
 *    2.6–6.0 s   Dubai reveal   Burj Khalifa emerges, camera eases back
 *    6.0–10 s    Full reveal    wide aerial composition settles
 *    then        Landing        film hands off to its pixel-identical final
 *                               frame; shade, navigation and hero copy arrive
 *
 *  The session remembers the intro so it never forces a replay; the footer's
 *  “Replay Experience” re-runs it with ?replay=1. If the video cannot play
 *  (no H.264, data-saver, autoplay blocked, network failure) the same
 *  timeline crossfades through colour-matched stills from the film instead.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { t } from '../lib/i18n.js';

const STORAGE_KEY = 'novara:intro';
const BASE = '/assets/novara/intro/';
const VIDEO = { landscape: `${BASE}intro-landscape.mp4`, portrait: `${BASE}intro-portrait.mp4` };
const FILM_END = 10;
/** The film plays a touch faster than real time once the visitor enters. */
const PLAYBACK_RATE = 1.4;

/** colour-matched stills (fallback path); times in film seconds */
const STILLS = [
  ['frame-00-closed', 0],
  ['frame-01-seam', 1.25],
  ['frame-02-ajar', 2.3],
  ['frame-03-reveal', 3.6],
  ['frame-04-open', 5.0],
  ['frame-05-wide', 6.6],
  ['frame-06-aerial', 9.95],
];

const portraitQuery = window.matchMedia('(max-aspect-ratio: 9/10)');
const markSeen = () => {
  try { sessionStorage.setItem(STORAGE_KEY, 'seen'); } catch { /* private mode */ }
};

export function initIntro() {
  const root = document.documentElement;
  const section = document.querySelector('[data-intro]');
  if (!section) return;

  // Clean the replay flag from the address bar (keeps refreshes natural).
  if (/[?&]replay\b/.test(location.search)) {
    history.replaceState(null, '', location.pathname + location.hash);
  }
  if (!root.classList.contains('intro-play')) return;

  const $ = (s) => section.querySelector(s);
  const header = document.querySelector('[data-header]');
  const camera = $('[data-intro-camera]');
  const film = $('[data-intro-film]');
  const video = $('[data-intro-video]');
  const framesBox = $('[data-intro-frames]');
  const seam = $('[data-intro-seam]');
  const vignette = $('[data-intro-vignette]');
  const shade = $('[data-intro-shade]');
  const brand = $('[data-intro-brand]');
  const cue = $('[data-intro-cue]');
  const cueLabel = $('[data-intro-cue-label]');
  const skip = $('[data-intro-skip]');
  const loading = $('[data-intro-loading]');
  const hero = $('[data-hero]');
  const heroLines = section.querySelectorAll('[data-hero-line]');
  const heroItems = section.querySelectorAll('[data-hero-item]');

  /* ========================================================= scroll hold == */
  // The page stays on the doors until the sequence has landed.
  window.scrollTo(0, 0);
  root.classList.add('intro-locked');

  /* ======================================================= film source == */
  let mode = 'pending'; // 'video' | 'frames'
  let ready = false;
  let blobUrl = null;
  let frameImgs = [];
  const orientation = portraitQuery.matches ? 'portrait' : 'landscape';

  const setLoad = (v) => loading?.style.setProperty('--load', String(v));
  const doneLoading = () => loading?.classList.add('is-done');

  function useFrames(reason) {
    if (mode === 'frames') return;
    if (reason) console.info(`[novara] intro: using still-frame sequence (${reason})`);
    mode = 'frames';
    ready = false;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.hidden = true;
    const suffix = orientation === 'portrait' ? '-portrait' : '';
    framesBox.replaceChildren();
    let loaded = 0;
    frameImgs = STILLS.map(([name], i) => {
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      if (i === 0) img.style.opacity = '1';
      const tick = () => {
        loaded++;
        setLoad(loaded / STILLS.length);
        if (loaded === STILLS.length) { ready = true; doneLoading(); onReady(); }
      };
      img.onload = tick;
      img.onerror = tick;
      img.src = `${BASE}${name}${suffix}.webp`;
      framesBox.append(img);
      return img;
    });
  }

  function drawFrames(t) {
    let i = 0;
    while (i < STILLS.length - 1 && t >= STILLS[i + 1][1]) i++;
    const t0 = STILLS[i][1];
    const t1 = STILLS[i + 1]?.[1];
    const f = t1 === undefined ? 0 : (t - t0) / (t1 - t0);
    frameImgs.forEach((img, k) => {
      img.style.opacity = k <= i ? '1' : k === i + 1 ? String(f) : '0';
    });
  }

  async function loadVideo(src) {
    mode = 'video';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    // Download the whole file first so playback never stalls mid-reveal.
    let url = src;
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const total = Number(res.headers.get('content-length')) || 0;
      if (res.body && total) {
        const reader = res.body.getReader();
        const chunks = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          got += value.length;
          setLoad(got / total);
        }
        url = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
      } else {
        url = URL.createObjectURL(await res.blob());
      }
      blobUrl = url;
    } catch (err) {
      console.info('[novara] intro: streaming video directly', err);
    }
    if (mode !== 'video') return;
    video.src = url;
    video.load();
  }

  video.addEventListener('canplaythrough', () => {
    if (mode !== 'video' || ready) return;
    ready = true;
    setLoad(1);
    doneLoading();
    video.classList.add('is-ready');
    onReady();
  });
  video.addEventListener('error', () => {
    if (mode === 'video' && state !== 'landed') useFrames('video error');
  });

  const canPlayMp4 = !!video.canPlayType && video.canPlayType('video/mp4; codecs="avc1.640028"') !== '';
  const saveData = navigator.connection?.saveData === true;
  if (!canPlayMp4) useFrames('no H.264 support');
  else if (saveData) useFrames('data saver');
  else {
    loadVideo(VIDEO[orientation]);
    setTimeout(() => { if (mode === 'video' && !ready) useFrames('slow video'); }, 15000);
  }

  /* ================================================ choreography (s) == */
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  tl.fromTo(camera, { scale: 1 }, { scale: 1.05, duration: 1.2, ease: 'sine.inOut' }, 0)
    .fromTo(seam, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'sine.in' }, 0.1)
    .to(seam, { opacity: 0, duration: 1.2, ease: 'sine.out' }, 1.4)
    .to(brand, { autoAlpha: 0, y: -12, duration: 0.8 }, 1.8)
    .to(camera, { scale: 1, duration: 4.8, ease: 'sine.inOut' }, 1.2)
    .to(vignette, { opacity: 0, duration: 3 }, 3)
    .to(skip, { autoAlpha: 0, duration: 0.5 }, 8.8)
    .to({}, { duration: 0.001 }, FILM_END - 0.001);

  /* ============================================================ state == */
  let state = 'waiting'; // 'waiting' | 'opening' | 'playing' | 'landing' | 'landed'
  let focusHeroOnFinish = false;
  let raf = 0;

  function open() {
    if (state !== 'waiting') return;
    state = 'opening';
    gsap.to(cue, { autoAlpha: 0, y: 14, duration: 0.5, ease: 'power2.out' });
    if (ready) play();
    else if (cueLabel) {
      // Film still downloading: acknowledge the intent, start as soon as ready.
      cueLabel.textContent = t('Opening…', 'جارٍ الفتح…');
      gsap.to(cue, { autoAlpha: 1, y: 0, duration: 0.4, delay: 0.5 });
    }
  }

  function onReady() {
    if (state === 'opening') play();
  }

  function play() {
    if (state !== 'opening') return;
    state = 'playing';
    gsap.to(cue, { autoAlpha: 0, duration: 0.3 });

    if (mode === 'video') {
      video.currentTime = 0;
      video.playbackRate = PLAYBACK_RATE;
      const p = video.play();
      if (p && p.catch) {
        p.catch(() => {
          // Autoplay refused (e.g. iOS Low Power Mode) → still-frame sequence.
          state = 'opening';
          useFrames('playback blocked');
        });
      }
      const sync = () => {
        if (state !== 'playing' || mode !== 'video') return;
        tl.time(Math.min(video.currentTime, FILM_END));
        raf = requestAnimationFrame(sync);
      };
      raf = requestAnimationFrame(sync);
      video.addEventListener('ended', land, { once: true });
    } else {
      tl.eventCallback('onUpdate', () => drawFrames(tl.time()));
      tl.eventCallback('onComplete', land);
      tl.timeScale(PLAYBACK_RATE).play(0);
    }
  }

  /** Film → its own final frame → homepage. */
  function land({ fast = false } = {}) {
    if (state === 'landing' || state === 'landed') return;
    state = 'landing';
    cancelAnimationFrame(raf);
    tl.progress(1).pause();
    markSeen();

    const k = fast ? 0.5 : 0.8;
    const out = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
    out.set([cue, skip, brand], { autoAlpha: 0 })
      .to(film, { autoAlpha: 0, duration: 0.5 * k, ease: 'none' }, 0)
      .fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 1.1 * k, ease: 'sine.inOut' }, 0)
      .call(() => header?.classList.add('is-revealed'), null, 0.25 * k)
      .fromTo(hero, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.2 * k)
      .fromTo(heroLines, { yPercent: 110 }, { yPercent: 0, duration: 1.1 * k, stagger: 0.12 * k }, 0.25 * k)
      .fromTo(heroItems, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.9 * k, stagger: 0.1 * k }, 0.6 * k);
  }

  /** Hand the page back: static hero, normal scrolling, film released. */
  function finish() {
    state = 'landed';
    tl.kill();
    gsap.set([camera, film, seam, vignette, shade, brand, cue, skip, hero, ...heroLines, ...heroItems], { clearProps: 'all' });
    root.classList.remove('intro-play', 'intro-locked');
    root.classList.add('intro-static');
    header?.classList.add('is-revealed');
    if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
    removeIntentListeners();
    ScrollTrigger.refresh();
    if (focusHeroOnFinish) {
      // Keyboard users who skipped continue from the headline.
      const title = section.querySelector('#hero-title');
      title?.setAttribute('tabindex', '-1');
      title?.focus({ preventScroll: true });
    }

    video.pause();
    video.removeAttribute('src');
    video.load();
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  }

  /* =================================================== intent to enter == */
  const isLanding = () => state === 'landing' || state === 'landed';
  let touchY = null;

  const onWheel = (e) => {
    if (isLanding()) return;
    e.preventDefault();
    if (e.deltaY > 0) open();
  };
  const onTouchStart = (e) => { touchY = e.touches[0]?.clientY ?? null; };
  const onTouchMove = (e) => {
    if (isLanding()) return;
    e.preventDefault();
    const y = e.touches[0]?.clientY;
    if (touchY !== null && y !== undefined && touchY - y > 12) open();
  };
  const onKey = (e) => {
    if (isLanding()) return;
    if (e.key === 'Escape' && state !== 'waiting') { land({ fast: true }); return; }
    if (['ArrowDown', 'PageDown', ' ', 'Spacebar', 'End'].includes(e.key)) {
      e.preventDefault();
      open();
    }
  };
  const onClick = (e) => {
    if (e.target.closest('[data-intro-skip], a, [data-header]')) return;
    open();
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('keydown', onKey);
  section.addEventListener('click', onClick);

  function removeIntentListeners() {
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('keydown', onKey);
    section.removeEventListener('click', onClick);
  }

  /* ============================================================= skip == */
  skip?.addEventListener('click', () => {
    focusHeroOnFinish = true;
    land({ fast: true });
  });
  // In-page anchor jumps skip straight to the homepage.
  document.addEventListener('novara:intro-skip', () => land({ fast: true }));
}
