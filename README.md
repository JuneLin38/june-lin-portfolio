# June Lin — Portfolio

**Live:** <https://junelin38.github.io/june-lin-portfolio/>

A single-page portfolio built with React and Vite. The design is based on Yih-Cherng Lin's portfolio.

## Change the content

All text lives in `src/data/`:

| To change | Edit |
| --- | --- |
| Name, bio, email, LinkedIn, stats | `personal.json` |
| Project cards | `projects.json` |
| Skills | `skills.json` |
| Jobs, education, activities | `experience.json`, `education.json`, `activities.json` |
| Section headings | `sections.json` |
| Resume | replace `public/assets/June-Lin-Resume.pdf` |

### Add photos

Photos must be WebP. Put a JPG or PNG in `public/assets/` and run `npm run optimize:images` to convert it.

- Large portrait (3:4): in `sections.json`, under `about`, add `"profileImage": "./assets/portrait.webp"` and `"profileImageAlt": "..."`.
- Small round photo in the menu: in `personal.json`, add `"photo": "./assets/avatar.webp"`.
- Company or university logo: put a transparent WebP in `public/assets/logos/`, then add `"logo": "./assets/logos/name.webp"` to the entry in `experience.json`, `education.json` or `activities.json`. Add `"logoDark"` with a second file if the logo is hard to see in dark mode.
- Project photo: in `projects.json`, add `"image": "./assets/name.webp"` to the card. It replaces the drawing.

Until then the site shows a "JL" monogram.

## Run it

```bash
npm install
npm run dev
npm run check    # tests and production build
```

## Publish it

Push to the `main` branch of a GitHub repository, then set **Settings → Pages → Source** to **GitHub Actions**. Every push after that updates the site.
