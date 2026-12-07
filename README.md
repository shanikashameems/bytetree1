# ByteTree website

A premium ByteTree website served by a Node.js/Express application. The homepage includes a circular multilingual loading screen and a scroll-controlled video sequence.

## Requirements

- Node.js 20 or later
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a production start:

```bash
npm start
```

The Express server serves the site and its assets from the repository root. The front end is rendered by the browser using HTML, CSS and JavaScript; Node.js runs the server and serves the application.

## Homepage scroll animation asset

The hero uses the provided 117-frame sequence converted into one 3.9-second, 30 fps H.264 MP4. Scroll position controls the paused video's playback time.

Download the prepared asset ZIP and extract it into the repository root, merging its `assets/` folder with the existing one.

Required files:

- `assets/hero-sequence.mp4`
- `assets/hero-poster.webp`

The circular preloader tracks the MP4 download progress and cycles through Hello, Bonjour, Vanakkam, Namaskaram, Namaste, Sat Sri Akal, Adaab and Swagatam. When the experience is ready, the loading screen wipes upward to reveal the homepage.

## Project structure

- `index.html` — homepage structure and SEO metadata
- `styles.css` — cobalt/ivory brand system, responsive layouts, preloader and sticky hero styling
- `script.js` — video download progress, greeting sequence, scroll-to-time control, navigation and reveal effects
- `server.js` — Node.js Express server
- `package.json` — runtime dependencies and scripts
- `assets/logo.webp` — supplied ByteTree logo
- `assets/hero-sequence.mp4` — scroll-controlled hero video (add from supplied asset ZIP)
- `assets/hero-poster.webp` — hero poster image (add from supplied asset ZIP)

## Before public launch

- Confirm official contact details and social links.
- Connect partnership and course CTAs to real forms or inbox destinations.
- Add confirmed team profiles and approved campus photography.
- Review legal/privacy requirements.
