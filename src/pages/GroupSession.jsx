import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Users, MapPin, Route, Trophy, Copy, QrCode, LogOut, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import FriendsTeamsPaywall from '../components/group/FriendsTeamsPaywall';

export default function GroupSessionPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('session_id');
  const tourId = urlParams.get('tour_id');
  
  const [user, setUser] = useState(null);
  const [hasTeamsMode, setHasTeamsMode] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        const packs = currentUser.unlocked_packs || [];
        if (packs.includes('friends_teams_mode_v1')) {
          setHasTeamsMode(true);
        }
      } catch (error) {
        console.log("User not logged in");
      }
    };
    fetchUser();
  }, []);

  const { data: session } = useQuery({
    queryKey: ['groupSession', sessionId],
    queryFn: async () => {
      if (!sessionId) return null;
      const sessions = await base44.entities.GroupSession.filter({ id: sessionId });
      return sessions[0];
    },
    enabled: !!sessionId
  });

  const { data: tour } = useQuery({
    queryKey: ['tour', tourId || session?.tour_id],
    queryFn: async () => {
      const id = tourId || session?.tour_id;
      if (!id) return null;
      const tours = await base44.entities.Tour.filter({ id });
      return tours[0];
    },
    enabled: !!(tourId || session?.tour_id)
  });

  const { data: leaderboard = [] } = useQuery({
    queryKey: ['leaderboard', sessionId],
    queryFn: async () => {
      if (!sessionId) return [];
      const events = await base44.entities.LeaderboardEvent.filter({ session_id: sessionId });
      
      // Aggregate by user
      const userScores = {};
      events.forEach(event => {
        if (!userScores[event.user_id]) {
          userScores[event.user_id] = { user_id: event.user_id, points: 0, events: [] };
        }
        userScores[event.user_id].points += event.points;
        userScores[event.user_id].events.push(event.event_type);
      });
      
      return Object.values(userScores).sort((a, b) => b.points - a.points);
    },
    enabled: !!sessionId
  });

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      if (!hasTeamsMode) {
        setShowPaywall(true);
        await base44.analytics.track({
          eventName: 'friends_teams_paywall_viewed',
          properties: { source: 'create_session' }
        });
        return null;
      }

      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const expiresAt = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString();
      
      const newSession = await base44.entities.GroupSession.create({
        tour_id: tourId,
        host_user_id: user.id,
        invite_code: code,
        status: 'active',
        expires_at: expiresAt,
        share_live_location: true,
        location_update_seconds: 10,
        privacy_mode: 'approximate',
        auto_reroute: false,
        midpoint_mode: 'walk',
        members: [{
          user_id: user.id,
          display_name: user.full_name,
          role: 'host',
          team_id: null
        }]
      });

      await base44.analytics.track({
        eventName: 'group_session_created',
        properties: { session_id: newSession.id, tour_id: tourId }
      });

      return newSession;
    },
    onSuccess: (newSession) => {
      if (newSession) {
        window.location.href = createPageUrl(`GroupSession?session_id=${newSession.id}`);
      }
    }
  });

  const joinSessionMutation = useMutation({
    mutationFn: async () => {
      if (!hasTeamsMode) {
        setShowPaywall(true);
        return null;
      }

      const sessions = await base44.entities.GroupSession.filter({ invite_code: inviteCode.toUpperCase() });
      if (sessions.length === 0) {
        alert('Session not found. Check the invite code.');
        return null;
      }

      const foundSession = sessions[0];
      const updatedMembers = [
        ...foundSession.members,
        {
          user_id: user.id,
          display_name: user.full_name,
          role: 'member',
          team_id: null
        }
      ];

      await base44.entities.GroupSession.update(foundSession.id, { members: updatedMembers });

      await base44.analytics.track({
        eventName: 'group_session_joined',
        properties: { session_id: foundSession.id }
      });

      return foundSession;
    },
    onSuccess: (foundSession) => {
      if (foundSession) {
        window.location.href = createPageUrl(`GroupSession?session_id=${foundSession.id}`);
      }
    }
  });

  const leaveSessionMutation = useMutation({
    mutationFn: async () => {
      const updatedMembers = session.members.filter(m => m.user_id !== user.id);
      await base44.entities.GroupSession.update(session.id, { members: updatedMembers });

      await base44.analytics.track({
        eventName: 'group_session_left',
        properties: { session_id: session.id }
      });
    },
    onSuccess: () => {
      window.location.href = createPageUrl('ToursDiscovery');
    }
  });

  const handleCopyInvite = () => {
    const inviteUrl = `${window.location.origin}${createPageUrl(`GroupSession?tour_id=${tour?.id}`)}&invite=${session.invite_code}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);

    base44.analytics.track({
      eventName: 'group_invite_copied',
      properties: { session_id: session.id }
    });
  };

  const handlePurchase = async () => {
    await base44.analytics.track({
      eventName: 'friends_teams_purchase_success',
      properties: { source: 'group_session' }
    });

    if (user?.role === 'admin') {
      const updatedPacks = [...(user.unlocked_packs || []), 'friends_teams_mode_v1'];
      await base44.auth.updateMe({ unlocked_packs: updatedPacks });
      setHasTeamsMode(true);
      setShowPaywall(false);
    } else {
      alert('Purchase flow would be triggered here. This requires IAP integration.');
    }
  };

  const handleRestore = () => {
    alert('Restore purchase would check for existing receipts. This requires IAP integration.');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
            <p className="text-gray-600 mb-4">Please log in to use Friends & Teams Mode.</p>
            <Button onClick={() => base44.auth.redirectToLogin()}>Log In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Create/Join screen
  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          <Link to={createPageUrl('ToursDiscovery')}>
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Tours
            </Button>
          </Link>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    Friends & Teams Mode
                  </CardTitle>
                  <p className="text-gray-600">
                    {tour?.title || 'Tour together with live progress'}
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Create Session */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Start a Group Tour</h3>
                <p className="text-gray-600 mb-4">
                  Create a session and invite friends to tour together
                </p>
                <Button
                  onClick={() => createSessionMutation.mutate()}
                  disabled={createSessionMutation.isPending}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4"
                >
                  {createSessionMutation.isPending ? 'Creating...' : 'Create Group Session'}
                </Button>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Join Existing Session</h3>
                <p className="text-gray-600 mb-4">
                  Enter the 6-digit invite code from your friend
                </p>
                <div className="flex gap-3">
                  <Input
                    placeholder="ABCD12"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    className="text-lg text-center font-mono"
                  />
                  <Button
                    onClick={() => joinSessionMutation.mutate()}
                    disabled={inviteCode.length !== 6 || joinSessionMutation.isPending}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {joinSessionMutation.isPending ? 'Joining...' : 'Join'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {showPaywall && (
          <FriendsTeamsPaywall
            onClose={() => setShowPaywall(false)}
            onPurchase={handlePurchase}
            onRestore={handleRestore}
          />
        )}
      </div>
    );
  }

  // Active session screen
  const isHost = session.host_user_id === user.id;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <Link to={createPageUrl('ToursDiscovery')}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tours
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {tour?.title || 'Group Tour'}
                  </CardTitle>
                  <p className="text-gray-600">
                    {session.members.length} {session.members.length === 1 ? 'member' : 'members'}
                  </p>
                </div>
              </div>
              <Button
                onClick={() => leaveSessionMutation.mutate()}
                variant="outline"
                className="text-red-600 border-red-600"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Leave
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            {/* Invite Section */}
            <div className="bg-indigo-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-indigo-900 mb-1">Invite Code</h3>
                  <p className="text-3xl font-mono font-bold text-indigo-600">{session.invite_code}</p>
                </div>
                <Button
                  onClick={handleCopyInvite}
                  variant="outline"
                  className="border-indigo-600 text-indigo-600"
                >
                  {copySuccess ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Link
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="members" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="members">
                  <Users className="w-4 h-4 mr-2" />
                  Members
                </TabsTrigger>
                <TabsTrigger value="midpoint">
                  <Route className="w-4 h-4 mr-2" />
                  Midpoint
                </TabsTrigger>
                <TabsTrigger value="leaderboard">
                  <Trophy className="w-4 h-4 mr-2" />
                  Leaderboard
                </TabsTrigger>
              </TabsList>

              <TabsContent value="members" className="space-y-3">
                {session.members.map((member, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{member.display_name}</p>
                        {member.role === 'host' && (
                          <Badge className="bg-indigo-600 text-white">Host</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="midpoint" className="text-center py-8">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Meet-at-Midpoint</h3>
                <p className="text-gray-600 mb-4">
                  Calculate the best meeting spot based on everyone's location
                </p>
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  Calculate Midpoint
                </Button>
              </TabsContent>

              <TabsContent value="leaderboard" className="space-y-3">
                {leaderboard.length === 0 ? (
                  <div className="text-center py-8">
                    <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No scores yet. Start checking in at POIs!</p>
                  </div>
                ) : (
                  leaderboard.map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-600">
                          {idx + 1}
                        </div>
                        <p className="font-semibold text-gray-900">User {entry.user_id.substring(0, 8)}</p>
                      </div>
                      <Badge className="bg-indigo-600 text-white text-lg px-4">
                        {entry.points} pts
                      </Badge>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {showPaywall && (
        <FriendsTeamsPaywall
          onClose={() => setShowPaywall(false)}
          onPurchase={handlePurchase}
          onRestore={handleRestore}
        />
      )}
    </div>
  );
}