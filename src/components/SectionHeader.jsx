import { sectionLabel } from '../utils/sectionLabel';

/**
 * Shared section heading: derived `// NN. LABEL` prefix, title, optional subtitle.
 *
 * @param {number} index    position in navigation.json, drives the number prefix
 * @param {string} label    uppercase label without numbering, e.g. "PROJECTS"
 * @param {boolean} centered  center-aligned variant
 */
function SectionHeader({ index, label, title, subtitle, centered = false }) {
  return (
    <div className={centered ? 'section-header section-header--centered' : 'section-header'}>
      <span className="section-label">{sectionLabel(index, label)}</span>
      <h2 className="section-title">{title}</h2>
      {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
    </div>
  );
}

export default SectionHeader;
