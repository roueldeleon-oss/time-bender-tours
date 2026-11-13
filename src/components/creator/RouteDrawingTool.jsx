import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents } from 'react-leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Map, Trash2, Download, Upload, MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MAP_TILE_URL, MAP_TILE_ATTRIBUTION, MAP_TILE_MAX_ZOOM } from '@/lib/mapTiles';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function RouteDrawer({ waypoints, onAddWaypoint }) {
  useMapEvents({
    click: (e) => {
      onAddWaypoint({ lat: e.latlng.lat, lng: e.latlng.lng });
    }
  });
  return null;
}

export default function RouteDrawingTool({ onRouteCreated }) {
  const [waypoints, setWaypoints] = useState([]);
  const [center, setCenter] = useState([33.7490, -84.3880]); // Atlanta
  const [importedData, setImportedData] = useState('');
  const fileInputRef = useRef(null);

  const handleAddWaypoint = (point) => {
    setWaypoints(prev => [...prev, point]);
  };

  const handleRemoveWaypoint = (index) => {
    setWaypoints(prev => prev.filter((_, i) => i !== index));
  };

  const handleClearRoute = () => {
    setWaypoints([]);
  };

  const handleExportRoute = () => {
    const data = {
      waypoints,
      total_points: waypoints.length,
      center,
      created_at: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tour-route-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportRoute = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          if (data.waypoints && Array.isArray(data.waypoints)) {
            setWaypoints(data.waypoints);
            if (data.center) setCenter(data.center);
          }
        } catch (error) {
          alert('Invalid route file format');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleImportFromText = () => {
    try {
      const data = JSON.parse(importedData);
      if (data.waypoints && Array.isArray(data.waypoints)) {
        setWaypoints(data.waypoints);
        setImportedData('');
      } else if (Array.isArray(data)) {
        // Handle array of coordinates directly
        setWaypoints(data);
        setImportedData('');
      }
    } catch (error) {
      alert('Invalid JSON format. Expected: [{"lat": 33.749, "lng": -84.388}, ...]');
    }
  };

  const calculateDistance = () => {
    if (waypoints.length < 2) return 0;
    
    let total = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const p1 = waypoints[i];
      const p2 = waypoints[i + 1];
      // Haversine formula for distance
      const R = 6371; // Earth's radius in km
      const dLat = (p2.lat - p1.lat) * Math.PI / 180;
      const dLng = (p2.lng - p1.lng) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(p1.lat * Math.PI / 180) * Math.cos(p2.lat * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      total += R * c;
    }
    return total.toFixed(2);
  };

  const handleUseRoute = () => {
    if (waypoints.length > 0 && onRouteCreated) {
      onRouteCreated(waypoints);
    }
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Map className="w-5 h-5 text-indigo-600" />
          Route Drawing Tool
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Instructions */}
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-xs text-gray-700">
            <strong>Click on the map</strong> to add waypoints. Create your custom route by clicking stops in order.
          </p>
        </div>

        {/* Map */}
        <div className="h-96 rounded-lg overflow-hidden border">
          <MapContainer
            center={center}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url={MAP_TILE_URL}
              attribution={MAP_TILE_ATTRIBUTION}
              maxZoom={MAP_TILE_MAX_ZOOM}
            />
            <RouteDrawer waypoints={waypoints} onAddWaypoint={handleAddWaypoint} />
            
            {waypoints.map((point, idx) => (
              <Marker key={idx} position={[point.lat, point.lng]}>
              </Marker>
            ))}
            
            {waypoints.length > 1 && (
              <Polyline
                positions={waypoints.map(p => [p.lat, p.lng])}
                color="blue"
                weight={3}
                opacity={0.7}
              />
            )}
          </MapContainer>
        </div>

        {/* Stats */}
        <div className="flex gap-2">
          <Badge className="bg-indigo-600">
            <MapPin className="w-3 h-3 mr-1" />
            {waypoints.length} waypoints
          </Badge>
          {waypoints.length > 1 && (
            <Badge className="bg-green-600">
              {calculateDistance()} km
            </Badge>
          )}
        </div>

        {/* Waypoint List */}
        {waypoints.length > 0 && (
          <div className="max-h-32 overflow-y-auto bg-gray-50 rounded p-2">
            <p className="text-xs font-semibold text-gray-700 mb-1">Waypoints:</p>
            {waypoints.map((point, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-600">
                  {idx + 1}. {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                </span>
                <button
                  onClick={() => handleRemoveWaypoint(idx)}
                  className="text-red-600 hover:text-red-800"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Import/Export */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1"
            >
              <Upload className="w-3 h-3 mr-1" />
              Import
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportRoute}
              className="hidden"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportRoute}
              disabled={waypoints.length === 0}
              className="flex-1"
            >
              <Download className="w-3 h-3 mr-1" />
              Export
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleClearRoute}
              disabled={waypoints.length === 0}
              className="flex-1"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Clear
            </Button>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder='Paste JSON: [{"lat":33.7,"lng":-84.3}...]'
              value={importedData}
              onChange={(e) => setImportedData(e.target.value)}
              className="text-xs"
            />
            <Button
              size="sm"
              onClick={handleImportFromText}
              disabled={!importedData}
            >
              Import
            </Button>
          </div>
        </div>

        {/* Use Route Button */}
        {waypoints.length > 0 && (
          <Button
            onClick={handleUseRoute}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            Use This Route ({waypoints.length} points)
          </Button>
        )}
      </CardContent>
    </Card>
  );
}