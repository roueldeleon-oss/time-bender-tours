// Shared basemap tiles for every Leaflet map in the app.
//
// Provider history (don't regress):
//   • tile.openstreetmap.org  → HTTP 403, volunteer servers block production apps.
//   • *.basemaps.cartocdn.com → now returns "API KEY REQUIRED" watermark tiles.
//   • Esri ArcGIS (default)   → serves real raster tiles with no key, verified
//                               working from z15 through z19.
//
// Esri needs its credit line visible on the map. Keep the attribution.
//
// Optional upgrade: build with VITE_MAPTILER_KEY set and every map uses MapTiler
// instead (free tier, no watermark, real uptime commitment). Without it the app
// stays completely keyless on Esri — nothing else in the app references a tile URL.
const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY;

const ESRI_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
const ESRI_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export const MAP_TILE_URL = MAPTILER_KEY
  ? `https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`
  : ESRI_URL;

export const MAP_TILE_ATTRIBUTION = MAPTILER_KEY
  ? '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  : ESRI_ATTRIBUTION;

export const MAP_TILE_MAX_ZOOM = 19;