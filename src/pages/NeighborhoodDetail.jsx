import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Users, Moon, Lock, ArrowLeft, ExternalLink, CheckCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import TourNavigator from '../components/tours/TourNavigator';

export default function NeighborhoodDetail() {
  const [searchParams] = useSearchParams();
  const neighborhoodId = searchParams.get('id');
  
  console.log('🔍 NeighborhoodDetail loaded');
  console.log('🔍 neighborhoodId from URL:', neighborhoodId);
  
  const [activeRoute, setActiveRoute] = useState('family');
  const [user, setUser] = useState(null);
  const [showNavigator, setShowNavigator] = useState(false);
  const [skippedStops, setSkippedStops] = useState([]);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: neighborhood, isLoading: loadingNeighborhood } = useQuery({
    queryKey: ['neighborhood', neighborhoodId, Date.now()],
    queryFn: async () => {
      console.log('🔍 Fetching neighborhood with ID:', neighborhoodId);
      const neighborhoods = await base44.entities.Neighborhood.filter({ neighborhood_id: neighborhoodId });
      console.log('🔍 Fetched neighborhoods:', neighborhoods);
      console.log('🔍 First neighborhood:', neighborhoods[0]);
      console.log('🔍 family_featured_8:', neighborhoods[0]?.family_featured_8);
      console.log('🔍 nightlife_featured_8:', neighborhoods[0]?.nightlife_featured_8);
      return neighborhoods[0];
    },
    enabled: !!neighborhoodId,
    staleTime: 0,
    gcTime: 0
  });

  const { data: allPOIs = [], isLoading: loadingPOIs } = useQuery({
    queryKey: ['neighborhoodPOIs', neighborhoodId, Date.now()],
    queryFn: async () => {
      console.log('🔍 Fetching POIs for neighborhood:', neighborhoodId);
      const pois = await base44.entities.NeighborhoodPOI.filter({ neighborhood_id: neighborhoodId });
      console.log('🔍 Fetched POIs count:', pois.length);
      console.log('🔍 All POI names:', pois.map(p => p.name));
      return pois;
    },
    enabled: !!neighborhoodId,
    staleTime: 0,
    gcTime: 0
  });

  const hasAccess = user?.role === 'admin' || neighborhood?.is_free || user?.unlocked_packs?.includes('neighborhoods_food_photo_pack');

  if (loadingNeighborhood || loadingPOIs) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading neighborhood...</p>
        </div>
      </div>
    );
  }

  if (!neighborhood) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Neighborhood Not Found</h2>
            <p className="text-gray-600 mb-4">We couldn't find this neighborhood.</p>
            <Link to={createPageUrl('ToursDiscovery')}>
              <Button>Back to Tours</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Get featured POIs based on active route
  const featuredArray = activeRoute === 'family' 
    ? neighborhood.family_featured_8 || []
    : neighborhood.nightlife_featured_8 || [];

  console.log('🔍 Active Route:', activeRoute);
  console.log('🔍 Featured Array length:', featuredArray.length);
  console.log('🔍 Featured Array:', featuredArray);
  console.log('🔍 All POIs count:', allPOIs.length);
  console.log('🔍 All POIs:', allPOIs.map(p => ({ name: p.name, lat: p.latitude, lon: p.longitude })));
  
  const featuredPOIs = featuredArray
    .map(featuredItem => {
      // Match by coordinates with 500m tolerance (0.005 degrees)
      const matchedPOI = allPOIs.find(poi => {
        const latDiff = Math.abs(poi.latitude - featuredItem.lat);
        const lonDiff = Math.abs(poi.longitude - featuredItem.lon);
        const matches = latDiff < 0.005 && lonDiff < 0.005; // ~500m tolerance
        return matches;
      });
      if (!matchedPOI) {
        console.warn(`Could not find POI for: "${featuredItem.name}" at ${featuredItem.lat}, ${featuredItem.lon}`);
        console.warn('Closest POIs:', allPOIs.slice(0, 3).map(p => ({ 
          name: p.name, 
          lat: p.latitude, 
          lon: p.longitude,
          latDiff: Math.abs(p.latitude - featuredItem.lat),
          lonDiff: Math.abs(p.longitude - featuredItem.lon)
        })));
      }
      return matchedPOI;
    })
    .filter(Boolean) // Remove any undefined matches
    .map(poi => ({
      ...poi,
      // Convert best_modes string to array if needed
      best_modes: typeof poi.best_modes === 'string' 
        ? poi.best_modes.split(',').map(m => m.trim())
        : poi.best_modes
    }));
  
  console.log('Matched Featured POIs:', featuredPOIs.map(p => p.name));

  const activeStops = featuredPOIs.filter(poi => !skippedStops.includes(poi.id));

  const toggleStopSelection = (poiId) => {
    setSkippedStops(prev => 
      prev.includes(poiId) 
        ? prev.filter(id => id !== poiId)
        : [...prev, poiId]
    );
  };

  const modeIcons = {
    walk: '🚶',
    bike: '🚴',
    drive: '🚗',
    transit: '🚇'
  };

  // Helper function to safely render mode guidance
  const renderModeGuidance = (guidance) => {
    if (!guidance) return null;
    
    // If guidance is an object, try to extract a meaningful string
    if (typeof guidance === 'object') {
      // Try common properties
      if (guidance.walk) return guidance.walk;
      if (guidance.description) return guidance.description;
      // Otherwise return a default
      return "Available";
    }
    
    // If it's already a string, return it
    return String(guidance);
  };

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          <Link to={createPageUrl('ToursDiscovery')}>
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Tours
            </Button>
          </Link>

          <Card className="bg-white shadow-xl">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                <Lock className="w-8 h-8 text-indigo-600" />
              </div>
              <CardTitle className="text-3xl font-bold text-gray-900">
                {neighborhood.name}
              </CardTitle>
              <p className="text-gray-600 mt-2">{neighborhood.summary}</p>
            </CardHeader>
            <CardContent className="text-center">
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-8 mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Premium Neighborhood</h3>
                <p className="text-gray-700 mb-6">
                  Unlock all {allPOIs.length} points of interest in {neighborhood.name} with curated routes for families and nightlife.
                </p>
                <div className="flex items-center justify-center gap-2 text-3xl font-bold text-indigo-600 mb-6">
                  <span>$2.99</span>
                  <Badge className="bg-green-500">One-time</Badge>
                </div>
                <p className="text-sm text-gray-600 mb-6">
                  Unlocks ALL 22 neighborhoods + 330+ POIs
                </p>
                <Link to={createPageUrl('PricingAndPaywall')}>
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-6 text-lg">
                    <Lock className="w-5 h-5 mr-2" />
                    Unlock Neighborhoods Pack
                  </Button>
                </Link>
              </div>

              <div className="text-left space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">📍 Location</h4>
                  <p className="text-gray-700">{neighborhood.location_hint}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">💡 Interesting Fact</h4>
                  <p className="text-gray-700">{neighborhood.interesting_fact}</p>
                </div>
                {neighborhood.mode_guidance && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">🚶 Getting Around</h4>
                    <p className="text-gray-700">{neighborhood.mode_guidance}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <Link to={createPageUrl('ToursDiscovery')}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tours
          </Button>
        </Link>

        {/* DEBUG INFO */}
        <Card className="mb-4 bg-yellow-50 border-2 border-yellow-400">
          <CardContent className="pt-6">
            <h3 className="font-bold text-red-600 mb-2">🔍 DEBUG INFO</h3>
            <div className="text-xs space-y-1 font-mono">
              <p><strong>Neighborhood ID:</strong> {neighborhoodId}</p>
              <p><strong>Active Route:</strong> {activeRoute}</p>
              <p><strong>Featured Array Length:</strong> {featuredArray.length}</p>
              <p><strong>All POIs Count:</strong> {allPOIs.length}</p>
              <p><strong>Matched Featured POIs:</strong> {featuredPOIs.length}</p>
              <p><strong>Family Featured:</strong> {JSON.stringify(neighborhood.family_featured_8?.slice(0, 2))}</p>
              <p><strong>Nightlife Featured:</strong> {JSON.stringify(neighborhood.nightlife_featured_8?.slice(0, 2))}</p>
              <p><strong>Sample POI Names:</strong> {allPOIs.slice(0, 3).map(p => p.name).join(', ')}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
                  {neighborhood.name}
                </CardTitle>
                <p className="text-gray-600">{neighborhood.summary}</p>
              </div>
              {neighborhood.is_free && (
                <Badge className="bg-green-500">Free</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </h4>
                <p className="text-gray-700">{neighborhood.location_hint}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">💡 Interesting Fact</h4>
                <p className="text-gray-700">{neighborhood.interesting_fact}</p>
              </div>
            </div>

            {/* Transportation Guidance */}
            {neighborhood.mode_guidance && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Navigation className="w-4 h-4" />
                  Getting Around
                </h4>
                <p className="text-gray-700">{neighborhood.mode_guidance}</p>
              </div>
            )}

            {/* Route Toggle */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => { setActiveRoute('family'); setShowNavigator(false); }}
                variant={activeRoute === 'family' ? 'default' : 'outline'}
                className={`${activeRoute === 'family' ? 'bg-indigo-600 text-white' : ''} text-sm sm:text-base px-3 sm:px-4 py-2`}
              >
                <Users className="w-4 h-4 mr-2" />
                Family ({neighborhood.family_featured_8?.length || 0})
              </Button>
              <Button
                onClick={() => { setActiveRoute('nightlife'); setShowNavigator(false); }}
                variant={activeRoute === 'nightlife' ? 'default' : 'outline'}
                className={`${activeRoute === 'nightlife' ? 'bg-purple-600 text-white' : ''} text-sm sm:text-base px-3 sm:px-4 py-2`}
              >
                <Moon className="w-4 h-4 mr-2" />
                Nightlife ({neighborhood.nightlife_featured_8?.length || 0})
              </Button>
              {featuredPOIs.length > 0 && (
                <Button
                  onClick={() => setShowNavigator(!showNavigator)}
                  className={`${showNavigator ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'} text-white text-sm sm:text-base px-3 sm:px-4 py-2`}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  {showNavigator ? 'Hide Map' : 'Start Navigation'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {showNavigator ? (
          <TourNavigator 
            stops={activeStops}
            allStops={featuredPOIs}
            skippedStops={skippedStops}
            onToggleStop={toggleStopSelection}
            tourId={`${neighborhoodId}_${activeRoute}`}
            pois={allPOIs}
          />
        ) : (
          <>
            {/* POI List */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">
                {activeRoute === 'family' ? 'Family' : 'Nightlife'} Route Stops
              </h2>
              {featuredPOIs.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-gray-600">
                    <p>No stops found for this route. Check back soon!</p>
                  </CardContent>
                </Card>
              ) : (
                featuredPOIs.map((poi, index) => (
                  <motion.div
                    key={poi.poi_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h3 className="text-xl font-bold text-gray-900">{poi.name}</h3>
                                <Badge className="mt-1">{poi.category}</Badge>
                              </div>
                              {poi.map_url && (
                                <a 
                                  href={poi.map_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:text-indigo-700"
                                >
                                  <ExternalLink className="w-5 h-5" />
                                </a>
                              )}
                            </div>
                            <p className="text-gray-700 mb-3">{poi.description}</p>
                            
                            {/* Photo Tip */}
                            {poi.photo_tip && (
                              <div className="bg-amber-50 rounded-lg p-3 mb-3">
                                <div className="flex items-start gap-2">
                                  <span className="text-lg">📸</span>
                                  <div>
                                    <p className="font-semibold text-gray-900 text-sm">Photo Tip</p>
                                    <p className="text-gray-700 text-sm">{poi.photo_tip}</p>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Transportation Modes */}
                            {poi.best_modes && Array.isArray(poi.best_modes) && (
                              <div className="flex flex-wrap gap-2">
                                {poi.best_modes.map(mode => (
                                  <Badge key={mode} variant="outline" className="text-xs">
                                    {modeIcons[mode] || '🚶'} {mode}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>

            {/* Complete Tour Button */}
            {featuredPOIs.length > 0 && (
              <div className="mt-8 text-center">
                <Link to={createPageUrl(`TourComplete?tour_id=${neighborhoodId}_${activeRoute}`)}>
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:from-purple-600 hover:to-pink-600">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Completed This Route? Rate It!
                  </Button>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}