import { useEffect, useRef, useState } from 'react';
import { Mail, Check, MapPin } from 'lucide';
import MorphIcon from './MorphIcon';
import Github from './icons/Github';
import Linkedin from './icons/Linkedin';
import SectionHeader from './SectionHeader';
import { personalData, sectionsData } from '../data';
import './styles/Contact.css';

/** Assembled from parts in personal.json rather than stored as one literal string. */
const EMAIL = `${personalData.email.user}@${personalData.email.domain}`;

/** One contact detail. Every slot shares this markup so they always line up. */
function ContactSlot({ icon, label, value, href, external = false, onClick }) {
  const content = (
    <>
      <span className="contact-slot-header">
        {icon}
        <span className="contact-slot-tag">{label}</span>
      </span>
      <span className="contact-slot-value">{value}</span>
    </>
  );

  if (!href) return <div className="contact-slot">{content}</div>;

  return (
    <a
      href={href}
      className="contact-slot contact-slot--link"
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {content}
    </a>
  );
}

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
          <span className="contact-terminal-label">{contact.terminalLabel}</span>
          <h3 className="contact-terminal-statement">{contact.terminalStatement}</h3>

          <div className="contact-slots">
            <ContactSlot
              icon={<MorphIcon icon={MapPin} size={16} />}
              label={contact.locLabel}
              value={personalData.location}
            />
            <ContactSlot
              icon={<MorphIcon icon={copied ? Check : Mail} size={16} />}
              label={copied ? contact.emailCopiedLabel : contact.emailLabel}
              value={EMAIL}
              href={`mailto:${EMAIL}`}
              onClick={handleEmailClick}
            />
            <ContactSlot
              icon={<Linkedin size={16} />}
              label={contact.linkedinLabel}
              value={personalData.name}
              href={personalData.socialLinks.linkedin}
              external
            />
            {personalData.socialLinks.github ? (
              <ContactSlot
                icon={<Github size={16} />}
                label={contact.githubLabel}
                value={personalData.name}
                href={personalData.socialLinks.github}
                external
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
