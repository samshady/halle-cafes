# ☕ Halle Cafés • Guide & Tracker

A mobile-first, local-first Progressive Web App (PWA) to discover cafes in Halle (Saale), check live opening hours, break decision fatigue, and log personal ratings and visits. Hosted on **Cloudflare Workers Static Assets** at [cafes.samshady.dev](https://cafes.samshady.dev) with zero backend infrastructure.

Themed in **Catppuccin Mocha** dark mode with warm coffee accents, inspired by Sam's personal projects and workstation styling.

---

## ✨ Features

- **95 Halle Cafes Mapped**: Pre-populated with coordinates, street addresses, opening hours, and vibe tags derived from Sam's curated list and OpenStreetMap.
- **🎲 "Pick For Me" Decision Solver**: Random roulette spinner that shuffles through currently open and filtered cafes to break the habit of always going to the same spot (like *7 Gramm* next to uni).
- **🕒 Timezone-Aware Live Hours**: Evaluates OSM opening hour strings (including `24/7` and continuous-midnight `00:00-24:00` schedules) against `Europe/Berlin` time to show real-time badges (🟢 Open Now, 🟡 Closing Soon, 🔴 Closed) plus full weekly schedules.
- **📍 GPS Distance & Walking Time**: Tap *Near Me* to calculate exact walking distance (e.g. `450 m • 6 min walk`) using the Haversine formula.
- **✍️ Personal Visit & Rating Tracker**:
  - Mark places as *Visited* or *Want to Go*.
  - 1-5 Star interactive personal rating.
  - Notes for drinks ordered, table availability, or vibe.
  - LocalStorage persistence + **1-Click JSON Backup Export & Restore**.
- **🗺️ Native Navigation Links**: Direct deep links to start walking navigation in **Google Maps** or **Apple Maps**.
- **📱 Mobile-First PWA**: Responsive split/tab layout, bottom navigation, touch targets (>44px), offline caching via Service Worker, and installable on iOS / Android home screens.

---

## 🚀 Quick Start (Local Preview)

No npm install required! Run a local web server:

```bash
# Using Python:
python3 -m http.server 7012

# Or using Node:
npx serve -l 7012 .
```

Open [http://localhost:7012](http://localhost:7012) in your browser (or on your phone over the local network / Tailscale).

---

## 🧪 Running Tests & CI

The unit test suite validates DOM contracts, opening hours parsing and clock-deterministic status checks (`Europe/Berlin`), filtering/sorting, map fallbacks, LocalStorage state, and quality gates:

```bash
# Fast unit test suite (also run in CI)
npm test

# Browser/CDP responsive and full end-to-end checks
npm run test:responsive
npm run test:e2e
```

GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) runs `npm test` on every push to `main` (Node 22 with `actions/checkout@v7` and `actions/setup-node@v7`). Legacy GitHub Pages publishing is disabled.

---

## 🔄 Data Pipeline & Enrichment

1. **OpenStreetMap Base (`scripts/build_dataset.py`)**:
   - Queries OpenStreetMap / Overpass for Halle (Saale) cafes.
   - Merges curated venues, corrects typos, and outputs `js/data.js` and `data/cafes.json`.
   ```bash
   npm run build:data
   ```

2. **Google Places API Enrichment (`scripts/enrich_google.py`)** *(Optional)*:
   - If you have a Google Cloud API Key with Places API (New) enabled, run:
   ```bash
   export GOOGLE_PLACES_API_KEY="AIzaSy..."
   npm run enrich:google
   ```
   - Fetches official Google ratings, total review counts, and price levels.

---

## 🌐 Deploying to Cloudflare (`cafes.samshady.dev`)

Production deploys run from this repo via [`scripts/deploy.sh`](scripts/deploy.sh), which runs `npm test`, assembles a clean `dist/` bundle with security/cache headers and `robots.txt` via [`scripts/build_dist.py`](scripts/build_dist.py), and deploys to the `samshady-halle-cafes` Cloudflare Worker (`wrangler.jsonc`):

```bash
./scripts/deploy.sh
```

Note: When changing cached app assets in `js/`, `css/`, or `index.html`, bump `CACHE_NAME` in `sw.js` so installed PWAs refresh their offline cache on activation.
