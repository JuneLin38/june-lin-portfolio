import { useState } from 'react';
import {
  Terminal,
  Cpu,
  Eye,
  Sliders,
  ShieldCheck,
  GitBranch,
  Code,
  Zap,
  Scan,
  Gauge,
  Lock,
  Workflow,
  Users,
  MessageCircle,
} from 'lucide';
import MorphIcon from './MorphIcon';
import SectionHeader from './SectionHeader';
import { useInView } from '../hooks/useInView';
import { skillsData, sectionsData } from '../data';
import './styles/Skills.css';

/**
 * Maps each skill category icon to its primary and hover-morphed operational counterpart.
 */
const CATEGORY_ICONS = {
  terminal: { primary: Terminal, hover: Code },
  cpu: { primary: Cpu, hover: Zap },
  eye: { primary: Eye, hover: Scan },
  sliders: { primary: Sliders, hover: Gauge },
  shield: { primary: ShieldCheck, hover: Lock },
  'git-branch': { primary: GitBranch, hover: Workflow },
  users: { primary: Users, hover: MessageCircle },
};

function SkillCard({ category, cardIndex }) {
  const [hovered, setHovered] = useState(false);
  const iconPair = CATEGORY_ICONS[category.icon] ?? { primary: Terminal, hover: Code };
  const currentIcon = hovered ? iconPair.hover : iconPair.primary;

  return (
    <div
      className="skills-card reveal-item"
      style={{ '--reveal-index': cardIndex }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
    >
      <div className="skills-category">
        <MorphIcon icon={currentIcon} size={18} className="skills-category-icon" />
        <h3>{category.title}</h3>
      </div>
      <div className="skills-list">
        {category.skills.map((skill) => (
          <span key={skill} className="skill-tag">
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}

function Skills({ id, index }) {
  const { skills } = sectionsData;
  const [gridRef, gridInView] = useInView({ rootMargin: '-100px', once: true });

  return (
    <section id={id}>
      <SectionHeader
        index={index}
        label={skills.label}
        title={skills.title}
        subtitle={skills.subtitle}
      />

      <div
        ref={gridRef}
        className={`skills-grid reveal-group reveal-group--tile ${gridInView ? 'is-visible' : ''}`}
      >
        {skillsData.map((category, cardIndex) => (
          <SkillCard
            key={category.id}
            category={category}
            cardIndex={cardIndex}
          />
        ))}
      </div>
    </section>
  );
}

export default Skills;

