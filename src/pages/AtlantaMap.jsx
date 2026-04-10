import { useState, useEffect, useRef, Component } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import MapFilterBar from '../components/map/MapFilterBar';
import MapLayerToggle from '../components/map/MapLayerToggle';
import NeighborhoodRouteCard from '../components/map/NeighborhoodRouteCard';
import MapPOIPopup from '../components/map/MapPOIPopup';
import BeltlineNeighborhoodList from '../components/map/BeltlineNeighborhoodList';
import BeltlineAISearch from '../components/map/BeltlineAISearch';
import BeltlinePaywall from '../components/beltline/BeltlinePaywall';
import BeltlinePreviewBanner from '../components/beltline/BeltlinePreviewBanner';
import BeltlineLockedStopPopup from '../components/beltline/BeltlineLockedStopPopup';
import BeltlineUpgradeCTA from '../components/beltline/BeltlineUpgradeCTA';
import { useBeltlineMapAccess } from '../hooks/useBeltlineMapAccess';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

class MapErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-2xl">
        <p className="text-gray-500 text-sm">Map overlay could not be loaded.</p>
      </div>
    );
    return this.props.children;
  }
}

const ATL_CENTER = [33.749, -84.388];
const DEFAULT_ZOOM = 12;

// PIN colors per filter type
const PIN_COLORS = {
  food: '#f97316',
  history: '#92400e',
  nightlife: '#7c3aed',
  default: '#6366f1',
};

// SVG icons per category (inline SVG for Leaflet DivIcon)
const PIN_SVGS = {
  food: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
  history: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  nightlife: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  neighborhood: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
};

function createPinIcon(type, opacity = 1) {
  const color = PIN_COLORS[type] || PIN_COLORS.default;
  const svg = PIN_SVGS[type] || PIN_SVGS.neighborhood;
  const size = type === 'neighborhood' ? 32 : 28;
  return L.divIcon({
    className: '',
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;
      background:${color};opacity:${opacity};
      transform:rotate(-45deg);
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 2px 6px rgba(0,0,0,0.35);
      border:2px solid rgba(255,255,255,0.8);
    ">
      <div style="transform:rotate(45deg);display:flex;align-items:center;justify-content:center;">${svg}</div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
}

// Re-center map when a route card is selected
function MapRecenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom || 14);
  }, [center, zoom]);
  return null;
}

export default function AtlantaMap() {
  const { hasFullAccess, isPreview, isLoading: accessLoading, user, refresh: refreshAccess } = useBeltlineMapAccess();
  const hasAccess = hasFullAccess;
  const { language } = useLanguage();
  const t = getTranslations(language);
  const [activeFilters, setActiveFilters] = useState(['all']);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [mapCenter, setMapCenter] = useState(null);
  const [mapZoom, setMapZoom] = useState(null);
  const mapRef = useRef(null);
  const [cityGeoJSON, setCityGeoJSON] = useState(null);
  const [beltlineGeoJSON, setBeltlineGeoJSON] = useState(null);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallSource, setPaywallSource] = useState('paywall');

  // Fetch map layer assets
  const { data: mapLayers = [] } = useQuery({
    queryKey: ['mapLayerAssets'],
    queryFn: () => base44.entities.MapLayerAsset.filter({ status: 'active' }),
  });

  // Fetch all neighborhoods
  const { data: neighborhoods = [] } = useQuery({
    queryKey: ['neighborhoods'],
    queryFn: () => base44.entities.Neighborhood.list(),
    enabled: hasAccess,
  });

  // Fetch all POIs
  const { data: allPOIs = [] } = useQuery({
    queryKey: ['allPOIs'],
    queryFn: () => base44.entities.NeighborhoodPOI.filter({ status: 'open' }),
    enabled: hasAccess,
  });

  // Fetch beltline-featured POIs (visible even without full access for filter panel)
  const { data: beltlinePOIs = [] } = useQuery({
    queryKey: ['beltlinePOIs'],
    queryFn: () => base44.entities.NeighborhoodPOI.filter({ is_map_featured: true, status: 'open' }),
  });

  // Fetch neighborhood routes
  const { data: routes = [] } = useQuery({
    queryKey: ['neighborhoodRoutes'],
    queryFn: () => base44.entities.NeighborhoodRoute.list(),
    enabled: hasAccess,
  });

  // Load GeoJSON overlays from MapLayerAsset source_url
  useEffect(() => {
    const cityLayer = mapLayers.find(l => l.layer_id === 'atlanta_city_limits');
    const beltlineLayer = mapLayers.find(l => l.layer_id === 'atlanta_beltline_trails');

    const isValidGeoJSON = (data) =>
      data && typeof data === 'object' && data.type && (data.features || data.geometry || data.coordinates);

    if (cityLayer?.source_url) {
      fetch(cityLayer.source_url)
        .then(r => r.json())
        .then(data => { if (isValidGeoJSON(data)) setCityGeoJSON(data); else console.warn('City limits GeoJSON invalid'); })
        .catch(() => console.warn('Could not load city limits GeoJSON'));
    }
    if (beltlineLayer?.source_url) {
      fetch(beltlineLayer.source_url)
        .then(r => r.json())
        .then(data => { if (isValidGeoJSON(data)) setBeltlineGeoJSON(data); else console.warn('BeltLine GeoJSON invalid'); })
        .catch(() => console.warn('Could not load BeltLine GeoJSON'));
    }
  }, [mapLayers]);

  // Analytics
  useEffect(() => {
    if (accessLoading) return;
    base44.analytics.track({
      eventName: hasAccess ? 'atlanta_map_viewed' : 'beltline_map_paywall_viewed',
    });
  }, [hasAccess, accessLoading]);

  const openPaywall = (source = 'paywall') => {
    setPaywallSource(source);
    setPaywallOpen(true);
    base44.analytics.track({ eventName: 'beltline_map_paywall_viewed', properties: { source_surface: source } });
  };

  const handlePaywallSuccess = async () => {
    setPaywallOpen(false);
    await refreshAccess();
  };

  const handleFilterChange = (filters) => {
    setActiveFilters(filters);
    setSelectedRoute(null);
    base44.analytics.track({ eventName: 'atlanta_map_filter_selected', properties: { filters: filters.join(',') } });
  };

  const handleRouteCardClick = (route) => {
    setSelectedRoute(route.route_id === selectedRoute ? null : route.route_id);
    if (route.default_center_lat && route.default_center_lng) {
      setMapCenter([route.default_center_lat, route.default_center_lng]);
      setMapZoom(route.default_zoom || 14);
    }
    base44.analytics.track({ eventName: 'atlanta_map_route_card_clicked', properties: { route_id: route.route_id, route_type: route.route_type } });
  };

  const handleUnlockClick = (source = 'map_header') => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    openPaywall(source);
  };

  const isAllActive = activeFilters.includes('all');
  const showNeighborhoods = isAllActive || activeFilters.includes('neighborhood');

  // Filter POIs
  const filteredPOIs = allPOIs.filter(poi => {
    if (!poi.latitude || !poi.longitude) return false;
    if (isAllActive) return true;
    const poiFilters = activeFilters.filter(f => f !== 'neighborhood');
    if (poiFilters.length === 0) return false;
    return poiFilters.some(f => poi.primary_filter === f || poi.filter_tags?.includes(f));
  });

  // Preview stop IDs — first 2 featured beltline POIs are sample stops
  const previewStopIds = beltlinePOIs.slice(0, 2).map(p => p.poi_id || p.id);

  // Filter beltline POIs for the list below the map
  const filteredBeltlinePOIs = beltlinePOIs.filter(poi => {
    if (isAllActive) return true;
    const poiFilters = activeFilters.filter(f => f !== 'neighborhood');
    if (poiFilters.length === 0) return false;
    return poiFilters.some(f => poi.primary_filter === f || poi.filter_tags?.includes(f));
  });

  const handleBeltlinePOIClick = (poi) => {
    if (poi.latitude && poi.longitude) {
      setMapCenter([poi.latitude, poi.longitude]);
      setMapZoom(16);
    }
  };

  if (accessLoading) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e0e0e0]">
      <div className="max-w-7xl mx-auto p-4 relative" style={{ zIndex: 0 }}>
        {/* Header */}
        <div className="flex items-center gap-4 mb-4">
          <Link to={createPageUrl('Home')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-800">{t.beltlineMapTitle || 'Beltline Interactive Map'}</h1>
            <p className="text-sm text-gray-500">{t.beltlineMapSubtitle || 'Beltline, neighborhoods, tours & more'}</p>
          </div>

        </div>

        {/* Preview Banner */}
        {isPreview && !accessLoading && (
          <BeltlinePreviewBanner onUnlock={() => openPaywall('preview_banner')} />
        )}

        {/* Filter Bar */}
        <div className="mb-3">
          <MapFilterBar activeFilters={activeFilters} onFilterChange={handleFilterChange} />
        </div>

        {/* Map + Layer Toggle */}
        <style>{`.leaflet-control-attribution { display: none !important; }`}</style>
        <div className="relative rounded-2xl overflow-hidden shadow-lg mb-4" style={{ height: '55vh', minHeight: 320, zIndex: 0, isolation: 'isolate' }}>
          <MapContainer
            center={ATL_CENTER}
            zoom={DEFAULT_ZOOM}
            style={{ width: '100%', height: '100%' }}
            zoomControl={true}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              attribution=''
            />

            {mapCenter && <MapRecenter center={mapCenter} zoom={mapZoom} />}

            {/* BeltLine overlay - always visible */}
            {beltlineGeoJSON?.features?.length > 0 && (
              <>
                <GeoJSON key="beltline-glow" data={beltlineGeoJSON} style={{ color: '#4ade80', weight: 14, opacity: 0.18, fillOpacity: 0, lineCap: 'round', lineJoin: 'round' }} />
                <GeoJSON key="beltline-outline" data={beltlineGeoJSON} style={{ color: '#15803d', weight: 7, opacity: 0.5, fillOpacity: 0, lineCap: 'round', lineJoin: 'round' }} />
                <GeoJSON key="beltline" data={beltlineGeoJSON} style={{ color: '#22c55e', weight: 4, opacity: 1, fillOpacity: 0, lineCap: 'round', lineJoin: 'round' }} />
              </>
            )}

            {/* Beltline featured POI pins (visible for filter selections) */}
            {!isAllActive && filteredBeltlinePOIs.filter(p => p.latitude && p.longitude).map(poi => (
              <Marker
                key={`bl-${poi.poi_id || poi.id}`}
                position={[poi.latitude, poi.longitude]}
                icon={createPinIcon(poi.primary_filter)}
              >
                <Popup maxWidth={260} className="map-poi-popup">
                  <div className="w-56 font-sans">
                    <p className="font-bold text-gray-900 text-sm leading-tight mb-1">{poi.name}</p>
                    {poi.short_blurb && <p className="text-xs text-gray-600 mb-2">{poi.short_blurb}</p>}
                    {poi.map_url && (
                      <a href={poi.map_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium">
                        <ExternalLink className="w-3 h-3" /> Open in Maps
                      </a>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* POI pins: premium-full shows all; preview shows sample+locked indicators */}
            {filteredPOIs.map(poi => {
              const isPreviewStop = previewStopIds.includes(poi.poi_id || poi.id);
              const canView = hasAccess || isPreviewStop;
              return (
                <Marker
                  key={poi.poi_id || poi.id}
                  position={[poi.latitude, poi.longitude]}
                  icon={createPinIcon(poi.primary_filter, canView ? 1 : 0.35)}
                  eventHandlers={{
                    click: () => {
                      if (!canView) {
                        base44.analytics.track({ eventName: 'beltline_map_preview_locked_stop_tapped', properties: { stop_id: poi.poi_id } });
                      } else {
                        base44.analytics.track({ eventName: 'beltline_map_preview_stop_tapped', properties: { stop_id: poi.poi_id } });
                      }
                    }
                  }}
                >
                  <Popup maxWidth={280} className="map-poi-popup">
                    {canView
                      ? <MapPOIPopup poi={poi} />
                      : <BeltlineLockedStopPopup poi={poi} onUnlock={openPaywall} />
                    }
                  </Popup>
                </Marker>
              );
            })}

            {/* Neighborhood center markers (shown when 'all' or 'neighborhood' filter active) */}
            {showNeighborhoods && neighborhoods.filter(n => n.center_lat && n.center_lon).map(n => (
              <Marker
                key={n.neighborhood_id}
                position={[n.center_lat, n.center_lon]}
                icon={createPinIcon('neighborhood', hasAccess ? 1 : 0.4)}
              >
                <Popup>
                  <div className="text-sm font-semibold text-gray-900">{n.name}</div>
                  <p className="text-xs text-gray-500 mt-1">{n.summary}</p>
                  {hasAccess && (
                    <Link to={createPageUrl(`NeighborhoodDetail?id=${n.neighborhood_id}`)} className="text-xs text-indigo-600 font-medium mt-1 block">
                      View neighborhood →
                    </Link>
                  )}
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Preview mode overlay — subtle, not blocking */}
          {isPreview && (
            <div className="absolute top-3 left-3 z-[400] pointer-events-none">
              <Badge className="bg-green-700/90 text-white text-xs font-bold px-3 py-1.5 shadow-lg">
                👁 Preview Mode
              </Badge>
            </div>
          )}
        </div>



        {/* AI Search Bar — persistent below map */}
        <BeltlineAISearch allPOIs={beltlinePOIs} />

        {/* Beltline Neighborhood POI List (shown when filter is food/history/nightlife) */}
        {!isAllActive && filteredBeltlinePOIs.length > 0 && (
          <BeltlineNeighborhoodList
            pois={filteredBeltlinePOIs}
            activeFilter={activeFilters[0] || 'food'}
            onPOIClick={handleBeltlinePOIClick}
          />
        )}

        {/* Preview upgrade CTA */}
        {isPreview && (
          <BeltlineUpgradeCTA
            onUnlock={openPaywall}
            user={user}
            sourceSurface="upgrade_cta"
          />
        )}

        {/* Legend */}
        {hasAccess && (
          <div className="mt-4 neumorphic-card p-4 rounded-xl">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Legend</p>
            <div className="flex flex-wrap gap-4 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg></span> {t.legendFood || 'Food'}
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-800 flex items-center justify-center"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></span> {t.legendHistory || 'History'}
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-purple-700 flex items-center justify-center"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></span> {t.legendNightlife || 'Nightlife'}
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></span> {t.legendNeighborhood || 'Neighborhood'}
              </div>
              <div className="flex items-center gap-2"><span className="w-4 h-1 bg-green-500 inline-block rounded" /> {t.legendBeltline || 'Beltline'}</div>
            </div>
          </div>
        )}
      </div>

      {/* Paywall modal */}
      {paywallOpen && (
        <BeltlinePaywall
          sourceSurface={paywallSource}
          onClose={() => setPaywallOpen(false)}
          onSuccess={handlePaywallSuccess}
        />
      )}
    </div>
  );
}