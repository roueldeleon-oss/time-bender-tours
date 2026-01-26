import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Calendar, MapPin, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function MyItineraries() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: itineraries = [], isLoading } = useQuery({
    queryKey: ['myItineraries', user?.email],
    queryFn: () => base44.entities.UserItinerary.filter({ user_email: user.email }),
    enabled: !!user?.email,
    initialData: []
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold mb-4">Login Required</h2>
            <Button onClick={() => base44.auth.redirectToLogin()}>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusColors = {
    planning: 'bg-blue-100 text-blue-700',
    confirmed: 'bg-green-100 text-green-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-gray-100 text-gray-700'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Itineraries</h1>
            <p className="text-gray-600">Plan and manage your Atlanta adventures</p>
          </div>
          <Link to={createPageUrl('ItineraryBuilder')}>
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Itinerary
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : itineraries.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-gray-600 mb-4">You haven't created any itineraries yet</p>
              <Link to={createPageUrl('ItineraryBuilder')}>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Itinerary
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {itineraries.map(itinerary => (
              <Link key={itinerary.id} to={createPageUrl(`ItineraryBuilder?id=${itinerary.id}`)}>
                <Card className="hover:shadow-xl transition-shadow cursor-pointer h-full">
                  {itinerary.cover_image_url && (
                    <div className="h-48 overflow-hidden">
                      <img 
                        src={itinerary.cover_image_url} 
                        alt={itinerary.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-xl">{itinerary.title}</CardTitle>
                      <Badge className={statusColors[itinerary.status]}>
                        {itinerary.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {itinerary.description && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {itinerary.description}
                      </p>
                    )}
                    <div className="space-y-2 text-sm text-gray-600">
                      {itinerary.start_date && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{itinerary.start_date}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{itinerary.total_days} {itinerary.total_days === 1 ? 'day' : 'days'}</span>
                      </div>
                      {itinerary.estimated_budget > 0 && (
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          <span>${itinerary.estimated_budget}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}