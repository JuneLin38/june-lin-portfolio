import { useEffect, useRef, useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** True when reveal animations should be skipped entirely. */
export const shouldSkipReveal = () =>
  typeof IntersectionObserver === 'undefined' ||
  window.matchMedia(REDUCED_MOTION_QUERY).matches;

/**
 * Observes an element and reports when it enters the viewport.
 *
 * Replaces framer-motion's `whileInView` at ~0 bundle cost. One observer per
 * group: the container is observed and its children stagger via CSS, rather
 * than one observer per animated element.
 *
 * Starts as visible when IntersectionObserver is unavailable or the user
 * prefers reduced motion, so content is never trapped at opacity 0. Resolving
 * that in the initial state (rather than a setState inside the effect) avoids a
 * cascading second render.
 *
 * Options are primitives so the effect does not re-run on every render
 * (Vercel `rerender-dependencies`).
 *
 * @returns {[React.RefObject<HTMLElement>, boolean]} ref to attach, and visibility
 */
export function useInView({ rootMargin = '0px', threshold = 0, once = true } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(shouldSkipReveal);

  useEffect(() => {
    const element = ref.current;
    if (!element || shouldSkipReveal()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setInView(false);
          }
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, threshold, once]);

  return [ref, inView];
}
