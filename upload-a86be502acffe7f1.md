# Brighton fan hub

A Brighton & Hove Albion fan hub built with React and Vite: a squad builder on a pitch (drag to swap, formations, undo), player form and cards, injuries, the Premier League table, matches with odds, news, the head coach, transfers and the stadium. "Update now" pulls live data from ESPN's public feed.

**Live site:** https://otar-matcha.github.io/brighton-hub/

## Run locally

```bash
npm install
npm run dev      # dev server
npm run build    # production build in dist/
```

## Deploy

Every push to `main` builds the app and publishes it to GitHub Pages through `.github/workflows/deploy.yml`.

## Layout

- `src/seed.js` – starting data snapshot (22 Dec 2026)
- `src/lib/logic.js` – form scores, formations, odds model, table maths
- `src/lib/live.js` – ESPN jobs: Table, Matches, Squad, News
- `src/lib/storage.js` – localStorage (team, photos, fitness, cached live data)
- `src/components/` – Header, Team (pitch and drag), Sections, PlayerDialog
- `src/App.jsx` – state and wiring
