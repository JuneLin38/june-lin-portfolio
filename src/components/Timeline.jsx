import { useState } from 'react';
import {
  GitCommitHorizontal,
  CheckCircle2,
  GraduationCap,
  Award,
} from 'lucide';
import MorphIcon from './MorphIcon';
import SectionHeader from './SectionHeader';
import { useInView } from '../hooks/useInView';
import { experienceData, educationData, activitiesData, sectionsData } from '../data';
import './styles/Timeline.css';

/**
 * Curated MorphIcon pair for all Professional Experience entries:
 * GitCommitHorizontal ☍ ➔ CheckCircle2 ✅
 */
const EXPERIENCE_ICON_PAIR = { primary: GitCommitHorizontal, hover: CheckCircle2 };

/**
 * Curated MorphIcon pair for all Education entries:
 * GraduationCap 🎓 ➔ Award 🎖️
 */
const EDUCATION_ICON_PAIR = { primary: GraduationCap, hover: Award };

function TimelineItem({ entry, entryIndex, isEducation }) {
  const [hovered, setHovered] = useState(false);
  const iconPair = isEducation ? EDUCATION_ICON_PAIR : EXPERIENCE_ICON_PAIR;
  const currentIcon = hovered ? iconPair.hover : iconPair.primary;

  return (
    <div
      className="timeline-item reveal-item"
      style={{ '--reveal-index': entryIndex }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
    >
      <div className="timeline-left-column">
        {entry.logo ? (
          <div className="timeline-logo-anchor">
            <img
              src={entry.logo}
              alt=""
              className={`timeline-logo ${entry.logoDark ? 'timeline-logo--light-only' : ''} ${entry.logoInvertDark ? 'timeline-logo--invert-dark' : ''}`}
              loading="lazy"
              decoding="async"
            />
            {entry.logoDark ? (
              <img
                src={entry.logoDark}
                alt=""
                className="timeline-logo timeline-logo--dark-only"
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </div>
        ) : null}
        <div className="timeline-time-info">
          <span className="duration">{entry.duration}</span>
          <span className="location">{entry.location}</span>
        </div>
      </div>

      <div className="timeline-dot-container">
        <div className="timeline-axis-line" />
        <div className="timeline-node-badge">
          <MorphIcon icon={currentIcon} size={13} className="timeline-badge-icon" />
        </div>
      </div>

      <div className="timeline-node">
        <h4 className="timeline-role">{entry.role.replace(' / ', '\u00a0/ ')}</h4>
        <div className="timeline-org">{entry.org}</div>
        {entry.bullets.length === 1 ? (
          <p className="timeline-summary">{entry.bullets[0]}</p>
        ) : (
          <ul className="timeline-bullets">
            {entry.bullets.map((bullet) => (
              <li key={bullet.slice(0, 48)}>{bullet}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** One heading plus its staggered list of timeline entries. */
function TimelineList({ heading, entries, isEducation = false }) {
  const [listRef, listInView] = useInView({ rootMargin: '-100px', once: true });

  return (
    <div className="timeline-section">
      <h3 className="timeline-section-title">{heading}</h3>
      <div
        ref={listRef}
        className={`timeline-list reveal-group reveal-group--list ${listInView ? 'is-visible' : ''}`}
      >
        {entries.map((entry, entryIndex) => (
          <TimelineItem
            key={entry.id}
            entry={entry}
            entryIndex={entryIndex}
            isEducation={isEducation}
          />
        ))}
      </div>
    </div>
  );
}

function Timeline({ id, index }) {
  const { timeline } = sectionsData;

  return (
    <section id={id}>
      <SectionHeader
        index={index}
        label={timeline.label}
        title={timeline.title}
        subtitle={timeline.subtitle}
      />

      <div className="timeline-sections">
        <TimelineList heading={timeline.experienceHeading} entries={experienceData} isEducation={false} />
        <TimelineList heading={timeline.educationHeading} entries={educationData} isEducation={true} />
        <TimelineList heading={timeline.activitiesHeading} entries={activitiesData} />
      </div>
    </section>
  );
}

export default Timeline;

