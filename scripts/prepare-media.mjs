/**
 * Novara media pipeline.
 *
 *   npm run media
 *
 * 1. Re-encodes the supplied door-to-Dubai reference video into scrub-friendly
 *    files (every frame is a keyframe, no audio, fast-start) — one landscape
 *    master and one centre-cropped portrait version for phones/tablets.
 * 2. Extracts colour-matched still frames from the same video (poster, fallback
 *    keyframes, reduced-motion composition and the final aerial hero still), so
 *    the hand-off from video to homepage is pixel-identical.
 * 3. Converts source photography in assets-src/photos into responsive WebP.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, basename, extname, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import ffmpegPath from 'ffmpeg-static';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC_VIDEO = join(root, 'public/assets/novara/intro/door-to-dubai-reference.mp4');
const OUT_INTRO = join(root, 'public/assets/novara/intro');
const SRC_PHOTOS = join(root, 'assets-src/photos');
const OUT_PHOTOS = join(root, 'public/assets/images');

mkdirSync(OUT_INTRO, { recursive: true });
mkdirSync(OUT_PHOTOS, { recursive: true });
mkdirSync(join(root, 'src/data'), { recursive: true });

const ff = (...args) => execFileSync(ffmpegPath, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const kb = (f) => `${Math.round(statSync(f).size / 1024)} KB`;

/* ------------------------------------------------------ clean source -- */
// The generator's visible sparkle mark sits at the bottom-right of the frame
// (~1160,600 in the 1280×720 source). It is removed once here, into a
// near-lossless intermediate that every video and still below is made from.
const LOGO = { x: 1128, y: 568, w: 64, h: 64 };
const FILM = join(tmpdir(), 'novara-intro-clean.mp4');
ff(
  '-i', SRC_VIDEO, '-an',
  '-vf', `delogo=x=${LOGO.x}:y=${LOGO.y}:w=${LOGO.w}:h=${LOGO.h}`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '10', '-pix_fmt', 'yuv420p',
  FILM,
);

/* ---------------------------------------------------------------- video -- */
// Source is 1280×720. Upscale to 1080p (Lanczos + light unsharp) so the film
// stays crisp on large screens. Portrait crop keeps both door leaves, the
// central seam and the Burj Khalifa.
const UPSCALE = 'scale=1920:1080:flags=lanczos,unsharp=5:5:0.55:5:5:0';
const PORTRAIT = { left: 528, width: 864, height: 1080 };
const PORTRAIT_CROP = `${UPSCALE},crop=${PORTRAIT.width}:${PORTRAIT.height}:${PORTRAIT.left}:0`;

const encode = (out, vf) => {
  ff(
    '-i', FILM, '-an',
    ...(vf ? ['-vf', vf] : []),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '21',
    // Played straight through (not scrubbed), so a normal GOP spends the
    // bitrate on picture quality instead of keyframes.
    '-g', '48',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
    out,
  );
  console.log('video ', basename(out), kb(out));
};

encode(join(OUT_INTRO, 'intro-landscape.mp4'), UPSCALE);
encode(join(OUT_INTRO, 'intro-portrait.mp4'), PORTRAIT_CROP);

/* --------------------------------------------------------------- stills -- */
// Key moments of the 10 s sequence, used for the poster, the still-frame
// fallback (when video playback is unavailable) and the reduced-motion
// composition. Upscaled to match the 1080p film exactly.
const STILLS = {
  'frame-00-closed': 0,
  'frame-01-seam': 1.25,
  'frame-02-ajar': 2.3,
  'frame-03-reveal': 3.6,
  'frame-04-open': 5.0,
  'frame-05-wide': 6.6,
  'frame-06-aerial': 9.95,
};

for (const [name, t] of Object.entries(STILLS)) {
  const png = join(OUT_INTRO, `${name}.png`);
  ff('-ss', String(t), '-i', FILM, '-frames:v', '1', png);
  const img = sharp(
    await sharp(png).resize(1920, 1080, { kernel: 'lanczos3' }).sharpen({ sigma: 0.6 }).toBuffer(),
  );
  await img.clone().webp({ quality: 82 }).toFile(join(OUT_INTRO, `${name}.webp`));
  await img
    .clone()
    .extract({ left: PORTRAIT.left, top: 0, width: PORTRAIT.width, height: PORTRAIT.height })
    .webp({ quality: 82 })
    .toFile(join(OUT_INTRO, `${name}-portrait.webp`));
  execFileSync(process.execPath, ['-e', `require('fs').unlinkSync(${JSON.stringify(png)})`]);
  console.log('still ', name);
}

// Final aerial frame as homepage hero still (lanczos upscale + gentle sharpen)
// and as Open Graph image.
{
  const png = join(OUT_INTRO, 'hero-src.png');
  ff('-ss', '9.95', '-i', FILM, '-frames:v', '1', png);
  await sharp(png).resize(1920, 1080, { kernel: 'lanczos3' }).sharpen({ sigma: 0.6 })
    .webp({ quality: 82 }).toFile(join(OUT_INTRO, 'hero-aerial-1920.webp'));
  await sharp(png).resize(1200, 630, { fit: 'cover' })
    .jpeg({ quality: 82, mozjpeg: true }).toFile(join(root, 'public/og-image.jpg'));
  execFileSync(process.execPath, ['-e', `require('fs').unlinkSync(${JSON.stringify(png)})`]);
  console.log('still  hero-aerial-1920 + og-image');
}

/* --------------------------------------------------------------- photos -- */
if (existsSync(SRC_PHOTOS)) {
  const dims = {};
  for (const file of readdirSync(SRC_PHOTOS)) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
    const name = basename(file, extname(file));
    // 2400w serves full-width heroes on large and high-density screens.
    for (const w of [800, 1600, 2400]) {
      const out = join(OUT_PHOTOS, `${name}-${w}.webp`);
      await sharp(join(SRC_PHOTOS, file))
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w > 2000 ? 80 : w > 1000 ? 76 : 72 })
        .toFile(out);
      if (w === 1600) {
        const m = await sharp(out).metadata();
        dims[name] = [m.width, m.height];
      }
    }
    console.log('photo ', name);
  }
  // Consumed by the <n-img> build macro (vite.config.js) for width/height.
  writeFileSync(join(root, 'src/data/image-dims.json'), JSON.stringify(dims, null, 2));
}

console.log('\nMedia ready.');
