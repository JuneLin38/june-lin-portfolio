import { useEffect, useRef, useState } from 'react';
import { Code, ArrowUpRight } from 'lucide';
import MorphIcon from './MorphIcon';
import ProjectVisual from './ProjectVisual';
import SectionHeader from './SectionHeader';
import { useInView } from '../hooks/useInView';
import { projectsData, sectionsData } from '../data';
import './styles/Projects.css';

/** Tracks the pointer inside a card so the CSS spotlight gradient can follow it. */
const handleMouseMove = (event) => {
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();

  card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
  card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
};

function ProjectCard({ project, cardIndex, sourceCodeLabel }) {
  const [linkHovered, setLinkHovered] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (!project.video || typeof window === 'undefined' || !window.matchMedia) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncReducedMotion = (prefersReducedMotion, isInitial) => {
      const video = videoRef.current;
      if (!video) return;
      if (prefersReducedMotion) {
        video.removeAttribute('autoplay');
        video.pause();
      } else if (!isInitial) {
        video.setAttribute('autoplay', '');
        const playResult = video.play?.();
        if (playResult && typeof playResult.catch === 'function') {
          playResult.catch(() => {});
        }
      }
    };

    syncReducedMotion(reducedMotionQuery.matches, true);
    const onChange = (event) => syncReducedMotion(event.matches, false);
    reducedMotionQuery.addEventListener('change', onChange);
    return () => reducedMotionQuery.removeEventListener('change', onChange);
  }, [project.video]);

  return (
    <article
      className="project-card project-row-card reveal-item"
      style={{ '--reveal-index': cardIndex }}
      onMouseMove={handleMouseMove}
    >
      <div className="project-media-wrapper">
        {project.video ? (
          <video
            ref={videoRef}
            src={project.video}
            autoPlay
            loop
            muted
            playsInline
            loading="lazy"
            preload="metadata"
            width="800"
            height="450"
            className="project-media"
          />
        ) : project.image ? (
          <img
            src={project.image}
            alt={project.title}
            className="project-media"
            width="800"
            height="450"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <ProjectVisual name={project.visual} />
        )}
      </div>

      <div className="project-info">
        {project.category ? (
          <span className="project-category">{project.category}</span>
        ) : null}
        <h3 className="project-name">{project.title}</h3>
        <p className="project-description">{project.description}</p>

        {project.link ? (
          <a
            href={project.link}
            className="project-link"
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => setLinkHovered(true)}
            onMouseLeave={() => setLinkHovered(false)}
            onFocus={() => setLinkHovered(true)}
            onBlur={() => setLinkHovered(false)}
          >
            <MorphIcon
              icon={linkHovered ? ArrowUpRight : Code}
              size={14}
            />
            {sourceCodeLabel}
          </a>
        ) : null}
      </div>
    </article>
  );
}

function Projects({ id, index }) {
  const { projects } = sectionsData;
  const [containerRef, containerInView] = useInView({ rootMargin: '-100px', once: true });

  return (
    <section id={id} className="projects-section">
      <SectionHeader
        index={index}
        label={projects.label}
        title={projects.title}
        subtitle={projects.subtitle}
      />

      <div
        ref={containerRef}
        className={`projects-rows-wrapper reveal-group reveal-group--card ${
          containerInView ? 'is-visible' : ''
        }`}
      >
        {projectsData.map((project, cardIndex) => (
          <ProjectCard
            key={project.id}
            project={project}
            cardIndex={cardIndex}
            sourceCodeLabel={projects.sourceCodeLabel}
          />
        ))}
      </div>
    </section>
  );
}

export default Projects;

