/**
 * Generates the two per-theme page backdrops from one source photograph.
 *
 * The page background is a landscape photo that runs from near-black forest
 * (L=0.002) to near-white fog (L=0.758), and `background-attachment: fixed`
 * puts an arbitrary part of it behind an arbitrary block of text. A single
 * plate cannot serve both themes: the only way to make one dark photo safe for
 * dark text is to wash it out, which is what an 0.82 flat scrim did — it maps
 * the whole image into [201, 242] and collapses saturation to ~19%.
 *
 * A tone curve reaches the same contrast floor while keeping colour, because
 * the saturation boost is applied *before* the range is compressed. Two plates
 * also happen to be smaller than the one they replace (35 KB vs 76 KB): a
 * low-contrast image simply costs fewer bits.
 *
 * The floor/ceiling below are not taste — they are the tightest range that
 * still clears 4.5:1 for every text token in src/index.css. Changing either
 * means re-running `npm run check:contrast`, which is what enforces them.
 *
 * Usage: npm run build:backdrops
 */

import { mkdir, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(ROOT, 'assets-src', 'natural_landscape_bg.webp');
const OUT_DIR = join(ROOT, 'public', 'assets');

const PLATES = [
  {
    name: 'backdrop-light.webp',
    // Dark text needs a light backdrop, so the plate is lifted into the top
    // quarter of the range. 178 is the hard floor --accent-teal (#134E4A) can
    // sit on — it measures 4.52:1 there, so 179 keeps a margin for the fact
    // that check:contrast approximates backdrop-filter by downsampling.
    floor: 179,
    ceiling: 248,
    saturation: 2.3,
  },
  {
    name: 'backdrop-dark.webp',
    // Mirrored: white text needs a dark backdrop. 64 is the hard ceiling
    // --text-secondary (#C3CAD5) can sit on, measured against a hovered card.
    floor: 5,
    ceiling: 62,
    saturation: 2.5,
  },
];

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

await mkdir(OUT_DIR, { recursive: true });

const { size: sourceSize } = await stat(SOURCE);
console.log(`build:backdrops — from ${kb(sourceSize)} source:`);

let total = 0;
for (const { name, floor, ceiling, saturation } of PLATES) {
  const target = join(OUT_DIR, name);
  await sharp(SOURCE)
    // Compress the luminance range first, then restore chroma on top of it.
    // A flat scrim can only do the first half, which is why it reads grey.
    // Saturating last does push a few pixels back past the nominal floor, so
    // the real worst-case pixel is measured rather than assumed — that is what
    // check:contrast samples.
    .linear((ceiling - floor) / 255, floor)
    .modulate({ saturation })
    .webp({ quality: 80, effort: 6 })
    .toFile(target);

  const { size } = await stat(target);
  total += size;
  console.log(`  ${name}  range [${floor}, ${ceiling}]  saturation ${saturation}  ${kb(size)}`);
}

console.log(`Total ${kb(total)}`);
