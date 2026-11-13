import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Navigation, ArrowRight, CheckCircle, Eye, EyeOff, Utensils, ShoppingBag, Landmark, Camera, AlertCircle, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AIRouteOptimizer from '../maps/AIRouteOptimizer';
import SmartMapInsights from '../maps/SmartMapInsights';
import 'leaflet/dist/leaflet.css';
import { MAP_TILE_URL, MAP_TILE_ATTRIBUTION, MAP_TILE_MAX_ZOOM } from '@/lib/mapTiles';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
      map.setView(center, map.getZoom());
    }, 100);
  }, [center, map]);
  return null;
}

function InvalidateMapSize() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [map]);
  return null;
}

export default function TourNavigator({ stops, allStops = [], skippedStops = [], onToggleStop, tourId, pois = [] }) {
  console.log('TourNavigator Props:', { 
    stopsLength: stops.length, 
    allStopsLength: allStops.length, 
    hasOnToggleStop: !!onToggleStop,
    skippedStopsLength: skippedStops.length 
  });
  
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [selectedMode, setSelectedMode] = useState('walk');
  const [showPOIs, setShowPOIs] = useState({ restaurants: true, retail: false, historical: false });
  const [hasStarted, setHasStarted] = useState(false);
  const [localSkippedStops, setLocalSkippedStops] = useState(skippedStops);
  const [units, setUnits] = useState(() => {
    const saved = localStorage.getItem('distanceUnits');
    return saved || 'metric';
  });
  const watchIdRef = useRef(null);
  const mapKey = useRef(0);

  const modes = {
    walk: { label: 'Walking', icon: '🚶', color: 'bg-green-500' },
    bike: { label: 'Bike/Scooter', icon: '🚴', color: 'bg-blue-500' },
    transit: { label: 'Public Transit', icon: '🚇', color: 'bg-purple-500' },
    drive: { label: 'Drive', icon: '🚗', color: 'bg-orange-500' },
    blended: { label: 'Blended', icon: '🔀', color: 'bg-indigo-500' }
  };

  const currentStop = stops[currentStopIndex];
  const mapCenter = userLocation || [currentStop.latitude, currentStop.longitude];

  useEffect(() => {
    if (hasStarted && navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
          setLocationError(null);
        },
        (error) => {
          let errorMessage = 'Unable to get your location';
          if (error.code === error.PERMISSION_DENIED) {
            errorMessage = 'Location access denied. Please enable location permissions in your browser settings.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            errorMessage = 'Location information unavailable. You can still follow the tour manually.';
          } else if (error.code === error.TIMEOUT) {
            errorMessage = 'Location request timed out. You can still follow the tour manually.';
          }
          setLocationError(errorMessage);
          console.warn('Location error:', error);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );
    }

    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [hasStarted]);

  const handleStart = () => {
    if (onToggleStop) {
      // Sync local skipped stops with parent
      skippedStops.forEach(id => {
        if (!localSkippedStops.includes(id)) onToggleStop(id);
      });
      localSkippedStops.forEach(id => {
        if (!skippedStops.includes(id)) onToggleStop(id);
      });
    }
    setHasStarted(true);
    mapKey.current += 1;
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
          setLocationError(null);
        },
        (error) => {
          let errorMessage = 'Unable to get your location';
          if (error.code === error.PERMISSION_DENIED) {
            errorMessage = 'Location access denied. You can still follow the tour using the map.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            errorMessage = 'Location unavailable. You can still follow the tour using the map.';
          } else if (error.code === error.TIMEOUT) {
            errorMessage = 'Location request timed out. You can still follow the tour using the map.';
          }
          setLocationError(errorMessage);
          console.warn('Location error:', error);
        }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser. You can still follow the tour using the map.');
    }
  };

  const toggleUnits = () => {
    const newUnits = units === 'metric' ? 'imperial' : 'metric';
    setUnits(newUnits);
    localStorage.setItem('distanceUnits', newUnits);
  };

  const formatDistance = (meters) => {
    if (units === 'imperial') {
      const feet = meters * 3.28084;
      if (feet < 528) {
        return Math.round(feet) + 'ft';
      } else {
        const miles = feet / 5280;
        return miles.toFixed(2) + 'mi';
      }
    } else {
      if (meters < 1000) {
        return Math.round(meters) + 'm';
      } else {
        const km = meters / 1000;
        return km.toFixed(2) + 'km';
      }
    }
  };

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const phi1 = lat1 * Math.PI / 180;
    const phi2 = lat2 * Math.PI / 180;
    const deltaPhi = (lat2 - lat1) * Math.PI / 180;
    const deltaLambda = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const handleNextStop = () => {
    if (currentStopIndex < stops.length - 1) {
      setCurrentStopIndex(currentStopIndex + 1);
    }
  };

  const handlePrevStop = () => {
    if (currentStopIndex > 0) {
      setCurrentStopIndex(currentStopIndex - 1);
    }
  };

  const handleSkipCurrent = () => {
    if (onToggleStop) {
      onToggleStop(currentStop.id);
      if (currentStopIndex < stops.length - 1) {
        setCurrentStopIndex(currentStopIndex + 1);
      } else if (currentStopIndex > 0) {
        setCurrentStopIndex(currentStopIndex - 1);
      }
    }
  };

  const availableSkippedStops = allStops.filter(stop => skippedStops.includes(stop.id));

  const distanceToStop = userLocation 
    ? getDistance(userLocation[0], userLocation[1], currentStop.latitude, currentStop.longitude)
    : null;

  const filteredPOIs = pois.filter(poi => {
    if (showPOIs.restaurants && (poi.category === 'restaurant' || poi.category === 'bar' || poi.category === 'cafe')) return true;
    if (showPOIs.retail && poi.category === 'shopping') return true;
    if (showPOIs.historical && (poi.category === 'landmark' || poi.category === 'museum')) return true;
    return false;
  });

  if (!hasStarted) {
    return (
      <div className="space-y-6">
        <Card className="bg-white shadow-lg">
          <CardContent className="pt-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Choose Your Mode</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {Object.entries(modes).map(([key, mode]) => (
                <button
                  key={key}
                  onClick={() => setSelectedMode(key)}
                  className={(selectedMode === key ? mode.color + ' text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200') + ' p-4 rounded-xl text-center transition-all duration-300'}
                >
                  <div className="text-2xl mb-2">{mode.icon}</div>
                  <div className="font-semibold text-sm">{mode.label}</div>
                </button>
              ))}
            </div>

            <div className="mb-6">
              <h4 className="font-semibold text-gray-800 mb-3">Optional POI Layers</h4>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => setShowPOIs({...showPOIs, restaurants: !showPOIs.restaurants})}
                  variant={showPOIs.restaurants ? 'default' : 'outline'}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {showPOIs.restaurants ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <Utensils className="w-4 h-4" />
                  Restaurants & Bars
                </Button>
                <Button
                  onClick={() => setShowPOIs({...showPOIs, retail: !showPOIs.retail})}
                  variant={showPOIs.retail ? 'default' : 'outline'}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {showPOIs.retail ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <ShoppingBag className="w-4 h-4" />
                  Retail
                </Button>
                <Button
                  onClick={() => setShowPOIs({...showPOIs, historical: !showPOIs.historical})}
                  variant={showPOIs.historical ? 'default' : 'outline'}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {showPOIs.historical ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  <Landmark className="w-4 h-4" />
                  Historical Sites
                </Button>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold text-gray-800 mb-3">Distance Units</h4>
              <Button
                onClick={toggleUnits}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Ruler className="w-4 h-4" />
                {units === 'metric' ? 'Meters/Kilometers' : 'Feet/Miles'}
              </Button>
            </div>

            {onToggleStop && allStops.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-3">Customize Your Route</h4>
                <p className="text-sm text-gray-600 mb-3">Select stops to include (tap to toggle):</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto p-2 bg-gray-50 rounded-lg">
                  {allStops.map((stop, index) => (
                    <button
                      key={stop.id}
                      onClick={() => setLocalSkippedStops(prev => 
                        prev.includes(stop.id) 
                          ? prev.filter(id => id !== stop.id)
                          : [...prev, stop.id]
                      )}
                      className={`${localSkippedStops.includes(stop.id) ? 'bg-gray-200 text-gray-500 line-through' : 'bg-white text-gray-900 border-2 border-green-500'} p-2 rounded-lg text-left text-xs transition-all hover:shadow-md`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{index + 1}</span>
                        <span className="truncate">{stop.stop_name || stop.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {allStops.length - localSkippedStops.length} of {allStops.length} stops selected
                </p>
              </div>
            )}

            <Button
              onClick={handleStart}
              className="w-full bg-green-500 text-white py-6 text-lg font-semibold hover:bg-green-600 rounded-xl"
            >
              <Navigation className="w-5 h-5 mr-2" />
              Start Navigation
            </Button>
            
            <p className="text-xs text-gray-500 mt-3 text-center">
              Location access helps track your progress. The tour works without it too!
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {locationError && (
        <Alert className="bg-yellow-50 border-yellow-200">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            {locationError}
          </AlertDescription>
        </Alert>
      )}

      {/* AI Route Optimizer */}
      <AIRouteOptimizer 
        stops={stops}
        currentLocation={userLocation ? { lat: userLocation[0], lng: userLocation[1] } : null}
        travelMode={selectedMode}
      />

      {/* Smart Map Insights */}
      <SmartMapInsights 
        currentLocation={userLocation ? { lat: userLocation[0], lng: userLocation[1] } : null}
        nearbyPOIs={filteredPOIs}
      />

      <Card className="bg-white shadow-lg">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Stop {currentStopIndex + 1} of {stops.length}
            </span>
            <div className="flex items-center gap-2">
              <Badge className={modes[selectedMode].color + ' text-white'}>
                {modes[selectedMode].icon} {modes[selectedMode].label}
              </Badge>
              <Button
                onClick={toggleUnits}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Ruler className="w-3 h-3 mr-1" />
                {units === 'metric' ? 'm/km' : 'ft/mi'}
              </Button>
            </div>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all duration-300"
              style={{ width: ((currentStopIndex + 1) / stops.length * 100) + '%' }}
            ></div>
          </div>
        </CardContent>
      </Card>

      <style>{`.leaflet-control-attribution { display: none !important; }`}</style>
      <Card className="bg-white shadow-lg overflow-hidden" style={{ isolation: 'isolate' }}>
        <div className="w-full h-96 relative">
          <MapContainer
            key={mapKey.current}
            center={mapCenter}
            zoom={15}
            minZoom={3}
            maxZoom={19}
            style={{ height: '100%', width: '100%' }}
            zoomControl={true}
            scrollWheelZoom={true}
          >
            <TileLayer
              url={MAP_TILE_URL}
              attribution={MAP_TILE_ATTRIBUTION}
              minZoom={3}
              maxZoom={MAP_TILE_MAX_ZOOM}
            />
            <InvalidateMapSize />
            <RecenterMap center={mapCenter} />

            {userLocation && (
              <>
                <Circle
                  center={userLocation}
                  radius={20}
                  pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.6 }}
                />
                <Polyline
                  positions={[userLocation, [currentStop.latitude, currentStop.longitude]]}
                  pathOptions={{ color: 'blue', weight: 4, opacity: 0.8, dashArray: '10, 10' }}
                />
              </>
            )}

            <Marker position={[currentStop.latitude, currentStop.longitude]}>
              <Popup>
                <strong>{currentStop.stop_name || currentStop.name}</strong>
                <br />
                {distanceToStop && (formatDistance(distanceToStop) + ' away')}
              </Popup>
            </Marker>

            {stops.slice(currentStopIndex + 1).map((stop, idx) => (
              <Marker
                key={idx}
                position={[stop.latitude, stop.longitude]}
                opacity={0.5}
              >
                <Popup>{stop.stop_name || stop.name}</Popup>
              </Marker>
            ))}

            {filteredPOIs.map((poi, idx) => (
              <Marker
                key={'poi-' + idx}
                position={[poi.latitude, poi.longitude]}
                icon={L.icon({
                  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
                  iconSize: [15, 25],
                  iconAnchor: [7, 25],
                  popupAnchor: [1, -20],
                  shadowSize: [25, 25]
                })}
              >
                <Popup>
                  <strong>{poi.name}</strong>
                  <br />
                  <span className="text-xs text-gray-600">{poi.category}</span>
                  {poi.map_url && (
                    <>
                      <br />
                      <a href={poi.map_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-xs">
                        Open in Maps
                      </a>
                    </>
                  )}
                </Popup>
              </Marker>
            ))}

            <Polyline
              positions={stops.map(s => [s.latitude, s.longitude])}
              pathOptions={{ color: 'green', weight: 3, opacity: 0.6, dashArray: '10, 10' }}
            />
          </MapContainer>

          {distanceToStop !== null && (
            <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl shadow-lg">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-blue-500" />
                <span className="font-bold text-gray-800">{formatDistance(distanceToStop)}</span>
                <span className="text-sm text-gray-600">to stop</span>
              </div>
            </div>
          )}
        </div>
      </Card>

      <Card className="bg-white shadow-lg">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-800">
                {currentStop.stop_name || currentStop.name}
              </h3>
              {currentStop.category && (
                <Badge className="mt-2">{currentStop.category}</Badge>
              )}
            </div>
            {distanceToStop !== null && distanceToStop < (units === 'metric' ? 50 : 164) && (
              <Badge className="bg-green-500 text-white animate-pulse">
                <CheckCircle className="w-4 h-4 mr-1" />
                You're here!
              </Badge>
            )}
          </div>

          {currentStop.image_url && (
            <img 
              src={currentStop.image_url} 
              alt={currentStop.stop_name || currentStop.name}
              className="w-full h-64 object-cover rounded-lg mb-4"
            />
          )}

          {currentStop.story_beat ? (
            <p className="text-gray-700 mb-4">{currentStop.story_beat}</p>
          ) : currentStop.description ? (
            <p className="text-gray-700 mb-4">{currentStop.description}</p>
          ) : null}

          {currentStop.did_you_know && (
            <div className="bg-blue-50 p-4 rounded-xl mb-4">
              <div className="flex items-start gap-2">
                <span className="text-lg">💡</span>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Did You Know?</p>
                  <p className="text-gray-700 text-sm">{currentStop.did_you_know}</p>
                </div>
              </div>
            </div>
          )}

          {currentStop.photo_tip && (
            <div className="bg-amber-50 p-4 rounded-xl mb-4">
              <div className="flex items-start gap-2">
                <Camera className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Photo Tip</p>
                  <p className="text-gray-700 text-sm">{currentStop.photo_tip}</p>
                </div>
              </div>
            </div>
          )}

          {onToggleStop && availableSkippedStops.length > 0 && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-semibold text-gray-900 mb-2">Add Skipped Stops Back:</p>
              <div className="flex flex-wrap gap-2">
                {availableSkippedStops.map((stop) => (
                  <button
                    key={stop.id}
                    onClick={() => onToggleStop(stop.id)}
                    className="text-xs bg-white text-blue-600 border border-blue-400 px-3 py-1 rounded-full hover:bg-blue-50 transition-all"
                  >
                    + {stop.stop_name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between items-center mt-6 gap-2 flex-wrap">
            <Button
              onClick={handlePrevStop}
              disabled={currentStopIndex === 0}
              variant="outline"
              className="px-3 sm:px-6 text-sm sm:text-base"
            >
              Previous
            </Button>

            {onToggleStop && stops.length > 1 && (
              <Button
                onClick={handleSkipCurrent}
                variant="outline"
                className="px-2 sm:px-4 text-red-600 border-red-300 hover:bg-red-50 text-sm sm:text-base"
              >
                Skip This
              </Button>
            )}

            {currentStopIndex === stops.length - 1 ? (
              <Link to={createPageUrl('TourComplete?tour_id=' + tourId)}>
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 sm:px-8 text-sm sm:text-base">
                  Complete Tour
                  <CheckCircle className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            ) : (
              <Button
                onClick={handleNextStop}
                className="bg-green-500 text-white px-3 sm:px-8 hover:bg-green-600 text-sm sm:text-base"
              >
                Next Stop
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}