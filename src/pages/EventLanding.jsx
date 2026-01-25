import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MapPin, Users, Calendar, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function EventLandingPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get('event_id');
  const joinToken = urlParams.get('token');
  
  const [user, setUser] = useState(null);
  const [joinCode, setJoinCode] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: event } = useQuery({
    queryKey: ['event', eventId],
    queryFn: async () => {
      const events = await base44.entities.Event.filter({ id: eventId });
      return events[0];
    },
    enabled: !!eventId
  });

  const { data: org } = useQuery({
    queryKey: ['organization', event?.org_id],
    queryFn: async () => {
      const orgs = await base44.entities.Organization.filter({ id: event.org_id });
      return orgs[0];
    },
    enabled: !!event?.org_id
  });

  const { data: eventTours = [] } = useQuery({
    queryKey: ['eventTours', eventId],
    queryFn: async () => {
      return await base44.entities.EventTour.filter({ event_id: eventId });
    },
    enabled: !!eventId
  });

  const { data: participant } = useQuery({
    queryKey: ['participant', eventId, user?.id],
    queryFn: async () => {
      const participants = await base44.entities.EventParticipant.filter({
        event_id: eventId,
        user_id: user.id
      });
      return participants[0];
    },
    enabled: !!eventId && !!user
  });

  const joinEventMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        base44.auth.redirectToLogin(window.location.href);
        return;
      }

      if (event.join_code !== joinCode.toUpperCase() && !joinToken) {
        alert('Invalid join code');
        return;
      }

      const existingParticipant = await base44.entities.EventParticipant.filter({
        event_id: eventId,
        user_id: user.id
      });

      if (existingParticipant.length > 0) {
        alert('You are already registered for this event');
        return;
      }

      await base44.entities.EventParticipant.create({
        event_id: eventId,
        user_id: user.id,
        display_name: user.full_name,
        email: user.email,
        checked_in: false,
        checkin_method: joinToken ? 'qr' : 'code'
      });

      await base44.analytics.track({
        eventName: 'corp_event_joined',
        properties: { event_id: eventId }
      });

      queryClient.invalidateQueries({ queryKey: ['participant'] });
    }
  });

  const checkInMutation = useMutation({
    mutationFn: async () => {
      if (!participant) return;

      await base44.entities.EventParticipant.update(participant.id, {
        checked_in: true,
        checkin_at: new Date().toISOString(),
        checkin_lat: 33.7550,
        checkin_lon: -84.3900
      });

      await base44.entities.EventAnalytics.create({
        event_id: eventId,
        org_id: event.org_id,
        user_id: user.id,
        participant_id: participant.id,
        event_name: 'checkin',
        latitude: 33.7550,
        longitude: -84.3900
      });

      queryClient.invalidateQueries({ queryKey: ['participant'] });
    }
  });

  if (!event || !org) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const brandStyle = {
    '--brand-primary': org.primary_color || '#003366',
    '--brand-accent': org.accent_color || '#991933'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6" style={brandStyle}>
      <div className="max-w-4xl mx-auto">
        {/* Branded Header */}
        {org.hero_image_url && (
          <div className="w-full h-48 mb-6 rounded-xl overflow-hidden">
            <img src={org.hero_image_url} alt={org.brand_name} className="w-full h-full object-cover" />
          </div>
        )}

        <Card className="mb-6">
          <CardHeader className="text-center">
            {org.logo_url && (
              <img src={org.logo_url} alt={org.brand_name} className="h-16 mx-auto mb-4" />
            )}
            <CardTitle className="text-3xl font-bold text-gray-900">{event.name}</CardTitle>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              <Badge variant="outline" className="text-base">
                <Calendar className="w-4 h-4 mr-2" />
                {new Date(event.start_at).toLocaleDateString()}
              </Badge>
              <Badge variant="outline" className="text-base">
                <MapPin className="w-4 h-4 mr-2" />
                {event.city}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {!participant ? (
              /* Join Form */
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 text-center">Join This Event</h3>
                <div className="flex gap-3">
                  <Input
                    placeholder="Enter join code"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    className="text-lg text-center font-mono"
                  />
                  <Button
                    onClick={() => joinEventMutation.mutate()}
                    disabled={joinCode.length !== 6 || joinEventMutation.isPending}
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                    className="text-white"
                  >
                    {joinEventMutation.isPending ? 'Joining...' : 'Join'}
                  </Button>
                </div>
              </div>
            ) : !participant.checked_in ? (
              /* Check-in */
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900">You're Registered!</h3>
                <p className="text-gray-600">Complete check-in to access your tours</p>
                <Button
                  onClick={() => checkInMutation.mutate()}
                  disabled={checkInMutation.isPending}
                  style={{ backgroundColor: 'var(--brand-accent)' }}
                  className="text-white px-8 py-6 text-lg"
                >
                  {checkInMutation.isPending ? 'Checking In...' : 'Check In Now'}
                </Button>
              </div>
            ) : (
              /* Checked In - Show Tours */
              <div className="space-y-4">
                <div className="text-center bg-green-50 rounded-lg p-4">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Check className="w-6 h-6 text-white" />
                  </div>
                  <p className="font-semibold text-green-900">You're Checked In!</p>
                </div>

                <h3 className="font-semibold text-gray-900">Your Tours</h3>
                <div className="space-y-3">
                  {eventTours.map(eventTour => (
                    <Link key={eventTour.id} to={createPageUrl(`TourExperience?tour_id=${eventTour.tour_id}`)}>
                      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {eventTour.title_override || 'Tour'}
                              </h4>
                              {eventTour.callout_message && (
                                <p className="text-sm text-gray-600">{eventTour.callout_message}</p>
                              )}
                            </div>
                            <Button
                              variant="outline"
                              style={{ borderColor: 'var(--brand-primary)', color: 'var(--brand-primary)' }}
                            >
                              Start Tour
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}