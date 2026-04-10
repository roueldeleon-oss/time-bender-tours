import { useState, useEffect } from 'react';
import { getAllCachedTours } from '@/hooks/useTourCache';
import DownloadTourButton from '../components/tours/DownloadTourButton';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { MapPin, Clock, Users, Moon, Lock, Search, Star, Sparkles, Accessibility } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AITourRecommendations from '../components/tours/AITourRecommendations';
import TourSharing from '../components/social/TourSharing';
import { useLanguage } from '../components/context/LanguageContext';
import { getTranslations } from '../components/translations/translations';

export default function ToursDiscovery() {
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stepFreeOnly, setStepFreeOnly] = useState(false);
  const { language } = useLanguage();
  const t = getTranslations(language);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const isOffline = !navigator.onLine;

  const { data: tours = [], isLoading: loadingTours } = useQuery({
    queryKey: ['tours'],
    queryFn: async () => {
      if (isOffline) return getAllCachedTours();
      const allTours = await base44.entities.Tour.list();
      return allTours.filter(t => t.is_active !== false);
    },
    initialData: []
  });

  const { data: tourStopCounts = {} } = useQuery({
    queryKey: ['tourStopCounts'],
    queryFn: async () => {
      const allStops = await base44.entities.TourStop.list();
      const counts = {};
      allStops.forEach(stop => {
        counts[stop.tour_id] = (counts[stop.tour_id] || 0) + 1;
      });
      return counts;
    },
    initialData: {}
  });

  const { data: neighborhoods = [], isLoading: loadingNeighborhoods } = useQuery({
    queryKey: ['neighborhoods'],
    queryFn: () => base44.entities.Neighborhood.list(),
    initialData: []
  });

  const hasNeighborhoodsPack = user?.role === 'admin' || user?.unlocked_packs?.includes('neighborhoods_food_photo_pack');

  const hiddenNeighborhoods = [
    'atl_summerhill', 'cabbage_town', 'reynoldstown', 'kirkwood', 'decatur',
    'west_side', 'grant_park', 'midtown', 'sweet_auburn', 'poncey_highland',
    'vine_city', 'buckhead', 'edgewood', 'east_lake', 'west_end',
    'ansley_park', 'summerhill', 'ormewood', 'south_downtown',
    'virginia_highland', 'downtown', 'castleberry', 'inman_park'
  ];

  const filteredNeighborhoods = neighborhoods.filter(n => {
    const matchesSearch = n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         n.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' ||
                           (selectedCategory === 'free' && n.is_free) ||
                           (selectedCategory === 'premium' && !n.is_free);
    const isNotHidden = !hiddenNeighborhoods.includes(n.neighborhood_id);
    return matchesSearch && matchesCategory && isNotHidden;
  });

  const filteredTours = tours.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         t.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' ||
                           (selectedCategory === 'free' && t.tour_type === 'free') ||
                           (selectedCategory === 'premium' && t.tour_type !== 'free');
    const matchesStepFree = !stepFreeOnly || t.is_step_free === true;
    return matchesSearch && matchesCategory && matchesStepFree;
  });

  // Sort tours: Featured tours first, then free, then premium
  const sortedTours = [...filteredTours].sort((a, b) => {
    const aIsFeatured = a.is_featured === true;
    const bIsFeatured = b.is_featured === true;
    const aIsFree = a.tour_type === 'free';
    const bIsFree = b.tour_type === 'free';

    if (aIsFeatured && !bIsFeatured) return -1;
    if (!aIsFeatured && bIsFeatured) return 1;
    if (aIsFree && !bIsFree) return -1;
    if (!aIsFree && bIsFree) return 1;
    return 0;
  });

  if (loadingTours || loadingNeighborhoods) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">{t.loading}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{t.discoverAtlanta}</h1>
          <p className="text-gray-600">{t.exploreNeighborhoods}</p>
        </div>

        {/* Quick Links */}
        <div className="mb-8 flex flex-wrap gap-3">
          <Link to={createPageUrl('AddOns')}>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Sparkles className="w-4 h-4 mr-2" />
              {t.browseAddOns}
            </Button>
          </Link>
          <Link to={createPageUrl('MyPacks')}>
            <Button className="border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold">
              <Users className="w-4 h-4 mr-2" />
              {t.myToursAddOns}
            </Button>
          </Link>
        </div>

        {/* AI Tour Recommendations */}
        {tours.length > 0 && (
          <AITourRecommendations 
            tours={tours}
            user={user}
            tourStopCounts={tourStopCounts}
          />
        )}

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('all')}
              size="sm"
            >
              {t.all}
            </Button>
            <Button
              variant={selectedCategory === 'free' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('free')}
              size="sm"
            >
              {t.free}
            </Button>
            <Button
              variant={selectedCategory === 'premium' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('premium')}
              size="sm"
            >
              {t.premium}
            </Button>
            <Button
              variant={stepFreeOnly ? 'default' : 'outline'}
              onClick={() => setStepFreeOnly(prev => !prev)}
              size="sm"
              className={stepFreeOnly ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              <Accessibility className="w-4 h-4 mr-1" />
              Step-Free
            </Button>
          </div>
        </div>

        {/* Themed Tours Section */}
        {sortedTours.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {language === 'en' ? 'Featured, Free, and Premium Add-On Tours' : 'Tours Destacados, Gratis y Premium'}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedTours.map(tour => {
                const isFeatured = tour.is_featured === true;
                const premiumTours = [
                  'Sweet Auburn', 'South Downtown', 'Candler Park',
                  'Castleberry Hill', 'Atlanta University Center Tour (West End)',
                  'Little Five Points', 'Summerhill'
                ];
                const isPremiumTour = premiumTours.includes(tour.title);

                return (
                  <Link key={tour.id} to={createPageUrl(`TourExperience?tour_id=${tour.id}`)}>
                    <Card className="h-full hover:shadow-xl transition-all cursor-pointer group overflow-hidden">
                      {tour.image_url && (
                        <div className="h-48 overflow-hidden">
                          <img 
                            src={tour.image_url} 
                            alt={tour.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <CardHeader>
                        <div className="flex items-start justify-between mb-2">
                          <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                            {tour.title}
                          </CardTitle>
                          {tour.average_rating && (
                            <Badge className="bg-yellow-100 text-yellow-700 flex items-center gap-1">
                              <Star className="w-3 h-3 fill-yellow-500" />
                              {tour.average_rating}
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {isFeatured && (
                            <Badge className="bg-indigo-500 text-white">{t.featured}</Badge>
                          )}
                          {tour.tour_type === 'free' && (
                            <Badge className="bg-green-500 text-white">{t.free}</Badge>
                          )}
                          {isPremiumTour && (
                            <Badge className="bg-amber-500 text-white">{t.premium} $</Badge>
                          )}
                          {tour.is_step_free && (
                            <Badge className="bg-blue-100 text-blue-700 flex items-center gap-1">
                              <Accessibility className="w-3 h-3" />
                              Step-Free
                            </Badge>
                          )}
                          {tour.theme && (
                            <Badge className="bg-gray-100 text-gray-700 capitalize">
                              {tour.theme === 'historical' ? t.historical : 
                               tour.theme === 'food_beverage' ? t.foodBeverage : 
                               tour.theme.replace('_', ' ')}
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                          {tour.description}
                        </p>
                        
                        {tour.popular_tags && Object.keys(tour.popular_tags).length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {Object.entries(tour.popular_tags)
                              .sort(([,a], [,b]) => b - a)
                              .slice(0, 3)
                              .map(([tag]) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag.replace('_', ' ')}
                                </Badge>
                              ))}
                          </div>
                        )}

                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{tour.estimated_duration?.walk || '2-3 hrs'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{tourStopCounts[tour.id] || 0} {t.stops}</span>
                          </div>
                          {tour.total_ratings > 0 && (
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              <span>{tour.total_ratings} {tour.total_ratings === 1 ? t.review : t.reviews}</span>
                            </div>
                          )}
                        </div>
                        
                        {tour.tour_type === 'user_created' && tour.creator_name && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-xs text-gray-500">Created by {tour.creator_name}</p>
                          </div>
                        )}

                        <div className="mt-3 pt-3 border-t flex items-center justify-between">
                          <TourSharing 
                            tourId={tour.id}
                            tourTitle={tour.title}
                            tourDescription={tour.description}
                            compact
                          />
                          <DownloadTourButton tour={tour} />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        )}


      </div>
    </div>
  );
}