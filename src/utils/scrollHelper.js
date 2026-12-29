const DESKTOP_BREAKPOINT = 1024;
const NAV_OFFSET_MOBILE = 90;
const NAV_OFFSET_DESKTOP = 104;

/** Smooth unless the user asked for reduced motion. */
const scrollBehavior = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

/** Scrolls a section into view, clearing the fixed navigation. */
export const scrollToSection = (id) => {
  const element = document.getElementById(id);
  if (!element) return;

  const bodyTop = document.body.getBoundingClientRect().top;
  const elementTop = element.getBoundingClientRect().top;
  const navOffset =
    window.innerWidth < DESKTOP_BREAKPOINT ? NAV_OFFSET_MOBILE : NAV_OFFSET_DESKTOP;

  window.scrollTo({ top: elementTop - bodyTop - navOffset, behavior: scrollBehavior() });
};

export const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
};
