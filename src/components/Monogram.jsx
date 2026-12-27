import { personalData } from '../data';
import './styles/Monogram.css';

/** Stands in for a photo until one is set in personal.json / sections.json. */
function Monogram({ className = '' }) {
  return (
    <div className={`monogram ${className}`} role="img" aria-label={personalData.name}>
      <span aria-hidden="true">{personalData.initials}</span>
    </div>
  );
}

export default Monogram;
