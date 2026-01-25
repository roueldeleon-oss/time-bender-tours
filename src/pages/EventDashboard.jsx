import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Users, Trophy, BarChart3, Download, QrCode, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function EventDashboardPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get('event_id');
  
  const [user, setUser] = useState(null);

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

  const { data: participants = [] } = useQuery({
    queryKey: ['participants', eventId],
    queryFn: async () => {
      return await base44.entities.EventParticipant.filter({ event_id: eventId });
    },
    enabled: !!eventId
  });

  const { data: teams = [] } = useQuery({
    queryKey: ['teams', eventId],
    queryFn: async () => {
      return await base44.entities.EventTeam.filter({ event_id: eventId });
    },
    enabled: !!eventId
  });

  const { data: analytics = [] } = useQuery({
    queryKey: ['analytics', eventId],
    queryFn: async () => {
      return await base44.entities.EventAnalytics.filter({ event_id: eventId });
    },
    enabled: !!eventId
  });

  const handleExportCSV = () => {
    const csv = [
      ['Email', 'Display Name', 'Checked In', 'Stops Completed', 'Points', 'Team'].join(','),
      ...participants.map(p => [
        p.email,
        p.display_name,
        p.checked_in ? 'Yes' : 'No',
        p.stops_completed || 0,
        p.points || 0,
        p.team_id || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `event-${eventId}-participants.csv`;
    a.click();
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

  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const checkedInCount = participants.filter(p => p.checked_in).length;
  const avgStops = participants.reduce((sum, p) => sum + (p.stops_completed || 0), 0) / (participants.length || 1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <Link to={createPageUrl(`OrgAdmin?org_id=${event.org_id}`)}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Organization
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold text-gray-900">{event.name}</CardTitle>
                <p className="text-gray-600">{event.city} • {new Date(event.start_at).toLocaleDateString()}</p>
              </div>
              <Badge className={
                event.status === 'active' ? 'bg-green-500' :
                event.status === 'published' ? 'bg-blue-500' :
                'bg-gray-500'
              }>
                {event.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent>
            {/* KPIs */}
            <div className="grid md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-600 text-sm">Total Participants</p>
                  <p className="text-3xl font-bold text-gray-900">{participants.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-600 text-sm">Checked In</p>
                  <p className="text-3xl font-bold text-green-600">{checkedInCount}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-600 text-sm">Avg Stops</p>
                  <p className="text-3xl font-bold text-indigo-600">{avgStops.toFixed(1)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-600 text-sm">Analytics Events</p>
                  <p className="text-3xl font-bold text-gray-900">{analytics.length}</p>
                </CardContent>
              </Card>
            </div>

            {/* Join Info */}
            <Card className="mb-6 bg-indigo-50">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-3">Join Information</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Join Code:</span>
                    <Badge className="bg-indigo-600 text-white text-lg px-4">{event.join_code}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Landing URL:</span>
                    <code className="text-sm bg-white px-2 py-1 rounded">
                      /EventLanding?event_id={event.id}
                    </code>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="participants">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="participants">Participants</TabsTrigger>
                <TabsTrigger value="teams">Teams</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>

              <TabsContent value="participants" className="space-y-3">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-gray-900">All Participants</h3>
                  <Button onClick={handleExportCSV} variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
                {participants.length === 0 ? (
                  <p className="text-center text-gray-600 py-8">No participants yet</p>
                ) : (
                  <div className="space-y-2">
                    {participants.map(p => (
                      <Card key={p.id}>
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-gray-900">{p.display_name}</p>
                              <p className="text-sm text-gray-600">{p.email}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge variant={p.checked_in ? 'default' : 'outline'}>
                                {p.checked_in ? 'Checked In' : 'Not Checked In'}
                              </Badge>
                              <span className="text-sm text-gray-600">{p.stops_completed || 0} stops</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="teams" className="space-y-3">
                {teams.length === 0 ? (
                  <p className="text-center text-gray-600 py-8">No teams created yet</p>
                ) : (
                  <div className="space-y-3">
                    {teams.sort((a, b) => b.points - a.points).map((team, idx) => (
                      <Card key={team.id}>
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-600">
                                {idx + 1}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">{team.name}</p>
                                <p className="text-sm text-gray-600">{team.member_count} members</p>
                              </div>
                            </div>
                            <Badge className="bg-indigo-600 text-white text-lg px-4">
                              {team.points} pts
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="analytics" className="space-y-3">
                <p className="text-gray-600">
                  Total Events Logged: <strong>{analytics.length}</strong>
                </p>
                <div className="grid md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-gray-600 text-sm">POI Entries</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analytics.filter(a => a.event_name === 'poi_enter').length}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-gray-600 text-sm">Check-ins</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analytics.filter(a => a.event_name === 'checkin').length}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-gray-600 text-sm">Badges Earned</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analytics.filter(a => a.event_name === 'badge_earned').length}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}