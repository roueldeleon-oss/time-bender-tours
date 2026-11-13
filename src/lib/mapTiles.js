// Shared basemap tiles for every Leaflet map in the app.
//
// Provider history (don't regress):
//   • tile.openstreetmap.org  → HTTP 403, volunteer servers block production apps.
//   • *.basemaps.cartocdn.com → now returns "API KEY REQUIRED" watermark tiles.
//   • Esri ArcGIS (current)   → serves real raster tiles with no key, verified
//                               working from z15 through z19.
//
// Esri needs its credit line visible on the map. Keep the attribution.
//
// If you later want a provider with a guaranteed SLA, get a free API key from
// MapTiler or Stadia and change MAP_TILE_URL below — nothing else in the app
// references a tile URL.
export const MAP_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';

export const MAP_TILE_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export const MAP_TILE_MAX_ZOOM = 19;