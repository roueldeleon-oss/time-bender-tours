import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Volume2, VolumeX, Cloud, Sun, CloudRain, Bike, Car, Train } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import TourNavigator from '../components/tours/TourNavigator';
import PremiumBundlePaywall from '../components/tours/PremiumBundlePaywall';
import TourCollaboration from '../components/social/TourCollaboration';
import TourReviews from '../components/tours/TourReviews';
import AIReviewSummary from '../components/tours/AIReviewSummary';
import TourSharing from '../components/social/TourSharing';
import TipCreatorSection from '../components/creator/TipCreatorSection';

export default function TourExperiencePage() {
  const urlParams = new URLSearchParams(window.location.search);
  const tourId = urlParams.get('tour_id');
  
  const [user, setUser] = useState(null);
  const [showNavigator, setShowNavigator] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [currentAudioStop, setCurrentAudioStop] = useState(null);
  const [selectedMode, setSelectedMode] = useState('walk');
  const [weatherCondition, setWeatherCondition] = useState('normal');
  const [skippedStops, setSkippedStops] = useState([]);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        await base44.entities.AuditEvent.create({
          event_name: 'tour_experience_start',
          user_email: currentUser.email,
          properties: { tour_id: tourId }
        });
      } catch (error) {
        console.log("User not logged in");
      }
    };
    fetchUser();
  }, [tourId]);

  const { data: tour, isLoading: loadingTour } = useQuery({
    queryKey: ['tour', tourId],
    queryFn: async () => {
      const tours = await base44.entities.Tour.filter({ id: tourId });
      const foundTour = tours[0];
      
      // Check if this tour corresponds to a neighborhood (better experience)
      if (foundTour && foundTour.tour_type === 'city_pack') {
        const title = foundTour.title.toLowerCase();
        const neighborhoodId = title.split(/\s+/)[0]; // "castleberry hill" -> "castleberry"
        
        const neighborhoods = await base44.entities.Neighborhood.filter({ neighborhood_id: neighborhoodId });
        if (neighborhoods.length > 0) {
          // Redirect to neighborhood detail page
          setTimeout(() => {
            window.location.href = createPageUrl(`NeighborhoodDetail?id=${neighborhoodId}`);
          }, 0);
          return null;
        }
      }
      
      return foundTour;
    },
    enabled: !!tourId
  });

  const { data: stops = [], isLoading: loadingStops } = useQuery({
    queryKey: ['tourStops', tourId],
    queryFn: async () => {
      // Try to find stops by database ID first
      let allStops = await base44.entities.TourStop.filter({ tour_id: tourId });
      
      // If no stops found and tour has a title, try to match by slug
      if (allStops.length === 0 && tour) {
        const slug = tour.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
        allStops = await base44.entities.TourStop.filter({ tour_id: slug });
      }
      
      return allStops.sort((a, b) => a.order - b.order).map(stop => ({
        ...stop,
        name: stop.stop_name,
        latitude: stop.latitude,
        longitude: stop.longitude,
        description: stop.story_beat,
        did_you_know: stop.did_you_know,
        photo_tip: stop.photo_prompts?.[0],
        then_image_url: stop.then_image_url
      }));
    },
    enabled: !!tourId && !!tour,
    initialData: []
  });

  const { data: pois = [], isLoading: loadingPOIs } = useQuery({
    queryKey: ['tourPOIs'],
    queryFn: async () => {
      const allNeighborhoodPOIs = await base44.entities.NeighborhoodPOI.list();
      return allNeighborhoodPOIs;
    },
    initialData: []
  });

  // Check if tour is premium and user has entitlement
  const premiumTourIds = [
    '6963e75fb69dbfd8037157a0', // Sweet Auburn
    '6963e75fb69dbfd80371579c', // South Downtown
    '6963e75fb69dbfd8037157a3', // Candler Park
    '6963e75fb69dbfd80371579d', // Castleberry Hill
    '6963e75fb69dbfd80371579e', // Atlanta University Center Tour (West End)
    '6963e75fb69dbfd8037157a2', // Little Five Points
    '6963e75fb69dbfd80371579f'  // Summerhill
  ];

  const isPremiumTour = tour && (premiumTourIds.includes(tourId) || tour.tour_type === 'premium');

  const { data: userEntitlements = [] } = useQuery({
    queryKey: ['userEntitlements', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      return await base44.entities.UserEntitlement.filter({
        user_id: user.id,
        status: 'active'
      });
    },
    enabled: !!user?.id && isPremiumTour,
    initialData: []
  });

  const { data: bundle } = useQuery({
    queryKey: ['premiumBundle'],
    queryFn: async () => {
      const bundles = await base44.entities.Bundle.filter({
        bundle_id: 'atl_premium_bundle_v1'
      });
      return bundles[0];
    },
    enabled: isPremiumTour,
  });

  const hasEntitlement = userEntitlements.some(e => 
    e.entitlement_id === 'bundle:atl_premium_bundle_v1' ||
    e.entitlement_id === 'atl_premium_bundle_v1'
  ) || user?.role === 'admin';

  // Don't auto-show paywall - let users access accessibility features
  // Paywall only shows when trying to start navigation

  const modeIcons = {
    walk: '🚶',
    bike: '🚴',
    drive: '🚗',
    transit: '🚇'
  };

  // Optimize route based on mode (reorder, don't remove)
  const optimizeStopsByMode = (allStops) => {
    if (!allStops || allStops.length === 0) return [];
    
    let optimizedStops = [...allStops].sort((a, b) => a.order - b.order);
    
    if (selectedMode === 'marta') {
      // For MARTA: prioritize stops near stations first
      const martaFriendly = ['Centennial Olympic Park', 'Peachtree Center', 'Underground Atlanta', 'Georgia State Capitol'];
      optimizedStops = allStops.sort((a, b) => {
        const aIsMarta = martaFriendly.includes(a.stop_name) ? 0 : 1;
        const bIsMarta = martaFriendly.includes(b.stop_name) ? 0 : 1;
        return aIsMarta - bIsMarta || a.order - b.order;
      });
    }
    
    return optimizedStops;
  };

  // Weather-based alternative routing
  const getWeatherAlternatives = () => {
    if (weatherCondition === 'rain') {
      return "☔ Rainy day tip: Start at Peachtree Center (indoor), then hit the museums/attractions (Georgia Aquarium, World of Coca-Cola, Civil Rights Center). Save outdoor stops like Centennial Park for when it clears.";
    } else if (weatherCondition === 'hot') {
      return "🌞 Hot day tip: Start early (before 10am) at outdoor stops. Take a midday break at air-conditioned attractions. Return outdoors after 4pm.";
    }
    return null;
  };

  // Audio playback handler
  const playAudioScript = (stop) => {
    if (!audioEnabled || !stop.audio_script) return;
    
    setCurrentAudioStop(stop.stop_name);
    const utterance = new SpeechSynthesisUtterance(stop.audio_script);
    utterance.rate = 0.9;
    utterance.onend = () => setCurrentAudioStop(null);
    window.speechSynthesis.speak(utterance);
  };

  const stopAudio = () => {
    window.speechSynthesis.cancel();
    setCurrentAudioStop(null);
  };

  const optimizedStops = optimizeStopsByMode(stops);
  const activeStops = optimizedStops.filter(stop => !skippedStops.includes(stop.id));
  const weatherTip = getWeatherAlternatives();

  const toggleStopSelection = (stopId) => {
    setSkippedStops(prev => 
      prev.includes(stopId) 
        ? prev.filter(id => id !== stopId)
        : [...prev, stopId]
    );
  };

  const handlePurchase = async () => {
    // Track analytics
    await base44.analytics.track({
      eventName: 'premium_bundle_purchase_started',
      properties: { bundle_id: 'atl_premium_bundle_v1', tour_id: tourId }
    });
    
    // In a real implementation, this would trigger the IAP flow
    alert('Purchase flow would be triggered here. This requires IAP integration with iOS/Android stores.');
    
    // For demo purposes, simulate successful purchase (admin only)
    if (user?.role === 'admin') {
      try {
        await base44.entities.UserEntitlement.create({
          user_id: user.id,
          entitlement_id: 'bundle:atl_premium_bundle_v1',
          source: 'admin',
          status: 'active',
          granted_at: new Date().toISOString()
        });
        
        await base44.analytics.track({
          eventName: 'premium_bundle_purchase_success',
          properties: { bundle_id: 'atl_premium_bundle_v1', tour_id: tourId }
        });
        
        setShowPaywall(false);
      } catch (error) {
        console.error('Failed to grant entitlement:', error);
      }
    }
  };

  const handleRestore = async () => {
    alert('Restore purchase would check for existing receipts. This requires IAP integration.');
  };

  const handleClosePaywall = () => {
    setShowPaywall(false);
  };

  const handleStartNavigation = () => {
    console.log('Navigation check:', { 
      isPremiumTour, 
      hasEntitlement, 
      tourId, 
      tourType: tour?.tour_type,
      userId: user?.id,
      userRole: user?.role,
      userEntitlements,
      premiumTourIds
    });
    // Check if premium tour requires entitlement for navigation
    if (isPremiumTour && !hasEntitlement) {
      console.log('BLOCKING - Showing paywall');
      setShowPaywall(true);
      return;
    }
    console.log('ALLOWING - Starting navigation');
    setShowNavigator(true);
  };

  if (loadingTour || loadingStops || loadingPOIs) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tour...</p>
        </div>
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Tour Not Found</h2>
            <p className="text-gray-600 mb-4">We couldn't find this tour.</p>
            <Link to={createPageUrl('ToursDiscovery')}>
              <Button>Back to Tours</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <Link to={createPageUrl('ToursDiscovery')}>
          <Button className="mb-6 border-2 border-gray-400 text-gray-700 bg-white hover:bg-gray-50 font-semibold">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tours
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
                  {tour.title}
                </CardTitle>
                <p className="text-gray-600">{tour.description}</p>
              </div>
              {tour.theme && (
                <Badge className="bg-gray-100 text-gray-700 capitalize">
                  {tour.theme.replace('_', ' ')}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Tour Details</h4>
                <p className="text-gray-700">{stops.length} stops • {tour.total_distance_km}km</p>
              </div>
            </div>

            {/* Mode Selection */}
            {tour.estimated_duration && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Choose Your Mode</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Object.entries(tour.estimated_duration).map(([mode, time]) => (
                    time && (
                      <button
                        key={mode}
                        onClick={() => setSelectedMode(mode)}
                        className={`${selectedMode === mode ? 'bg-indigo-600 text-white ring-2 ring-indigo-600' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'} rounded-lg p-3 transition-all`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{modeIcons[mode] || '🚶'}</span>
                          <span className="font-semibold capitalize">{mode}</span>
                        </div>
                        <p className="text-sm opacity-80">{time}</p>
                        {selectedMode === mode && (
                          <p className="text-xs mt-1 opacity-90">{optimizedStops.length} stops optimized</p>
                        )}
                      </button>
                    )
                  ))}
                </div>
              </div>
            )}

            {/* Weather Conditions */}
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-3">Weather Considerations</h4>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setWeatherCondition('normal')}
                  className={`${weatherCondition === 'normal' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700'} px-4 py-2 rounded-lg flex items-center gap-2 transition-all`}
                >
                  <Sun className="w-4 h-4" />
                  Normal
                </button>
                <button
                  onClick={() => setWeatherCondition('rain')}
                  className={`${weatherCondition === 'rain' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'} px-4 py-2 rounded-lg flex items-center gap-2 transition-all`}
                >
                  <CloudRain className="w-4 h-4" />
                  Rainy
                </button>
                <button
                  onClick={() => setWeatherCondition('hot')}
                  className={`${weatherCondition === 'hot' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700'} px-4 py-2 rounded-lg flex items-center gap-2 transition-all`}
                >
                  <Cloud className="w-4 h-4" />
                  Hot
                </button>
              </div>
              {weatherTip && (
                <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-900">{weatherTip}</p>
                </div>
              )}
            </div>

            {/* Stop Customization */}
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-3">Customize Your Route</h4>
              <p className="text-sm text-gray-600 mb-3">Pre-select stops to skip or do the full tour:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto p-2 bg-gray-50 rounded-lg">
                {optimizedStops.map((stop, index) => (
                  <button
                    key={stop.id}
                    onClick={() => toggleStopSelection(stop.id)}
                    className={`${skippedStops.includes(stop.id) ? 'bg-gray-200 text-gray-500 line-through' : 'bg-white text-gray-900'} border-2 ${skippedStops.includes(stop.id) ? 'border-gray-300' : 'border-indigo-600'} p-2 rounded-lg text-left text-xs transition-all hover:shadow-md`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{index + 1}</span>
                      <span className="truncate">{stop.stop_name}</span>
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {activeStops.length} of {optimizedStops.length} stops selected • Click to toggle
              </p>
            </div>

            {/* Audio Accessibility */}
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-3">Accessibility</h4>
              <button
                onClick={() => {
                  setAudioEnabled(!audioEnabled);
                  if (audioEnabled) stopAudio();
                }}
                className={`${audioEnabled ? 'bg-purple-600 text-white' : 'bg-white border-2 border-purple-600 text-purple-700'} px-6 py-3 rounded-lg flex items-center gap-2 transition-all hover:opacity-90 font-semibold`}
              >
                {audioEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                {audioEnabled ? 'Audio Narration ON' : 'Enable Audio Narration'}
              </button>
              <p className="text-xs text-gray-600 mt-2">
                Audio narration will read stop descriptions aloud using your device's text-to-speech.
              </p>
            </div>

            {/* Action Button */}
            <div className="flex flex-col sm:flex-row gap-3">
              {stops.length > 0 && (
                <>
                  <Button
                    onClick={() => showNavigator ? setShowNavigator(false) : handleStartNavigation()}
                    className={`${showNavigator ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'} text-white text-sm sm:text-base px-3 sm:px-4 py-2`}
                  >
                    {showNavigator ? 'Hide Navigation' : 'Start Navigation'}
                  </Button>
                  {skippedStops.length > 0 && (
                    <Button
                      onClick={() => setSkippedStops([])}
                      className="border-2 border-gray-500 text-gray-700 bg-white hover:bg-gray-50 font-semibold text-sm sm:text-base px-3 sm:px-4 py-2"
                    >
                      Reset Selection ({activeStops.length} stops)
                    </Button>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tour Collaboration */}
        {!showNavigator && (
          <TourCollaboration 
            tourId={tourId}
            tourTitle={tour.title}
            stops={activeStops}
          />
        )}

        {/* Tour Sharing */}
        {!showNavigator && (
          <TourSharing 
            tourId={tourId}
            tourTitle={tour.title}
            tourDescription={tour.description}
          />
        )}

        {/* Tip Creator - community tours only */}
        {!showNavigator && tour?.tour_type === 'user_created' && (
          <TipCreatorSection tour={tour} user={user} />
        )}

        {/* Reviews Section */}
        {!showNavigator && (
          <>
            <AIReviewSummary tourId={tourId} />
            <TourReviews tourId={tourId} />
          </>
        )}

        {/* Show paywall modal if trying to access premium content */}
        {showPaywall && isPremiumTour && !hasEntitlement && (
          <PremiumBundlePaywall
            bundle={bundle}
            onClose={handleClosePaywall}
            onPurchase={handlePurchase}
            onRestore={handleRestore}
          />
        )}

        {showNavigator ? (
          <TourNavigator 
            stops={activeStops}
            allStops={optimizedStops}
            skippedStops={skippedStops}
            onToggleStop={toggleStopSelection}
            tourId={tourId}
            pois={pois}
            selectedMode={selectedMode}
            audioEnabled={audioEnabled}
            onPlayAudio={playAudioScript}
            onStopAudio={stopAudio}
          />
        ) : (
          <>
            {/* Tour Stops Preview */}
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Tour Stops</h2>
                <Badge className="bg-indigo-600 text-white">
                  {activeStops.length} of {optimizedStops.length} stops • {selectedMode}
                </Badge>
              </div>
              {activeStops.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-gray-600">
                    <p>All stops have been skipped. Select some stops above to continue.</p>
                  </CardContent>
                </Card>
              ) : (
                activeStops.map((stop, index) => (
                  <Card key={stop.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{stop.stop_name}</h3>
                            {audioEnabled && stop.audio_script && (
                              <Button
                                onClick={() => currentAudioStop === stop.stop_name ? stopAudio() : playAudioScript(stop)}
                                size="sm"
                                variant={currentAudioStop === stop.stop_name ? "destructive" : "outline"}
                                className="ml-2"
                              >
                                {currentAudioStop === stop.stop_name ? (
                                  <>
                                    <VolumeX className="w-4 h-4 mr-1" />
                                    Stop
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-4 h-4 mr-1" />
                                    Play
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                          {stop.then_image_url && (
                            <img 
                              src={stop.then_image_url} 
                              alt={stop.stop_name}
                              className="w-full h-64 object-cover rounded-lg mb-3"
                            />
                          )}
                          <p className="text-gray-700 mb-3">{stop.story_beat}</p>
                          
                          {stop.did_you_know && (
                            <div className="bg-blue-50 rounded-lg p-3 mb-3">
                              <div className="flex items-start gap-2">
                                <span className="text-lg">💡</span>
                                <div>
                                  <p className="font-semibold text-gray-900 text-sm">Did You Know?</p>
                                  <p className="text-gray-700 text-sm">{stop.did_you_know}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {stop.photo_prompts && stop.photo_prompts.length > 0 && (
                            <div className="bg-amber-50 rounded-lg p-3">
                              <div className="flex items-start gap-2">
                                <span className="text-lg">📸</span>
                                <div>
                                  <p className="font-semibold text-gray-900 text-sm">Photo Tips</p>
                                  <ul className="text-gray-700 text-sm space-y-1">
                                    {stop.photo_prompts.map((prompt, i) => (
                                      <li key={i}>• {prompt}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}