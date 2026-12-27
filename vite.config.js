import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
/** Adds the tags that need the site's full public address, when it is known. */
const siteUrlTags = () => ({
  name: 'site-url-tags',
  transformIndexHtml() {
    if (!process.env.SITE_URL) return [];
    const url = `${process.env.SITE_URL.replace(/\/+$/, '')}/`;
    const image = `${url}assets/og_preview.jpg`;
    const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' });
    return [
      { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
      meta({ property: 'og:url', content: url }),
      meta({ property: 'og:image', content: image }),
      meta({ property: 'og:image:width', content: '1200' }),
      meta({ property: 'og:image:height', content: '630' }),
      meta({ name: 'twitter:image', content: image }),
    ];
  },
});

export default defineConfig({
  // Relative paths: the site is served from a GitHub Pages project subpath.
  base: './',
  plugins: [react(), siteUrlTags()],
  build: {
    rollupOptions: {
      output: {
        // The React runtime changes only on a dependency bump, while app code
        // changes on every content edit. Splitting them lets returning visitors
        // reuse the cached vendor chunk, and makes the size split visible in
        // the build output.
        manualChunks: (id) =>
          /node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id) ? 'react' : undefined,
      },
    },
  },
});
