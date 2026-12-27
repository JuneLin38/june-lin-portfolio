/**
 * Converts every PNG/JPG under public/assets/ to WebP and removes the source.
 *
 * Rationale: everything in public/ is copied verbatim into dist/, so a stray
 * PNG ships to every visitor. WebP is the only raster format this site serves.
 *
 * Usage: npm run optimize:images [-- --keep-source] [-- --quality=82]
 */

import { readdir, stat, unlink } from 'node:fs/promises';
import { join, extname, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ASSET_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets');
const CONVERTIBLE = new Set(['.png', '.jpg', '.jpeg']);

const args = process.argv.slice(2);
const keepSource = args.includes('--keep-source');
const quality = Number(args.find((a) => a.startsWith('--quality='))?.split('=')[1] ?? 82);

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

async function convert(sourcePath) {
  const targetPath = join(dirname(sourcePath), `${basename(sourcePath, extname(sourcePath))}.webp`);

  const { size: sourceSize } = await stat(sourcePath);
  await sharp(sourcePath).webp({ quality, effort: 6 }).toFile(targetPath);
  const { size: targetSize } = await stat(targetPath);

  if (!keepSource) await unlink(sourcePath);

  const saved = (100 * (1 - targetSize / sourceSize)).toFixed(0);
  console.log(
    `  ${basename(sourcePath)} ${kb(sourceSize)} -> ${basename(targetPath)} ${kb(targetSize)}  (-${saved}%)`
  );

  return { sourceSize, targetSize };
}

const entries = await readdir(ASSET_DIR);
const targets = entries.filter((name) => CONVERTIBLE.has(extname(name).toLowerCase()));

if (targets.length === 0) {
  console.log('optimize:images — no PNG/JPG found, all assets already WebP.');
  process.exit(0);
}

console.log(`optimize:images — converting ${targets.length} file(s) at quality ${quality}:`);

let totalBefore = 0;
let totalAfter = 0;
for (const name of targets) {
  const { sourceSize, targetSize } = await convert(join(ASSET_DIR, name));
  totalBefore += sourceSize;
  totalAfter += targetSize;
}

console.log(`Total ${kb(totalBefore)} -> ${kb(totalAfter)}`);
if (!keepSource) console.log('Source files removed. Update any JSON/CSS paths that still point at them.');
