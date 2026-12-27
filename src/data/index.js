/**
 * Content barrel.
 *
 * Vercel `bundle-barrel-imports` warns against barrels because they can pull
 * unused modules into the bundle. That does not apply here: every one of these
 * JSON files is rendered on the single page, so the barrel costs nothing and
 * keeps a content edit to exactly one file.
 */
export { default as personalData } from './personal.json';
export { default as projectsData } from './projects.json';
export { default as skillsData } from './skills.json';
export { default as experienceData } from './experience.json';
export { default as educationData } from './education.json';
export { default as activitiesData } from './activities.json';
export { default as sectionsData } from './sections.json';
export { default as navigationData } from './navigation.json';
