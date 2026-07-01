# WATCH by GODEN CREATIVE

Anime, donghua & komik streaming UI — Neon Shōnen theme. Wraps the GODENPG v2 API behind a React + Vite SPA served at `watch.godenpg.dev`.

## Stack

- **React 19** + **Vite 7** — SPA with client-side routing
- **Tailwind CSS** — utility-first styling with custom neon theme
- **HLS.js** — adaptive streaming player
- **GODENPG v2 API** — anime, donghua, komik, adult content

## API Integration

Live API at `https://api.godenpg.dev/v1/` — nginx injects Bearer key server-side.

Config locations:
- `src/services/api.js` — API client
- `src/services/index.js` — exports live api
- `vite.config.js` — dev proxy (`/api/*` → `api.godenpg.dev/v1/*`)
- `/www/server/panel/vhost/rewrite/watch.godenpg.dev.conf` — prod nginx proxy

## Dev

```bash
npm install
npm run dev      # dev server with API proxy
npm run build    # production build → dist-new/
```
