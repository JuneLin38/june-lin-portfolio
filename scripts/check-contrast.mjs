/**
 * Composites the real page stack and asserts WCAG 2.1 AA contrast in both themes.
 *
 * The body background is a photograph under a translucent scrim, and every
 * surface above it is translucent glass. Contrast therefore is not a property
 * of two tokens — it is the result of compositing photo -> scrim -> glass ->
 * text. Reading a token pair in isolation says nothing, which is how text that
 * measured "fine" ended up sitting on a mid-grey photo region at 2.5:1.
 *
 * `background-attachment: fixed` means any region of the photo can end up behind
 * any block of text, so the binding case is the darkest region in light mode and
 * the brightest in dark mode. `backdrop-filter: blur(12px)` averages locally,
 * which is approximated by downsampling before sampling percentiles.
 *
 * Usage: npm run check:contrast
 */

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CSS = readFileSync(join(ROOT, 'src', 'index.css'), 'utf8');

// --- Colour maths ---------------------------------------------------------

const channel = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const hex = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
/** `source` composited onto `backdrop` at `alpha`. */
const composite = (source, backdrop, alpha) =>
  backdrop.map((b, i) => alpha * source[i] + (1 - alpha) * b);

// --- Read the tokens out of index.css so this cannot drift from the source --

/** Reads a custom property from the `:root` or `[data-theme="dark"]` block. */
const token = (name, theme) => {
  const start = theme === 'dark' ? CSS.indexOf('[data-theme="dark"] {') : CSS.indexOf(':root {');
  const block = CSS.slice(start, CSS.indexOf('\n}', start));
  const match = block.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`token --${name} not found in ${theme} block`);
  return match[1].trim();
};

/** Reads which graded plate the theme paints as the page background. */
const backdropFor = (theme) => {
  const selector = theme === 'dark' ? '[data-theme="dark"] body {' : '\nbody {';
  const start = CSS.indexOf(selector);
  const block = CSS.slice(start, CSS.indexOf('\n}', start));
  const match = block.match(/background-image:[^;]*url\(['"]?\/([^'")]+)/);
  if (!match) throw new Error(`body background-image not found for ${theme}`);
  return join(ROOT, 'public', match[1]);
};

/** `rgba(255, 255, 255, 0.28)` -> { color, alpha } */
const rgbaToken = (name, theme) => {
  const [r, g, b, a] = token(name, theme).match(/[\d.]+/g).map(Number);
  return { color: [r, g, b], alpha: a };
};

// --- Sample each theme's graded plate -------------------------------------

/** The worst region of a plate: darkest where text is dark, brightest where
 *  it is light. p2/p98 rather than absolute min/max, because a handful of
 *  extreme pixels is not a region large enough to sit behind a word. */
const worstRegion = async (path, theme) => {
  const { data } = await sharp(path)
    .resize(64, 64, { fit: 'fill' }) // stands in for backdrop-filter: blur(12px)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = [];
  for (let i = 0; i < data.length; i += 3) pixels.push([data[i], data[i + 1], data[i + 2]]);
  pixels.sort((a, b) => luminance(a) - luminance(b));
  const index = theme === 'light' ? 0.02 : 0.98;
  return pixels[Math.floor(pixels.length * index)];
};

// --- The surfaces text actually sits on ----------------------------------

const THEMES = await Promise.all(['light', 'dark'].map(async (theme) => {
  // No scrim: the plate is already graded, so the page background *is* the photo.
  const canvas = await worstRegion(backdropFor(theme), theme);
  const layer = (name) => (({ color, alpha }) => composite(color, canvas, alpha))(rgbaToken(name, theme));

  return {
    theme,
    surfaces: {
      // Section headers and subtitles sit straight on the page.
      'page': canvas,
      'glass-bg': layer('glass-bg'),
      'card-bg': layer('card-bg'),
      // Hover lightens the card, which in dark mode makes it the worst surface.
      'card-bg-hover': layer('card-bg-hover'),
      'nav-bg': layer('nav-bg'),
    },
    text: {
      'text-primary': hex(token('text-primary', theme)),
      'text-secondary': hex(token('text-secondary', theme)),
      'accent-color': hex(token('accent-color', theme)),
      'accent-teal': hex(token('accent-teal', theme)),
    },
  };
}));

// Text on a solid accent fill (skip link, primary button) is a separate stack:
// it does not touch the photo at all.
const SOLID_PAIRS = ['light', 'dark'].map((theme) => ({
  theme,
  label: 'accent-foreground on accent-color',
  ratio: contrast(hex(token('accent-foreground', theme)), hex(token('accent-color', theme))),
}));

// --- Report ---------------------------------------------------------------

/** AA body text. Every token below is used at <= 22px somewhere, so the 3:1
 *  large-text allowance is not claimable for any of them. */
const MINIMUM = 4.5;
const failures = [];

for (const { theme, surfaces, text } of THEMES) {
  console.log(`  ${theme}`);
  for (const [textName, colour] of Object.entries(text)) {
    const worst = Object.entries(surfaces)
      .map(([surfaceName, surface]) => [surfaceName, contrast(colour, surface)])
      .sort((a, b) => a[1] - b[1])[0];
    const [surfaceName, ratio] = worst;
    const ok = ratio >= MINIMUM;
    if (!ok) failures.push(`${theme}: ${textName} on ${surfaceName} is ${ratio.toFixed(2)}:1`);
    console.log(`    ${ok ? 'ok  ' : 'FAIL'} ${ratio.toFixed(2).padStart(5)}:1  ${textName.padEnd(15)} worst on ${surfaceName}`);
  }
}

for (const { theme, label, ratio } of SOLID_PAIRS) {
  const ok = ratio >= MINIMUM;
  if (!ok) failures.push(`${theme}: ${label} is ${ratio.toFixed(2)}:1`);
  console.log(`  ${theme}\n    ${ok ? 'ok  ' : 'FAIL'} ${ratio.toFixed(2).padStart(5)}:1  ${label}`);
}

if (failures.length > 0) {
  console.error(`\ncheck:contrast — ${failures.length} pair(s) below ${MINIMUM}:1`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(`\ncheck:contrast — OK (all pairs >= ${MINIMUM}:1 in both themes)`);
