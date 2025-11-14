import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import TourNavigator from '../components/tours/TourNavigator';

export default function TourExperiencePage() {
  const urlParams = new URLSearchParams(window.location.search);
  const tourId = urlParams.get('tour_id');
  
  const [user, setUser] = useState(null);
  const [showNavigator, setShowNavigator] = useState(false);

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
      return tours[0];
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

  const modeIcons = {
    walk: '🚶',
    bike: '🚴',
    drive: '🚗',
    transit: '🚇'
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
          <Button variant="ghost" className="mb-6">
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

            {/* Transportation Guidance */}
            {tour.estimated_duration && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Getting Around</h4>
                <div className="grid md:grid-cols-4 gap-3">
                  {Object.entries(tour.estimated_duration).map(([mode, time]) => (
                    time && (
                      <div key={mode} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{modeIcons[mode] || '🚶'}</span>
                          <span className="font-semibold capitalize text-gray-900">{mode}</span>
                        </div>
                        <p className="text-sm text-gray-600">{time}</p>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}

            {/* Action Button */}
            <div className="flex flex-col sm:flex-row gap-3">
              {stops.length > 0 && (
                <Button
                  onClick={() => setShowNavigator(!showNavigator)}
                  className={`${showNavigator ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'} text-white text-sm sm:text-base px-3 sm:px-4 py-2`}
                >
                  {showNavigator ? 'Hide Navigation' : 'Start Navigation'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {showNavigator ? (
          <TourNavigator 
            stops={stops}
            tourId={tourId}
            pois={pois}
          />
        ) : (
          <>
            {/* Tour Stops Preview */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Tour Stops</h2>
              {stops.length === 0 ? (
                <Card>
                  <CardContent className="pt-6 text-center text-gray-600">
                    <p>No stops found for this tour. Check back soon!</p>
                  </CardContent>
                </Card>
              ) : (
                stops.map((stop, index) => (
                  <Card key={stop.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 mb-2">{stop.stop_name}</h3>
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