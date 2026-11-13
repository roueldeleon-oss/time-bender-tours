// Atlanta metro bounding box — this app is Atlanta/BeltLine specific.
// Single source of truth shared by the Discovery Map and the Camera save flow,
// so a discovery can never be plotted or saved outside the city.
export const ATLANTA_BOUNDS = {
  south: 33.55,
  west: -84.65,
  north: 34.02,
  east: -84.15,
};

export function isInAtlanta(lat, lng) {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= ATLANTA_BOUNDS.south &&
    lat <= ATLANTA_BOUNDS.north &&
    lng >= ATLANTA_BOUNDS.west &&
    lng <= ATLANTA_BOUNDS.east
  );
}