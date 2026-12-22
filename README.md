# Ilia Minimal Portfolio

Super minimalist React portfolio and resume page.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Edit content

Profile, jobs and skills are in `src/App.jsx`. Shared navigation and
contact details are in `src/Interface.jsx`. The ordered `reel` in
`vite.config.js` pairs case slugs with video frame keys. The homepage
selection in `src/work/Archive.jsx` is independent of the reel.
Upcoming titles stay plain text until a case is ready.

## Work

`npm run build` writes the public site to `dist`, including physical
`work/<slug>/index.html` files for GitHub Pages. Run `npm run preview` and
open `/portfolio/work/`. The EverWorker case and media are excluded.

For a local review with EverWorker, run `npm run build -- --mode drafts`,
then `npm run preview -- --mode drafts --host 127.0.0.1 --port 4174`.
Never publish `dist-drafts`. The development server serves raw public assets;
use the production build for sharing.

The export in `src/work/projects.json` retains the original frame keys.
Edit personal copy in `src/work/narrative.json`, keyed by slug and zero-based
chapter index. Keep `public/omburo` paths relative to the Vite base.
