/**
 * Validates src/data/*.json against src/data/schema/*.schema.json, then runs
 * cross-file integrity checks that a single-file schema cannot express.
 *
 * Catches the failure mode this content-driven architecture is most exposed to:
 * a typo in a JSON key or an asset path renders a blank block with no build error.
 *
 * Usage: npm run validate:data
 */

import { readFile, access, readdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(ROOT, 'src', 'data');
const SCHEMA_DIR = join(DATA_DIR, 'schema');
const PUBLIC_DIR = join(ROOT, 'public');

/** data file -> schema file. experience and education share one shape. */
const SCHEMA_MAP = {
  'personal.json': 'personal.schema.json',
  'navigation.json': 'navigation.schema.json',
  'sections.json': 'sections.schema.json',
  'projects.json': 'projects.schema.json',
  'skills.json': 'skills.schema.json',
  'experience.json': 'timeline-entries.schema.json',
  'education.json': 'timeline-entries.schema.json',
  'activities.json': 'timeline-entries.schema.json',
};

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));

/** Some assets (the page background) are referenced from CSS rather than JSON. */
const STYLE_SOURCES = [
  join(ROOT, 'src', 'index.css'),
  join(ROOT, 'index.html'),
].map((path) => readFileSync(path, 'utf8')).join('\n');

const cssReferencesAsset = (name) => name === 'og_preview.jpg' || STYLE_SOURCES.includes(name);

const errors = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

// --- Schema validation ---------------------------------------------------

const data = {};

for (const [dataFile, schemaFile] of Object.entries(SCHEMA_MAP)) {
  const [content, schema] = await Promise.all([
    readJson(join(DATA_DIR, dataFile)),
    readJson(join(SCHEMA_DIR, schemaFile)),
  ]);

  data[dataFile] = content;

  const validate = ajv.compile(schema);
  if (!validate(content)) {
    for (const error of validate.errors) {
      fail(dataFile, `${error.instancePath || '/'} ${error.message}`);
    }
  }
}

// --- Cross-file integrity ------------------------------------------------

const navigation = data['navigation.json'];
const sections = data['sections.json'];

// Every navigated section must have copy, and every copy block must be reachable.
const navigationIds = navigation.sections.map((section) => section.id);
const sectionCopyKeys = Object.keys(sections).filter((key) => key !== '$schema' && key !== 'error');

for (const id of navigationIds) {
  if (!sectionCopyKeys.includes(id)) {
    fail('sections.json', `missing copy block "${id}" declared in navigation.json`);
  }
}

for (const key of sectionCopyKeys) {
  if (!navigationIds.includes(key)) {
    fail('sections.json', `copy block "${key}" is not referenced by navigation.json and will never render`);
  }
}

// Duplicate ids silently break React reconciliation and anchor links.
const assertUniqueIds = (file, entries) => {
  const seen = new Set();
  for (const entry of entries) {
    if (seen.has(entry.id)) fail(file, `duplicate id "${entry.id}"`);
    seen.add(entry.id);
  }
};

assertUniqueIds('navigation.json', navigation.sections);
assertUniqueIds('projects.json', data['projects.json']);
assertUniqueIds('skills.json', data['skills.json']);
assertUniqueIds('experience.json', data['experience.json']);
assertUniqueIds('education.json', data['education.json']);
assertUniqueIds('activities.json', data['activities.json']);
assertUniqueIds('personal.json', data['personal.json'].stats);
assertUniqueIds('personal.json', data['personal.json'].currently);

// Every referenced asset must actually ship, or it 404s in production.
// `project.image` is optional, so only entries that declare one are checked.
const assetReferences = [
  ...(data['personal.json'].photo ? [['personal.json', data['personal.json'].photo]] : []),
  ['personal.json', data['personal.json'].resumeUrl],
  ...(sections.about.profileImage ? [['sections.json', sections.about.profileImage]] : []),
  ...data['projects.json']
    .filter((project) => project.image)
    .map((project) => ['projects.json', project.image]),
  ...data['projects.json']
    .filter((project) => project.video)
    .map((project) => ['projects.json', project.video]),
  ...data['experience.json']
    .filter((item) => item.logo)
    .map((item) => ['experience.json', item.logo]),
  ...data['education.json']
    .filter((item) => item.logo)
    .map((item) => ['education.json', item.logo]),
];

const getFiles = async (dir, prefix = '') => {
  const entries = await readdir(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await getFiles(join(dir, entry.name), relative)));
    } else {
      files.push(relative);
    }
  }
  return files;
};

const declaredAssets = new Set(assetReferences.map(([, ref]) => ref.replace(/^\.\//, '')));
for (const relPath of await getFiles(join(PUBLIC_DIR, 'assets'), 'assets')) {
  if (!declaredAssets.has(relPath) && !cssReferencesAsset(relPath.split('/').pop())) {
    fail('public/assets', `${relPath} is not referenced by any data file or stylesheet`);
  }
}

await Promise.all(
  assetReferences.map(async ([file, reference]) => {
    const relative = reference.replace(/^\.\//, '');
    try {
      await access(join(PUBLIC_DIR, relative));
    } catch {
      fail(file, `asset not found in public/: ${reference}`);
    }
  })
);

// --- Report --------------------------------------------------------------

if (errors.length > 0) {
  console.error(`validate:data — ${errors.length} problem(s):`);
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}

console.log(
  `validate:data — OK (${Object.keys(SCHEMA_MAP).length} files, ${assetReferences.length} asset references)`
);
