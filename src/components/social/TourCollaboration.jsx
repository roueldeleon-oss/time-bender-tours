import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Users, Share2, MapPin, Clock, Copy, Check, Link as LinkIcon, MessageCircle } from 'lucide-react';

export default function TourCollaboration({ tourId, tourTitle, stops, onCreateSession }) {
  const [shareMode, setShareMode] = useState(null);
  const [inviteEmails, setInviteEmails] = useState('');
  const [shareLink, setShareLink] = useState(null);
  const [meetingPoint, setMeetingPoint] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const generateShareLink = useMutation({
    mutationFn: async () => {
      const baseUrl = window.location.origin;
      const link = `${baseUrl}${window.location.pathname}?tour_id=${tourId}&shared=true`;
      return link;
    },
    onSuccess: (link) => {
      setShareLink(link);
    }
  });

  const suggestMeetingPoint = useMutation({
    mutationFn: async () => {
      const prompt = `You are a tour coordination expert. Suggest the best meeting point for a group starting this tour:

**Tour:** ${tourTitle}
**Number of Stops:** ${stops.length}
**First Few Stops:**
${stops.slice(0, 3).map((stop, idx) => `${idx + 1}. ${stop.name || stop.stop_name} (${stop.latitude}, ${stop.longitude})`).join('\n')}

Provide:
1. Best meeting point (should be near the first stop or a central landmark)
2. Why this location is ideal
3. Nearby landmarks for easy identification
4. Parking information if relevant
5. Public transit access
6. Suggested meeting time recommendations
7. What to bring/wear recommendations

Return JSON format.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            meeting_point: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                description: { type: 'string' },
                why_ideal: { type: 'string' }
              }
            },
            nearby_landmarks: { type: 'array', items: { type: 'string' } },
            parking_info: { type: 'string' },
            transit_access: { type: 'string' },
            timing_recommendations: { type: 'array', items: { type: 'string' } },
            what_to_bring: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setMeetingPoint(data);
    }
  });

  const sendInvites = async () => {
    const emails = inviteEmails.split(',').map(e => e.trim()).filter(e => e);
    if (emails.length === 0) return;

    const shareUrl = shareLink || window.location.href;
    
    for (const email of emails) {
      await base44.integrations.Core.SendEmail({
        to: email,
        subject: `Join me on ${tourTitle}!`,
        body: `Hi! I'm planning to take the "${tourTitle}" tour and would love for you to join me.

Tour Details:
- ${stops.length} stops
- Duration: Varies by pace
- Mode: Walking, biking, or transit

${meetingPoint ? `Meeting Point: ${meetingPoint.meeting_point.name}\n${meetingPoint.meeting_point.description}\n\n` : ''}

Click here to view the tour: ${shareUrl}

Let me know if you can make it!`
      });
    }

    alert(`Invites sent to ${emails.length} ${emails.length === 1 ? 'person' : 'people'}!`);
    setInviteEmails('');
  };

  const copyShareLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-purple-500" />
          Tour Collaboration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!shareMode ? (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Invite friends or share your tour plans
            </p>

            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={() => {
                  setShareMode('invite');
                  generateShareLink.mutate();
                }}
                className="bg-purple-600 flex flex-col items-center p-6 h-auto"
              >
                <MessageCircle className="w-6 h-6 mb-2" />
                <span className="text-sm">Invite Friends</span>
              </Button>

              <Button
                onClick={() => {
                  setShareMode('link');
                  generateShareLink.mutate();
                }}
                variant="outline"
                className="flex flex-col items-center p-6 h-auto"
              >
                <LinkIcon className="w-6 h-6 mb-2" />
                <span className="text-sm">Get Share Link</span>
              </Button>
            </div>

            <Button
              onClick={() => suggestMeetingPoint.mutate()}
              variant="outline"
              className="w-full"
              disabled={suggestMeetingPoint.isPending}
            >
              <MapPin className="w-4 h-4 mr-2" />
              {suggestMeetingPoint.isPending ? 'Finding Best Meeting Point...' : 'Suggest Meeting Point'}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Share Link */}
            {shareLink && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">Share Link</p>
                <div className="flex gap-2">
                  <Input
                    value={shareLink}
                    readOnly
                    className="text-sm"
                  />
                  <Button
                    size="sm"
                    onClick={copyShareLink}
                    variant="outline"
                  >
                    {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            )}

            {/* Email Invites */}
            {shareMode === 'invite' && (
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  Invite by Email
                </label>
                <Input
                  placeholder="email@example.com, friend@example.com"
                  value={inviteEmails}
                  onChange={(e) => setInviteEmails(e.target.value)}
                  className="mb-2"
                />
                <Button
                  onClick={sendInvites}
                  disabled={!inviteEmails.trim()}
                  className="w-full bg-purple-600"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Send Invites
                </Button>
              </div>
            )}

            {/* Meeting Point Suggestion */}
            {meetingPoint && (
              <div className="space-y-3">
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-start gap-2 mb-2">
                    <MapPin className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-gray-900">{meetingPoint.meeting_point.name}</p>
                      <p className="text-sm text-gray-700">{meetingPoint.meeting_point.description}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 italic mt-2">
                    Why here? {meetingPoint.meeting_point.why_ideal}
                  </p>
                </div>

                {meetingPoint.nearby_landmarks && meetingPoint.nearby_landmarks.length > 0 && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-xs font-semibold text-gray-700 mb-1">🗺️ Nearby Landmarks</p>
                    <ul className="space-y-1">
                      {meetingPoint.nearby_landmarks.map((landmark, idx) => (
                        <li key={idx} className="text-xs text-gray-600">• {landmark}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  {meetingPoint.parking_info && (
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-xs font-semibold text-gray-700 mb-1">🚗 Parking</p>
                      <p className="text-xs text-gray-600">{meetingPoint.parking_info}</p>
                    </div>
                  )}
                  {meetingPoint.transit_access && (
                    <div className="bg-indigo-50 p-3 rounded-lg">
                      <p className="text-xs font-semibold text-gray-700 mb-1">🚇 Transit</p>
                      <p className="text-xs text-gray-600">{meetingPoint.transit_access}</p>
                    </div>
                  )}
                </div>

                {meetingPoint.timing_recommendations && meetingPoint.timing_recommendations.length > 0 && (
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <p className="text-xs font-semibold text-gray-700 mb-2">⏰ Timing Tips</p>
                    <ul className="space-y-1">
                      {meetingPoint.timing_recommendations.map((tip, idx) => (
                        <li key={idx} className="text-xs text-gray-600">• {tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {meetingPoint.what_to_bring && meetingPoint.what_to_bring.length > 0 && (
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <p className="text-xs font-semibold text-gray-700 mb-2">🎒 What to Bring</p>
                    <ul className="space-y-1">
                      {meetingPoint.what_to_bring.map((item, idx) => (
                        <li key={idx} className="text-xs text-gray-600">• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <Button
              variant="outline"
              onClick={() => {
                setShareMode(null);
                setMeetingPoint(null);
              }}
              className="w-full"
            >
              Back
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}