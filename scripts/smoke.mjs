/**
 * Mounts the real App in jsdom and asserts the page actually rendered.
 *
 * The content-driven architecture fails quietly: a renamed JSON key or a bad
 * data shape yields a blank block, and `vite build` still succeeds. This is the
 * cheapest check that the page is not silently empty.
 *
 * Runs the built app through Vite's SSR transform so JSX and CSS imports resolve
 * exactly as they do in the real build.
 *
 * Usage: npm run smoke
 */

import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'https://example.com/',
  pretendToBeVisual: true,
});

// Minimal browser surface the app touches that jsdom does not implement.
// IntersectionObserver is deliberately left undefined: useInView falls back to
// "visible immediately", which is the path this test wants to exercise.
dom.window.matchMedia = (query) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
try {
  Object.defineProperty(globalThis, 'navigator', {
    value: dom.window.navigator,
    configurable: true,
    writable: true,
  });
} catch {
  // Ignore if navigator is non-configurable on current Node runtime
}
globalThis.requestAnimationFrame = (callback) => dom.window.setTimeout(() => callback(Date.now()), 0);
globalThis.cancelAnimationFrame = (id) => dom.window.clearTimeout(id);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const failures = [];
const originalError = console.error;
console.error = (...args) => {
  failures.push(args.map(String).join(' '));
  originalError(...args);
};

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const { default: App } = await server.ssrLoadModule('/src/App.jsx');
  const data = await server.ssrLoadModule('/src/data/index.js');
  const { createRoot } = await import('react-dom/client');
  const { createElement } = await import('react');
  const { act } = await import('react');

  const root = createRoot(dom.window.document.getElementById('root'));
  await act(async () => {
    root.render(createElement(App));
  });

  const html = dom.window.document.getElementById('root').innerHTML;
  const text = dom.window.document.body.textContent;

  const assertions = [
    ['root is not empty', html.length > 1000],
    ['renders the name', text.includes(data.personalData.name)],
    ['renders derived section numbering', data.navigationData.sections.every((s, i) =>
      text.includes(`// ${String(i + 1).padStart(2, '0')}. ${data.sectionsData[s.id].label}`))],
    ['renders the last section number', text.includes('// 05. CONTACT')],
    ['omits the Source Code button when a project has no link',
      dom.window.document.querySelectorAll('.project-link').length === data.projectsData.filter((p) => p.link).length],
    ['renders every project card', dom.window.document.querySelectorAll('.project-card').length === data.projectsData.length],
    ['renders every skill category', dom.window.document.querySelectorAll('.skills-card').length === data.skillsData.length],
    ['renders every timeline entry', dom.window.document.querySelectorAll('.timeline-item').length ===
        data.experienceData.length + data.educationData.length + data.activitiesData.length],
    ['renders every nav link', dom.window.document.querySelectorAll('.navbar-link').length === data.navigationData.sections.length],
    ['assembles the email address', text.includes(`${data.personalData.email.user}@${data.personalData.email.domain}`)],
    ['no undefined leaked into the DOM', !text.includes('undefined')],
    ['reveal groups became visible', dom.window.document.querySelectorAll('.reveal-group.is-visible').length > 0],
    ['no error boundary fallback', !text.includes('Something went wrong')],
  ];

  const failed = assertions.filter(([, passed]) => !passed);

  for (const [name, passed] of assertions) {
    console.log(`  ${passed ? 'ok  ' : 'FAIL'} ${name}`);
  }

  if (failures.length > 0) {
    console.log(`\nsmoke — ${failures.length} console error(s) during render`);
  }

  if (failed.length > 0 || failures.length > 0) {
    console.log(`\nsmoke — FAILED (${failed.length} assertion(s))`);
    process.exitCode = 1;
  } else {
    console.log(`\nsmoke — OK (${assertions.length} assertions)`);
  }
} finally {
  await server.close();
}
