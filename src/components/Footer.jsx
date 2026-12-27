import { scrollToSection } from '../utils/scrollHelper';
import { navigationData } from '../data';
import './styles/Footer.css';

function Footer() {
  return (
    <footer>
      <div className="footer-container container">
        <div className="footer-links">
          {navigationData.sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="footer-link"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(section.id);
              }}
            >
              {section.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
