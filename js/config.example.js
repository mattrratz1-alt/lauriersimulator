/**
 * Laurier Simulator — Google Maps API configuration
 * -------------------------------------------------
 * 1. Copy this file to config.js (same folder).
 * 2. Paste your Maps JavaScript API key below.
 * 3. In Google Cloud Console, restrict the key by HTTP referrer, e.g.:
 *      https://YOURUSER.github.io/*
 *      https://YOURUSER.github.io/laurier-simulator/*
 *      http://localhost:*/*
 * 4. Enable at least: Maps JavaScript API, Street View Static API (optional),
 *    Places API (optional; Places Autocomplete not required — campus data is local).
 *
 * NEVER commit a real key to a public repo. config.js is gitignored.
 */
window.LAURIER_SIM_CONFIG = {
  googleMapsApiKey: "YOUR_GOOGLE_MAPS_API_KEY_HERE",
  // Optional: leave blank to use the default Maps loader URL.
  mapsScriptUrl: "",
};
