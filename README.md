# Ilia Minimal Portfolio

Personal React portfolio with a project reel, visual case studies and product stories.

## Run locally

```bash
npm ci
npm run dev
```

## Check and build

```bash
npm test
npm run build
```

## Edit content

Profile, jobs and skills are in `src/App.jsx`. Shared navigation and
contact details are in `src/Interface.jsx`. The two synchronized cuts of the
homepage film and their posters are in `public/reel`. The frame markers in
`src/work/reel.json` control the case links and return positions for both cuts.
The homepage selection in `src/work/Archive.jsx` is independent of the reel.
Choose its preview clips by media key in `previews` in `vite.config.js`.
Upcoming titles stay plain text until a case is ready.

## Work

`npm run build` writes the public site to `dist`, including physical
`work/<slug>/index.html` files for GitHub Pages. Run `npm run preview` and
open `/portfolio/work/`. The EverWorker case and media are excluded.

For local review with the optional untracked EverWorker export in
`src/work/drafts/` and its matching media and demo, run `npm run build -- --mode drafts`,
then `npm run preview -- --mode drafts --host 127.0.0.1 --port 4174`.
Never publish `dist-drafts`. The development server serves raw public assets;
use the production build for sharing.

The export in `src/work/projects.json` retains the original frame keys.
Edit personal copy in `src/work/narrative.json`, keyed by slug and zero-based
chapter index. Keep `public/omburo` paths relative to the Vite base.

See [CASE_STUDIES.md](CASE_STUDIES.md) for product story sources and editorial limits.
