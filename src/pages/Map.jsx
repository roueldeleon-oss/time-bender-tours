import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ATLANTA_BOUNDS, isInAtlanta } from '@/lib/atlantaBounds';
import { MAP_TILE_URL, MAP_TILE_ATTRIBUTION, MAP_TILE_MAX_ZOOM } from '@/lib/mapTiles';

// Fix default leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const customIcon = L.divIcon({
  html: `<div style="background:#3b82f6;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -30],
  className: '',
});

// Atlanta metro bounds — this app is Atlanta/BeltLine specific, so a discovery
// outside this box is kept off the map (a single stray pin previously zoomed
// the whole view out to the globe).
const ATLANTA_LATLNG_BOUNDS = L.latLngBounds(
  [ATLANTA_BOUNDS.south, ATLANTA_BOUNDS.west],
  [ATLANTA_BOUNDS.north, ATLANTA_BOUNDS.east]
);

function FitBounds({ spots }) {
  const map = useMap();
  useEffect(() => {
    const valid = spots.filter(s => s.latitude && s.longitude);
    if (valid.length > 0) {
      const bounds = L.latLngBounds(valid.map(s => [s.latitude, s.longitude]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
  }, [spots, map]);
  return null;
}

export default function MapPage() {
  const [infospots, setInfospots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.InfoSpot.list('-created_date', 100)
      .then(spots => setInfospots(spots))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const withCoords = infospots.filter(s => s.latitude && s.longitude);
  const mappable = withCoords.filter(s => isInAtlanta(s.latitude, s.longitude));
  const outsideCount = withCoords.length - mappable.length;

  return (
    <div className="min-h-screen bg-[#e0e0e0]">
      {/* Header */}
      <div className="p-4 flex items-center gap-4">
        <Link to="/">
          <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Discovery Map</h1>
          <p className="text-gray-500 text-sm">
            {mappable.length} Atlanta location{mappable.length !== 1 ? 's' : ''} discovered
            {outsideCount > 0 && ` · ${outsideCount} outside Atlanta hidden`}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-[70vh]">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : mappable.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4 text-center px-8">
          <div className="w-16 h-16 neumorphic-icon-container rounded-full flex items-center justify-center">
            <MapPin className="w-8 h-8 text-blue-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700">No discoveries mapped yet</h2>
          <p className="text-gray-500 text-sm">Take photos with location enabled to see them appear here.</p>
          <Link to="/camera">
            <Button className="neumorphic-button-blue px-6 py-3 rounded-xl">Open Camera</Button>
          </Link>
        </div>
      ) : (
        <div className="mx-4 mb-4 rounded-2xl overflow-hidden" style={{ height: 'calc(100vh - 120px)', boxShadow: '9px 9px 18px #bebebe, -9px -9px 18px #ffffff' }}>
          <MapContainer
            center={[33.749, -84.388]}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
            zoomControl={true}
            maxBounds={ATLANTA_LATLNG_BOUNDS}
            maxBoundsViscosity={1.0}
            minZoom={11}
          >
            <TileLayer
              attribution={MAP_TILE_ATTRIBUTION}
              url={MAP_TILE_URL}
              maxZoom={MAP_TILE_MAX_ZOOM}
            />
            <FitBounds spots={mappable} />
            {mappable.map(spot => (
              <Marker
                key={spot.id}
                position={[spot.latitude, spot.longitude]}
                icon={customIcon}
              >
                <Popup maxWidth={260} className="infospot-popup">
                  <div className="p-1">
                    {spot.image_url && (
                      <img
                        src={spot.image_url}
                        alt={spot.location_name}
                        className="w-full h-36 object-cover rounded-lg mb-2"
                      />
                    )}
                    <h3 className="font-bold text-gray-800 text-sm mb-1">{spot.location_name}</h3>
                    {spot.category && (
                      <Badge className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 border-0 mb-2">
                        {spot.category}
                      </Badge>
                    )}
                    <p className="text-gray-600 text-xs line-clamp-3">{spot.description}</p>
                    {spot.ai_confidence && (
                      <p className="text-gray-400 text-xs mt-1">{spot.ai_confidence}% confidence</p>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
}