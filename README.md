# ByteTree website

A premium ByteTree website served by Node.js and Express. The homepage includes a multilingual circular preloader and a scroll-controlled hero video assembled from the supplied 117-frame sequence.

## Requirements

- Node.js 20 or later
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a normal start:

```bash
npm start
```

The Express server serves the website and static assets from the repository root. The browser front end uses HTML, CSS and JavaScript; Node.js runs the web server.

## Homepage scroll animation

The hero uses the supplied 117-frame sequence encoded as a compact H.264 MP4. The browser assembles the video from the ordered Base64 text segments in:

`assets/hero-video-parts/`

The script then decodes the video and maps page scroll progress to the video's current time. The hero is pinned while the sequence plays through on scroll.

No manual video extraction is needed. Keep all part files in place and preserve their names.

## Loading experience

The cobalt-blue preloader:
- Cycles through Hello, Bonjour, Vanakkam, Namaskaram, Namaste, Sat Sri Akal, Adaab and Swagatam.
- Shows an outer rotating circular arc and an inner circular progress ring.
- Updates the percentage using video-download bytes, greeting progress and page/font readiness.
- Wipes upward to reveal the homepage after the required assets and intro sequence are ready.

## Project structure

- `index.html` — homepage structure and metadata
- `styles.css` — cobalt/ivory identity, responsive layouts, preloader and scroll-stage styling
- `script.js` — video assembly, download progress, scroll-to-time scrubbing, navigation and reveal effects
- `server.js` — Node.js Express server
- `package.json` — scripts and dependencies
- `assets/logo.webp` — supplied ByteTree logo
- `assets/hero-video-parts/` — ordered video data segments used by the hero

## Before public launch

- Confirm official contact details and social links.
- Connect partnership and course CTAs to real forms or inbox destinations.
- Add approved team profiles and campus photography.
- Review legal/privacy requirements.
