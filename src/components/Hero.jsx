import { useEffect, useRef, useState } from 'react';
import { FileText, Download } from 'lucide';
import MorphIcon from './MorphIcon';
import Linkedin from './icons/Linkedin';
import Monogram from './Monogram';
import Github from './icons/Github';
import { useInView, shouldSkipReveal } from '../hooks/useInView';
import { sectionLabel } from '../utils/sectionLabel';
import { personalData, sectionsData } from '../data';
import './styles/Hero.css';

const COUNT_UP_DURATION_MS = 1500;

/** Counts from 0 up to `value` with a quadratic ease-out once scrolled into view. */
function CountUpNumber({ value, suffix = '' }) {
  const [ref, inView] = useInView({ threshold: 0.1, once: true });
  // Under reduced motion, start at the final value rather than animating to it.
  const [count, setCount] = useState(() => (shouldSkipReveal() ? value : 0));
  const frameRef = useRef(0);

  useEffect(() => {
    if (!inView || shouldSkipReveal()) return;

    let startTimestamp = 0;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / COUNT_UP_DURATION_MS, 1);
      const eased = progress * (2 - progress); // f(t) = t(2 - t)

      setCount(Math.floor(eased * value));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        setCount(value);
      }
    };

    frameRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRef.current);
  }, [inView, value]);

  return (
    <span ref={ref} className="stat-count">
      {count}
      {suffix ? <span className="stat-suffix">{suffix}</span> : null}
    </span>
  );
}

function Hero({ id, index }) {
  const { about } = sectionsData;
  const [cardRef, cardInView] = useInView({ once: true });
  const [resumeHovered, setResumeHovered] = useState(false);

  return (
    <section id={id} className="hero-section">
      <div className="hero-header-row">
        <span className="section-label">{sectionLabel(index, about.label)}</span>
        <div className="status-badge">
          <div className="status-liquid-wrapper">
            <span className="status-dot" />
            <span className="status-dot-droplet" />
          </div>
          {personalData.availability}
        </div>
      </div>

      <div
        ref={cardRef}
        className={`profile-card reveal-group reveal-group--subtle ${cardInView ? 'is-visible' : ''}`}
      >
        <div className="profile-card-main">
          {/* Left column: Profile Visual Column (Image + Stats directly under photo) */}
          <div className="profile-visual-column reveal-item" style={{ '--reveal-index': 0 }}>
            <div className="profile-image-wrapper">
              {about.profileImage ? (
              <img
                src={about.profileImage}
                className="profile-landscape-image"
                alt={about.profileImageAlt}
                width="768"
                height="1024"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
              ) : (
                <Monogram className="profile-landscape-image" />
              )}
            </div>

            <div className="profile-stats-grid">
              {personalData.stats.map((stat) => (
                <div key={stat.id} className="stat-card">
                  <div className="stat-number">
                    <CountUpNumber value={stat.number} suffix={stat.suffix} />
                  </div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: bio content */}
          <div className="profile-details reveal-item" style={{ '--reveal-index': 1 }}>
            <div className="profile-header">
              <h1>{personalData.name}</h1>
              <span className="profile-title">{personalData.title}</span>
            </div>

            <div className="profile-bio">
              {personalData.bioParagraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 48)}>{paragraph}</p>
              ))}
            </div>

            <div className="currently-block">
              <h3 className="currently-title">{about.currentlyHeading}</h3>
              <div className="currently-list">
                {personalData.currently.map((item) => (
                  <div key={item.id} className="currently-item">
                    <span className="currently-indicator-dot" />
                    <div className="currently-info">
                      <span className="role">{item.role}</span>
                      <span className="location">{item.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="profile-actions">
              <a
                href={personalData.resumeUrl}
                className="btn btn-primary"
                target="_blank"
                rel="noopener noreferrer"
                download
                onMouseEnter={() => setResumeHovered(true)}
                onMouseLeave={() => setResumeHovered(false)}
                onFocus={() => setResumeHovered(true)}
                onBlur={() => setResumeHovered(false)}
              >
                <MorphIcon
                  icon={resumeHovered ? Download : FileText}
                  size={16}
                  className="btn-icon-left"
                />
                {about.resumeButton}
              </a>

              <a
                href={personalData.socialLinks.linkedin}
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Linkedin size={16} className="btn-icon-left" />
                {about.linkedinButton}
              </a>

              {personalData.socialLinks.github ? (
              <a
                href={personalData.socialLinks.github}
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github size={16} className="btn-icon-left" />
                {about.githubButton}
              </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
