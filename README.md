# prasanth-portfolio

My personal developer portfolio — a dark, animation-heavy single-page site built with React + Vite.

## What's in here

- Animated hero with particle canvas background
- Scroll-triggered section reveals (intersection observer based, no heavy libs)
- Magnetic hover buttons, staggered text animations, gradient accents
- Timeline layout for work experience
- Project cards with hover effects
- Fully responsive — works on mobile, tablet, desktop
- Fast — no external animation libraries, pure CSS transitions + canvas

## Tech

- React 18
- Vite 6
- Vanilla CSS (no Tailwind, no styled-components)
- HTML5 Canvas for the particle field

## Run locally

```bash
# clone it
git clone https://github.com/YOUR_USERNAME/prasanth-portfolio.git
cd prasanth-portfolio

# install deps
npm install

# start dev server
npm run dev
```

Opens at `http://localhost:3000`

## Build for production

```bash
npm run build
```

Output goes to `dist/`. You can deploy that folder to Vercel, Netlify, GitHub Pages, or any static host.

## Deploy to GitHub Pages (optional)

1. Install the gh-pages package:
   ```bash
   npm install -D gh-pages
   ```

2. Add to `package.json` scripts:
   ```json
   "deploy": "gh-pages -d dist"
   ```

3. Set `base` in `vite.config.js` to your repo name:
   ```js
   base: '/prasanth-portfolio/'
   ```

4. Run:
   ```bash
   npm run build
   npm run deploy
   ```

## Customize

- **Colors** — CSS variables are at the top of `src/Portfolio.jsx` (look for `:root`). Change `--accent`, `--accent2`, `--accent3` for a different palette.
- **Content** — all text, experience entries, projects, and skills are defined as plain data objects inside the component. Easy to update.
- **Links** — search for `linkedin.com` and `github.com` in the contact section and replace with your actual profile URLs.
- **Photo** — drop a headshot into `public/` and add an `<img>` in the hero or about section.

## License

MIT
