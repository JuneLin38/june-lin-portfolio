import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { Sun, Moon, Menu, X } from 'lucide';
import Monogram from './Monogram';
import MorphIcon from './MorphIcon';
import { scrollToSection, scrollToTop } from '../utils/scrollHelper';
import { personalData, navigationData } from '../data';
import './styles/Navbar.css';

/** Derived from personal.json so the brand never drifts from the name. */
const BRAND_PARTS = personalData.name.toUpperCase().split(' ');

/** How long to ignore the scroll spy after a nav click, so it does not fight the smooth scroll. */
const SCROLL_SPY_LOCK_MS = 1000;

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input, select, textarea';

function Navbar({ theme, toggleTheme }) {
  const [activeSection, setActiveSection] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isScrollingRef = useRef(false);
  const timeoutRef = useRef(null);
  const navRef = useRef(null);

  // Subscribes to a derived boolean rather than the raw scroll position, so this
  // re-renders twice per page rather than on every scroll frame.
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll spy: highlights the section currently occupying the middle of the
  // viewport. Purely decorative, so it is skipped where unsupported rather than
  // being allowed to take the whole navigation down.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const sections = document.querySelectorAll('section[id]');

    const observer = new IntersectionObserver(
      (entries) => {
        if (isScrollingRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { root: null, rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      observer.disconnect();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Lock page scroll behind the mobile menu.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Escape to close, Tab cycles within the menu.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        return;
      }

      if (event.key !== 'Tab' || !navRef.current) return;

      const focusable = navRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        last.focus();
        event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === last) {
        first.focus();
        event.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = useCallback((id) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    isScrollingRef.current = true;
    scrollToSection(id);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      isScrollingRef.current = false;
    }, SCROLL_SPY_LOCK_MS);
  }, []);

  const isDark = theme === 'dark';

  return (
    <>
      <a href="#main-content" className="skip-link">
        {navigationData.skipLinkText}
      </a>

      {mobileMenuOpen ? (
        <div className="mobile-menu-overlay" onClick={() => setMobileMenuOpen(false)} />
      ) : null}

      <header
        ref={navRef}
        className={`navbar ${scrolled ? 'scrolled' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}
      >
        {/* Desktop sidebar profile area */}
        <div className="navbar-profile">
          {personalData.photo ? (
            <img
              src={personalData.photo}
              alt={personalData.name}
              className="navbar-avatar"
              width="1045"
              height="1566"
              loading="eager"
              decoding="async"
            />
          ) : (
            <Monogram className="navbar-avatar" />
          )}
          <h2 className="navbar-name">{personalData.name}</h2>
        </div>

        <div className="navbar-container">
          <a
            href="#main-content"
            className="navbar-brand"
            onClick={(event) => {
              event.preventDefault();
              scrollToTop();
            }}
          >
            {BRAND_PARTS.map((part, partIndex) => (
              <Fragment key={part}>
                {partIndex > 0 ? <span className="brand-divider">|</span> : null}
                <span className="brand-part">{part}</span>
              </Fragment>
            ))}
          </a>

          <nav aria-label="Main Navigation" className="navbar-desktop-nav">
            <ul className="navbar-menu">
              {navigationData.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className={`navbar-link ${activeSection === section.id ? 'active' : ''}`}
                    aria-current={activeSection === section.id ? 'true' : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      handleLinkClick(section.id);
                    }}
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="navbar-actions">
            <button
              type="button"
              onClick={toggleTheme}
              className="theme-toggle"
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            >
              <MorphIcon icon={isDark ? Sun : Moon} size={18} />
            </button>

            <button
              type="button"
              className={`mobile-menu-toggle ${mobileMenuOpen ? 'is-open' : ''}`}
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu-expanded"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              <MorphIcon icon={mobileMenuOpen ? X : Menu} size={20} />
            </button>
          </div>
        </div>

        {/* Sliding theme switch, visible in the desktop sidebar */}
        <div className="navbar-footer-toggle">
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            className="theme-slider-container"
            onClick={toggleTheme}
            aria-label={`Dark mode. Currently ${theme}.`}
          >
            <span className={`theme-slider-track ${theme}`}>
              <span className="theme-slider-icon light-icon" aria-hidden="true">
                <MorphIcon icon={Sun} size={12} />
              </span>
              <span className="theme-slider-gooey-layer">
                <span className="theme-slider-anchor light-anchor" />
                <span className="theme-slider-thumb">
                  <MorphIcon
                    icon={isDark ? Moon : Sun}
                    size={14}
                    className="theme-slider-thumb-icon"
                  />
                </span>
                <span className="theme-slider-anchor dark-anchor" />
              </span>
              <span className="theme-slider-icon dark-icon" aria-hidden="true">
                <MorphIcon icon={Moon} size={12} />
              </span>
            </span>
          </button>
        </div>

        {/* Mobile navigation */}
        <div
          id="mobile-menu-expanded"
          className={`navbar-mobile-content ${mobileMenuOpen ? 'open' : ''}`}
        >
          <nav aria-label="Mobile Navigation">
            <ul className="mobile-menu-links">
              {navigationData.sections.map((section) => (
                <li key={section.id}>
                  <button
                    type="button"
                    className={`mobile-menu-link ${activeSection === section.id ? 'active' : ''}`}
                    aria-current={activeSection === section.id ? 'true' : undefined}
                    onClick={() => handleLinkClick(section.id)}
                  >
                    {section.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}

export default Navbar;
