import { useEffect, useRef, useState } from 'react';
import { Mail, Check, MapPin, Calendar } from 'lucide';
import MorphIcon from './MorphIcon';
import Github from './icons/Github';
import Linkedin from './icons/Linkedin';
import SectionHeader from './SectionHeader';
import { personalData, sectionsData } from '../data';
import './styles/Contact.css';

/** Assembled from parts in personal.json rather than stored as one literal string. */
const EMAIL = `${personalData.email.user}@${personalData.email.domain}`;

function Contact({ id, index }) {
  const { contact } = sectionsData;
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleEmailClick = () => {
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(EMAIL)
      .then(() => {
        setCopied(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <section id={id}>
      <SectionHeader
        index={index}
        label={contact.label}
        title={contact.title}
        subtitle={contact.subtitle}
      />

      <div className="contact-card">
        {/* Mock terminal header bar */}
        <div className="contact-terminal-header">
          <div className="terminal-dots">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>
          <div className="terminal-title">{contact.terminalTitle}</div>
        </div>

        <div className="contact-terminal-content">
          <div className="contact-terminal-grid">
            {/* Left column: inquiry terminal */}
            <div className="contact-info-panel">
              <span className="contact-terminal-label">{contact.terminalLabel}</span>
              <h3 className="contact-terminal-statement">{contact.terminalStatement}</h3>

              <div className="contact-metadata-slots">
                <div className="contact-metadata-slot">
                  <div className="contact-slot-header">
                    <MorphIcon icon={MapPin} size={14} className="contact-metadata-icon" />
                    <span className="contact-slot-tag">{contact.locLabel}</span>
                  </div>
                  <span className="contact-metadata-text">{personalData.location}</span>
                </div>
                <div className="contact-metadata-slot">
                  <div className="contact-slot-header">
                    <MorphIcon icon={Calendar} size={14} className="contact-metadata-icon" />
                    <span className="contact-slot-tag">{contact.availLabel}</span>
                  </div>
                  <span className="contact-metadata-text">{personalData.availabilityDetail}</span>
                </div>
              </div>
            </div>

            {/* Right column: interactive channels */}
            <div className="contact-channels-panel">
              <a
                href={`mailto:${EMAIL}`}
                className="email-glass-banner"
                onClick={handleEmailClick}
              >
                <div className="email-banner-header">
                  <MorphIcon icon={copied ? Check : Mail} size={14} />
                  <span>{copied ? 'Copied to clipboard!' : contact.emailBannerHeader}</span>
                </div>
                <div className="email-banner-address">{EMAIL}</div>
              </a>

              <div className="social-glass-grid">
                {personalData.socialLinks.github ? (
                <a
                  href={personalData.socialLinks.github}
                  className="social-glass-item"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="social-glass-icon">
                    <Github size={20} />
                  </div>
                  <div className="social-glass-info">
                    <span className="social-glass-name">{contact.githubLabel}</span>
                  </div>
                </a>
                ) : null}

                <a
                  href={personalData.socialLinks.linkedin}
                  className="social-glass-item"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="social-glass-icon">
                    <Linkedin size={20} />
                  </div>
                  <div className="social-glass-info">
                    <span className="social-glass-name">{contact.linkedinLabel}</span>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
