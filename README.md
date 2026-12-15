# Laurier Simulator

A static, browser-based explorer for **Wilfrid Laurier University (Waterloo, Ontario)** — inspired by [McMaster Simulator](https://mcmastersimulator.com/).

Walk the Waterloo campus with **Google Street View** (when an API key is set), browse a campus map, collect **passport stamps** at landmarks, run **missions**, and chase a **daily challenge**.

> Unofficial fan project — not affiliated with Wilfrid Laurier University.

## What it is (and isn’t)

**McMaster Simulator** is a custom Three.js 1:1 stylised 3D campus (OpenStreetMap footprints + AWS terrain), with multiplayer, bikes, and a deep passport/mission loop. Recreating that mesh for Laurier is out of scope for a static Pages site.

**Laurier Simulator** keeps the *feel* of that product (student card, daily challenge, passport, missions, campus map, Street View jump) but explores the real Waterloo campus through:

- **Google Maps JavaScript API** + **Street View panorama** (primary)
- **Places-ready** loader (`libraries=places`) — campus POIs are curated locally so you don’t need Places billing for the default experience
- **OpenStreetMap + Leaflet fallback** when no API key is present (so the UI is still playable)

## Quick start (local)

```bash
# from this folder
python3 -m http.server 8080
# open http://localhost:8080
```

Any static file server works (`npx serve`, VS Code Live Server, GitHub Pages, etc.).  
Use a local server (not `file://`) so Maps / module-free scripts and referrer-restricted keys behave correctly.

## Google Maps API key

1. Create a key in [Google Cloud Console](https://console.cloud.google.com/google/maps-apis).
2. Enable **Maps JavaScript API** (required). Optionally enable Places if you extend the app.
3. Copy `js/config.example.js` → `js/config.js`.
4. Set:

```js
window.LAURIER_SIM_CONFIG = {
  googleMapsApiKey: "YOUR_KEY_HERE",
  mapsScriptUrl: "",
};
```

5. **Do not commit `js/config.js`** — it is listed in `.gitignore`. Commit only `config.example.js`.

### Restrict the key by HTTP referrer

In Cloud Console → Credentials → your key → Application restrictions → **HTTP referrers**:

```
https://YOURUSER.github.io/*
https://YOURUSER.github.io/REPO_NAME/*
http://localhost:*/*
http://127.0.0.1:*/*
```

API restrictions: limit to **Maps JavaScript API** (and others you actually use).

Without a key, the app shows an OpenStreetMap preview and the map’s **Street View here** button opens Google Maps panoramas in a new tab (same pattern McMaster uses for “Street View here”).

## Deploy on GitHub Pages

1. Create a GitHub repository and push this folder (as the repo root, or as `/docs`).
2. Ensure `js/config.js` is **not** in the public tree with a real key, **or** inject the key only in your private fork / Pages environment.
   - Common pattern: keep `config.js` gitignored locally; on the machine that publishes, copy example → config and paste the key before deploy, **or** use a private repo.
   - For a public repo, prefer a **referrer-restricted** key and accept that the key string will be visible in the browser (unavoidable for client-side Maps). Restriction is the real protection.
3. GitHub → **Settings → Pages**:
   - Source: Deploy from branch
   - Branch: `main` (or `gh-pages`), folder `/` (root) or `/docs`
4. Wait for the Pages URL, then add that exact origin to the key’s HTTP referrer list.
5. Open the site, enter a student card, and explore.

No build step is required. Paths are relative (`css/`, `js/`).

### Optional: publish from `/docs`

If this project lives inside a larger repo:

```
docs/
  index.html
  css/...
  js/...
  README.md
```

Point Pages at `/docs`.

## Controls

| Input | Action |
| --- | --- |
| W A S D / arrows | Move (Street View snap or map step) |
| Shift+A / Shift+D | Turn view |
| M | Campus map |
| J | Passport |
| Q | Missions |
| E | Collect nearby stamp |
| Esc | Pause menu |
| H | Toggle key tips |

## Project layout

```
index.html
css/styles.css
js/config.example.js   # template — safe to commit
js/config.js           # your key — gitignored
js/data/campus.js      # Waterloo buildings, passport, missions, facts
js/storage.js
js/geo.js
js/ui.js
js/maps.js
js/app.js
README.md
.gitignore
```

## Data & credits

- Building coordinates curated from **OpenStreetMap** (© OSM contributors).
- Brand colours approximate Laurier purple / gold for an unofficial fan UI.
- McMaster Simulator is a separate unofficial project; this is an homage, not a port of their 3D assets.

## Limitations

- Not a 1:1 custom 3D campus mesh (no bikes, multiplayer MQTT, or terrain elevation like McMaster).
- Street View coverage depends on Google’s imagery; some interior / pathway spots may snap to the nearest road panorama.
- Passport “proximity” uses geodesic distance to curated coordinates (~55 m), not indoor geofencing.
- Preview mode without an API key cannot embed Street View in-page.
- Client-side API keys are always visible in the network panel — use referrer restrictions.
- Unofficial; building blurbs are fan-written summaries, not university documentation.
