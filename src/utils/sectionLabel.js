/**
 * Builds the engineering-style section prefix, e.g. `// 02. PROJECTS`.
 *
 * The number is derived from the section's position in `navigation.json`, so
 * reordering or inserting a section never requires renumbering copy by hand.
 */
export const sectionLabel = (index, label) => `// ${String(index + 1).padStart(2, '0')}. ${label}`;
