# ByteTree website

A premium ByteTree website with a Node.js/Express server and a scroll-controlled homepage frame sequence.

## Requirements

- Node.js 20 or later
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a normal production start:

```bash
npm start
```

The Express server serves the website from the repository root. The front end uses semantic HTML, CSS and browser JavaScript; Node.js runs the web server and serves the app and static assets.

## Homepage scroll sequence

The homepage hero uses a 117-frame, 16:9 WebP sequence and maps scroll progress to the matching frame on a canvas.

Download the prepared frame bundle and extract it from the repository root, merging its `assets/` folder with the existing one:

- Expected directory: `assets/scroll-frames/`
- Expected files: `frame-001.webp` through `frame-117.webp`
- Source: 117 frames at approximately 30 fps, converted to 1600 × 900 WebP.

The circular greeting preloader displays eight greetings and fills its progress ring while the sequence frames load. It then wipes upward to reveal the homepage.

## Project structure

- `index.html` — homepage structure and SEO metadata
- `styles.css` — brand system, responsive layouts, preloader, scroll-stage styling and reduced-motion support
- `script.js` — frame preloading, scroll-to-frame rendering, navigation and reveal effects
- `server.js` — Node.js Express server
- `package.json` — runtime and scripts
- `assets/logo.webp` — supplied ByteTree logo
- `assets/scroll-frames/` — scroll-controlled hero frames (added from the supplied bundle)

## Before public launch

- Confirm official contact details and social links.
- Connect partnership and course CTAs to real forms or inbox destinations.
- Add confirmed team profiles and approved campus photography.
- Review legal/privacy requirements.
- Confirm the frame bundle has been extracted into `assets/scroll-frames/`.
