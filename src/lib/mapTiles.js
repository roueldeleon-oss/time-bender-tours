// Shared basemap tiles for every Leaflet map in the app.
//
// IMPORTANT: do NOT point Leaflet back at tile.openstreetmap.org.
// Those servers are run by volunteers for low-volume/editor use only, and they
// return HTTP 403 "Access blocked" for production apps like this one.
//
// CARTO's basemaps are the drop-in raster replacement and are free to use as
// long as the attribution below stays visible on the map. Keep the credit.
export const MAP_TILE_URL =
  'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

export const MAP_TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

export const MAP_TILE_MAX_ZOOM = 19;