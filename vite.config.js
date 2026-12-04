import { defineConfig } from 'vite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));

/** Every page of the site (multi-page build, pretty /folder/ URLs). */
const pages = {
  main: 'index.html',
  about: 'about/index.html',
  properties: 'properties/index.html',
  dubai: 'dubai/index.html',
  bangalore: 'bangalore/index.html',
  southAfrica: 'south-africa/index.html',
  investments: 'investment-opportunities/index.html',
  // Insights is hidden for now (not linked, not built). To restore it, re-enable
  // these two entries and add the nav/footer links back in src/partials/.
  // insights: 'insights/index.html',
  // offplanGuide: 'insights/off-plan-checklist/index.html',
  contact: 'contact/index.html',
  notFound: '404.html',
};

/**
 * Arabic edition: every English page (except 404) has an RTL twin under /ar/
 * — same folder name, its own HTML, `-ar` partials (header-ar, footer-ar).
 */
const AR_PAGES = [
  'index.html',
  'about/index.html',
  'properties/index.html',
  'dubai/index.html',
  'bangalore/index.html',
  'south-africa/index.html',
  'investment-opportunities/index.html',
  'contact/index.html',
];
for (const p of AR_PAGES) pages[`ar_${p.replace(/\W/g, '_')}`] = `ar/${p}`;

/** Pretty URL of a page file, e.g. "ar/dubai/index.html" → "/ar/dubai/". */
const urlOf = (file) => `/${file.replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '$1')}`;

/** The same page in the other language (falls back to that language's home). */
function languageUrls(file) {
  const rel = file.replace(/\\/g, '/');
  const isAr = rel.startsWith('ar/');
  const enFile = isAr ? rel.slice(3) : rel;
  const en = urlOf(enFile);
  const ar = AR_PAGES.includes(enFile) ? urlOf(`ar/${enFile}`) : '/ar/';
  return { isAr, en, ar, alt: isAr ? en : ar };
}

/**
 * Tiny build-time include system so header/footer markup lives in one place
 * while every page still ships as complete, crawlable static HTML.
 *
 *   <!-- @include header -->            → src/partials/header.html
 *   <body data-nav-active="dubai">      → marks that nav link aria-current
 */
/**
 * Responsive image macro:
 *   <n-img name="villa-pool" alt="…" sizes="50vw" [class="…"] [eager]></n-img>
 * expands to an <img> with a WebP srcset (800w / 1600w, + 2400w when generated), intrinsic width and
 * height (no layout shift) and lazy loading unless marked `eager`.
 */
function expandImages(html) {
  const dims = JSON.parse(readFileSync(resolve(root, 'src/data/image-dims.json'), 'utf8'));
  return html.replace(/<n-img\s+([^>]*?)><\/n-img>/g, (_, attrString) => {
    const attrs = Object.fromEntries(
      [...attrString.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([, k, v]) => [k, v ?? true]),
    );
    const { name, alt = '', sizes = '100vw' } = attrs;
    if (!dims[name]) throw new Error(`[n-img] unknown image "${name}"`);
    const [w, h] = dims[name];
    const base = `/assets/images/${name}`;
    const eager = 'eager' in attrs;
    // Large variant for full-width heroes on big / high-density screens.
    const xl = existsSync(resolve(root, 'public', `${base.slice(1)}-2400.webp`));
    return [
      `<img src="${base}-1600.webp"`,
      `srcset="${base}-800.webp 800w, ${base}-1600.webp 1600w${xl ? `, ${base}-2400.webp 2400w` : ''}"`,
      `sizes="${sizes}" width="${w}" height="${h}" alt="${alt}"`,
      attrs.class ? `class="${attrs.class}"` : '',
      eager ? 'fetchpriority="high"' : 'loading="lazy"',
      'decoding="async" />',
    ].filter(Boolean).join(' ');
  });
}

/**
 * Icon macro (Phosphor Icons, MIT):
 *   <n-icon name="house-line" [weight="duotone|light|regular|thin"] [class="…"]></n-icon>
 * inlines the SVG at build time. Duotone tone layers get class="icon-tone" so
 * CSS can tint them (e.g. champagne gold) instead of a fixed 20% opacity.
 */
function expandIcons(html) {
  return html.replace(/<n-icon\s+([^>]*?)><\/n-icon>/g, (_, attrString) => {
    const attrs = Object.fromEntries(
      [...attrString.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([, k, v]) => [k, v ?? true]),
    );
    const weight = attrs.weight || 'regular';
    const file = weight === 'regular' ? `${attrs.name}.svg` : `${attrs.name}-${weight}.svg`;
    const path = resolve(root, 'node_modules/@phosphor-icons/core/assets', weight, file);
    let svg;
    try {
      svg = readFileSync(path, 'utf8').trim();
    } catch {
      throw new Error(`[n-icon] unknown icon "${attrs.name}" (${weight})`);
    }
    const cls = ['icon', `icon--${attrs.name}`, attrs.class].filter(Boolean).join(' ');
    return svg
      .replace('<svg ', `<svg class="${cls}" aria-hidden="true" focusable="false" `)
      .replace(/ opacity="0\.2"/g, ' class="icon-tone"');
  });
}

function partials() {
  const load = (name) => readFileSync(resolve(root, 'src/partials', `${name}.html`), 'utf8');
  return {
    name: 'novara-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        let out = html.replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, name) => load(name));
        out = expandImages(out);
        out = expandIcons(out);
        // Language links: the switch in the header and hreflang alternates in <head>.
        const lang = languageUrls(ctx.filename.slice(root.length + 1));
        out = out
          .replaceAll('%LANG_ALT_URL%', lang.alt)
          .replaceAll('%LANG_EN_URL%', lang.en)
          .replaceAll('%LANG_AR_URL%', lang.ar);
        const active = html.match(/data-nav-active="([\w-]+)"/)?.[1];
        if (active) {
          out = out.replaceAll(`data-nav="${active}"`, `data-nav="${active}" aria-current="page"`);
        }
        return out;
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.includes('partials')) server.ws.send({ type: 'full-reload' });
    },
  };
}

export default defineConfig({
  plugins: [partials()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, resolve(root, v)])),
    },
  },
});
