import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft, Calendar, MapPin, Users, Trophy, Search, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function EventBuilderPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get('org_id');
  const eventId = urlParams.get('event_id');
  
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    city: 'Atlanta',
    timezone: 'America/New_York',
    start_at: '',
    end_at: '',
    landing_slug: '',
    join_code: '',
    max_participants: 500,
    requires_checkin: true,
    team_challenges_enabled: false,
    quest_packs_enabled: false,
    analytics_enabled: true,
    sso_enabled: false
  });
  const [selectedTours, setSelectedTours] = useState([]);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: org } = useQuery({
    queryKey: ['organization', orgId],
    queryFn: async () => {
      const orgs = await base44.entities.Organization.filter({ id: orgId });
      return orgs[0];
    },
    enabled: !!orgId
  });

  const { data: tours = [] } = useQuery({
    queryKey: ['tours'],
    queryFn: () => base44.entities.Tour.list(),
    initialData: []
  });

  const createEventMutation = useMutation({
    mutationFn: async () => {
      const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const slug = formData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      
      const event = await base44.entities.Event.create({
        org_id: orgId,
        name: formData.name,
        city: formData.city,
        timezone: formData.timezone,
        status: 'draft',
        start_at: formData.start_at,
        end_at: formData.end_at,
        landing_slug: slug,
        join_code: joinCode,
        join_methods: ['qr', 'link', 'code'],
        visibility: 'private_unlisted',
        requires_checkin: formData.requires_checkin,
        max_participants: formData.max_participants,
        team_challenges_enabled: formData.team_challenges_enabled,
        quest_packs_enabled: formData.quest_packs_enabled,
        analytics_enabled: formData.analytics_enabled,
        sso_enabled: formData.sso_enabled
      });

      // Create event tours
      for (const tourId of selectedTours) {
        await base44.entities.EventTour.create({
          event_id: event.id,
          tour_id: tourId,
          requires_checkin: formData.requires_checkin,
          geo_fence_m: 250
        });
      }

      await base44.analytics.track({
        eventName: 'corp_event_created',
        properties: { event_id: event.id, org_id: orgId }
      });

      return event;
    },
    onSuccess: (event) => {
      queryClient.invalidateQueries({ queryKey: ['events', orgId] });
      alert('Event created successfully!');
      window.location.href = createPageUrl(`EventDashboard?event_id=${event.id}`);
    }
  });

  const handleTourToggle = (tourId) => {
    setSelectedTours(prev => 
      prev.includes(tourId) 
        ? prev.filter(id => id !== tourId)
        : [...prev, tourId]
    );
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Access Required</h2>
            <Button onClick={() => window.history.back()}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <Link to={createPageUrl(`OrgAdmin?org_id=${orgId}`)}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Organization
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">Create Event</CardTitle>
            <p className="text-gray-600">Configure your branded corporate event</p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Event Details
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Acme Team Summit 2026"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date/Time</label>
                  <Input
                    type="datetime-local"
                    value={formData.start_at}
                    onChange={(e) => setFormData({...formData, start_at: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date/Time</label>
                  <Input
                    type="datetime-local"
                    value={formData.end_at}
                    onChange={(e) => setFormData({...formData, end_at: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                />
              </div>
            </div>

            {/* Access Settings */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Access Settings
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Participants</label>
                <Input
                  type="number"
                  value={formData.max_participants}
                  onChange={(e) => setFormData({...formData, max_participants: parseInt(e.target.value)})}
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700">Require Geofenced Check-in</label>
                <Switch
                  checked={formData.requires_checkin}
                  onCheckedChange={(checked) => setFormData({...formData, requires_checkin: checked})}
                />
              </div>
            </div>

            {/* Features */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Features
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Team Challenges</label>
                  <Switch
                    checked={formData.team_challenges_enabled}
                    onCheckedChange={(checked) => setFormData({...formData, team_challenges_enabled: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Quest Packs</label>
                  <Switch
                    checked={formData.quest_packs_enabled}
                    onCheckedChange={(checked) => setFormData({...formData, quest_packs_enabled: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Analytics Dashboard</label>
                  <Switch
                    checked={formData.analytics_enabled}
                    onCheckedChange={(checked) => setFormData({...formData, analytics_enabled: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">SSO (Enterprise)</label>
                  <Switch
                    checked={formData.sso_enabled}
                    onCheckedChange={(checked) => setFormData({...formData, sso_enabled: checked})}
                  />
                </div>
              </div>
            </div>

            {/* Tour Selection */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Select Tours ({selectedTours.length} selected)
              </h3>
              <div className="max-h-96 overflow-y-auto space-y-2">
                {tours.map(tour => (
                  <div
                    key={tour.id}
                    onClick={() => handleTourToggle(tour.id)}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedTours.includes(tour.id)
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{tour.title}</h4>
                        <p className="text-sm text-gray-600">{tour.description}</p>
                      </div>
                      {selectedTours.includes(tour.id) && (
                        <Badge className="bg-indigo-600 text-white">Selected</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Create Button */}
            <Button
              onClick={() => createEventMutation.mutate()}
              disabled={!formData.name || selectedTours.length === 0 || createEventMutation.isPending}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg"
            >
              <Save className="w-5 h-5 mr-2" />
              {createEventMutation.isPending ? 'Creating...' : 'Create Event'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}