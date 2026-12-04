# Novara Real Estate — Website

Investing in Tomorrow's Landmarks.

A static, multi-page site built with **Vite** (vanilla JS) and **GSAP + ScrollTrigger**.
The signature feature is *The Grand Doors*: a pinned, scroll-scrubbed entrance in which the supplied
door-to-Dubai film opens onto the city and hands off seamlessly to the homepage hero.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve dist/
```

`npm run media` regenerates every video, still and photo derivative from the sources
(`public/assets/novara/intro/door-to-dubai-reference.mp4` and `assets-src/photos/`).
Only needed when source media changes.

## Configuration (`.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Production origin for canonical URLs and Open Graph tags. **Confirm the final domain** (also update `public/robots.txt` and `public/sitemap.xml`). |
| `VITE_ENQUIRY_ENDPOINT` | HTTPS endpoint accepting a JSON POST for the contact form (Formspree, Basin, a serverless function…). Empty = not connected: the form validates, sends nothing, and offers a pre-filled email instead. See `src/lib/enquiry.js`. |

## How the intro works

* An inline script in `index.html` picks a mode before first paint:
  `intro-play` (first visit), `intro-static` (seen this session, or arriving via `#anchor`),
  `intro-reduced` (prefers-reduced-motion: still open-door composition). No JS ⇒ static hero.
* The visitor first sees only the closed doors. Their first intent — scroll, swipe, click/tap, or
  Enter / Space / ↓ — opens them: the film (`src/modules/intro.js`) plays once, and the page lands on
  the homepage hero. Scrolling is held only during the ~11 s sequence; *Skip intro* or Esc lands immediately.
* A GSAP timeline in film-seconds (seam light, camera push, vignette, brand) is locked to
  `video.currentTime` each frame. At the end the film fades to a still of its own final frame
  (pixel-identical), then the shade, navigation and hero copy arrive.
* Video is 1080p (Lanczos-upscaled from the 720p source), downloaded whole before playing. A
  centre-cropped portrait encode is served to portrait screens.
* Fallback: no H.264, data-saver, autoplay blocked or video not ready in 15 s ⇒ the same choreography
  crossfades through seven colour-matched stills.
* `sessionStorage` prevents forced replays; "Replay Experience" in the footer links to `/?replay=1`.

## Arabic edition (العربية)

English is the default at `/`; a full right-to-left Arabic edition lives under `/ar/` (e.g. `/ar/dubai/`).

* **Switch:** "العربية / English" in the header and mobile menu links to the same page in the other language.
  A visitor who chooses Arabic is taken to the Arabic edition on later visits (`localStorage` key `novara-lang`);
  choosing English clears that. Search engines get `hreflang` alternates on every page.
* **Pages:** `ar/**/index.html` are normal HTML files (same structure and images as the English pages, Arabic text,
  `<html lang="ar" dir="rtl">`). They use `src/partials/header-ar.html` and `footer-ar.html`.
  **When you change an English page, make the same change in its `ar/` twin.**
* **Layout:** flex/grid mirror automatically; `src/styles/rtl.css` fixes left/right positioning, Arabic typography
  (IBM Plex Sans Arabic, no letter-spacing) and keeps the logo left-to-right.
* **Scripts:** `src/lib/i18n.js` (`t('English', 'العربية')`) localises form messages, labels and the assistant
  (`src/data/assistant.ar.js`). Form values stay in English so enquiries always reach the team in one format.
* The logo (NOVARA / REAL ESTATE / tagline) and the "Why Invest in Dubai" PDF are English in both editions.
* The Arabic text should be reviewed by a native speaker before launch — especially disclaimers and legal terms.

## Novara assistant (chat + WhatsApp)

A guided chat assistant (bottom-right, next to the "Why Invest in Dubai" PDF button) on every page.
It runs entirely in the browser: **no AI service, no API keys, no running cost**.

* Visitors pick quick replies or type a question; typed questions are matched to the closest topic by keywords.
* "Start my property search" asks market → purpose → property type → budget, then offers
  **Send on WhatsApp** (message pre-filled with the answers) or **Complete the enquiry form** (form pre-filled).
* Every answer is written from the site's own content and carries the same "not advice" disclaimer.
* **To edit answers, topics, keywords or the WhatsApp number:** `src/data/assistant.js` — no code changes needed.
  Logic: `src/modules/assistant.js` · styles: `src/styles/assistant.css` · markup: `src/partials/footer.html`.
* The WhatsApp number appears in two places: `WHATSAPP_NUMBER` in `src/data/assistant.js` and the
  "Prefer a person?" link in `src/partials/footer.html`.

## Structure

```
index.html, about/, properties/, dubai/, bangalore/, south-africa/, investment-opportunities/,
insights/ (+ off-plan-checklist/), contact/, 404.html
src/
  main.js                 entry (header, motion, lazy-loads intro/form/filters)
  modules/intro.js        the Grand Doors
  modules/motion.js       reveals, parallax, page-hero, process line, anchors
  modules/header.js       header states + accessible mobile drawer
  modules/enquiry-form.js validation + states
  modules/filters.js      category filters
  modules/assistant.js    guided chat assistant (content in data/assistant.js)
  lib/enquiry.js          ← form integration point
  partials/               head / header / footer (build-time includes)
  styles/                 base (tokens), components, intro, home, pages
  data/image-dims.json    generated by `npm run media`
public/assets/
  novara/intro/           intro videos + stills
  images/                 responsive WebP photography (800w / 1600w / 2400w)
  brand/                  logo SVGs (primary/symbol × light/dark)
scripts/prepare-media.mjs media pipeline (ffmpeg-static + sharp)
vite.config.js            multi-page build, <!-- @include --> and <n-img> macros
```

## Deployment

Any static host. Configure it to serve `404.html` for unknown routes (Netlify, Vercel, Cloudflare Pages
and GitHub Pages do this automatically). Pretty URLs map to `folder/index.html`.

## Content notes

* Photography in `assets-src/photos/` is from Unsplash (free licence) and serves as high-quality
  placeholder imagery — replace with owned/commissioned photography where possible, especially for Bangalore.
* The South Africa photography (`cape-town-*`, `johannesburg-*`, `sandton-*`) is from Wikimedia Commons under
  Creative Commons licences that **require photographer credit**; the credit line sits at the foot of
  `south-africa/index.html`. Keep it while these photos are used. Sources:
  * `cape-town-city-bowl` — Daniel Case, CC BY-SA 3.0 — https://commons.wikimedia.org/wiki/File:Cape_Town_City_Bowl_and_Table_Mountain_at_dawn.jpg
  * `cape-town-waterfront` — Olga Ernst, CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:V%26A_Waterfront_and_Table_Mountain.jpg
  * `cape-town-camps-bay` — HelenOnline, CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:Camps_Bay_beach_4.jpg
  * `johannesburg-skyline` — Dylan Harbour, CC BY-SA 3.0 — https://commons.wikimedia.org/wiki/File:Johannesburg_Sunrise,_City_of_Gold.jpg
  * `johannesburg-mandela-bridge` — South African Tourism, CC BY-SA 2.0 — https://commons.wikimedia.org/wiki/File:Night_in_Joburg.jpg
  * `sandton-mandela-square` — NJR ZA, CC BY-SA 3.0 — https://commons.wikimedia.org/wiki/File:Nelson_Mandela_Square_at_night-001.jpg
* No listings, prices, statistics, testimonials or credentials are published. Market and regulatory
  notes are general and carry "not advice / returns not guaranteed" disclaimers.
