import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, MapPin, AlertCircle, TrendingUp, Users } from 'lucide-react';

export default function SmartMapInsights({ currentLocation, nearbyPOIs, userActivity, weather }) {
  const [insights, setInsights] = useState(null);

  const generateInsights = useMutation({
    mutationFn: async () => {
      const prompt = `You are a smart location-based assistant. Analyze the current location context and provide helpful insights:

**Current Location:** ${currentLocation ? `${currentLocation.lat}, ${currentLocation.lng}` : 'Unknown'}

**Nearby POIs (${nearbyPOIs?.length || 0}):**
${nearbyPOIs?.slice(0, 10).map(poi => `- ${poi.name} (${poi.category}): ${poi.description || 'N/A'}`).join('\n') || 'None'}

${weather ? `**Weather:** ${weather}` : ''}
${userActivity ? `**User Activity:** ${JSON.stringify(userActivity)}` : ''}

Provide:
1. What's interesting about this area right now
2. Hidden gems within 5 minutes walk
3. Best photo opportunities nearby
4. Crowd levels and timing recommendations
5. Safety and accessibility notes
6. Local events or special happenings
7. Quick food/drink recommendations
8. Contextual tips based on time of day

Return JSON format.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            area_highlights: { type: 'string' },
            hidden_gems: { type: 'array', items: { type: 'string' } },
            photo_opportunities: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  location: { type: 'string' },
                  tip: { type: 'string' }
                }
              }
            },
            crowd_analysis: { type: 'string' },
            timing_recommendation: { type: 'string' },
            safety_notes: { type: 'string' },
            accessibility_info: { type: 'string' },
            quick_eats: { type: 'array', items: { type: 'string' } },
            contextual_tips: { type: 'array', items: { type: 'string' } },
            nearby_events: { type: 'string' }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setInsights(data);
    }
  });

  useEffect(() => {
    if (currentLocation && nearbyPOIs && nearbyPOIs.length > 0 && !insights) {
      // Auto-generate insights when location changes
      generateInsights.mutate();
    }
  }, [currentLocation?.lat, currentLocation?.lng]);

  if (!currentLocation) {
    return (
      <Card className="neumorphic-card mb-4">
        <CardContent className="pt-6 text-center">
          <MapPin className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">Enable location to get smart map insights</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="neumorphic-card mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-indigo-500" />
          Smart Map Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!insights ? (
          <div className="text-center">
            {generateInsights.isPending ? (
              <div>
                <div className="animate-pulse text-indigo-600 mb-2">Analyzing your location...</div>
                <div className="text-xs text-gray-500">Finding hidden gems, photo spots, and local tips</div>
              </div>
            ) : (
              <Button onClick={() => generateInsights.mutate()} className="bg-indigo-600">
                Get Location Insights
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Area Highlights */}
            {insights.area_highlights && (
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg">
                <p className="text-sm font-semibold text-gray-900 mb-1">📍 You're in a great spot!</p>
                <p className="text-sm text-gray-700">{insights.area_highlights}</p>
              </div>
            )}

            {/* Hidden Gems */}
            {insights.hidden_gems && insights.hidden_gems.length > 0 && (
              <div className="bg-amber-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  Hidden Gems Nearby
                </p>
                <ul className="space-y-1">
                  {insights.hidden_gems.map((gem, idx) => (
                    <li key={idx} className="text-xs text-gray-600">• {gem}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Photo Opportunities */}
            {insights.photo_opportunities && insights.photo_opportunities.length > 0 && (
              <div className="bg-pink-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">📸 Photo Spots</p>
                <div className="space-y-2">
                  {insights.photo_opportunities.map((spot, idx) => (
                    <div key={idx} className="text-xs">
                      <p className="font-semibold text-gray-900">{spot.location}</p>
                      <p className="text-gray-600">{spot.tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Crowd & Timing */}
            <div className="grid grid-cols-2 gap-3">
              {insights.crowd_analysis && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="flex items-center gap-1 mb-1">
                    <Users className="w-3 h-3 text-blue-600" />
                    <p className="text-xs font-semibold text-gray-700">Crowds</p>
                  </div>
                  <p className="text-xs text-gray-600">{insights.crowd_analysis}</p>
                </div>
              )}
              {insights.timing_recommendation && (
                <div className="bg-green-50 p-3 rounded-lg">
                  <p className="text-xs font-semibold text-gray-700 mb-1">⏰ Best Time</p>
                  <p className="text-xs text-gray-600">{insights.timing_recommendation}</p>
                </div>
              )}
            </div>

            {/* Quick Eats */}
            {insights.quick_eats && insights.quick_eats.length > 0 && (
              <div className="bg-orange-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">🍽️ Quick Eats Nearby</p>
                <ul className="space-y-1">
                  {insights.quick_eats.map((eat, idx) => (
                    <li key={idx} className="text-xs text-gray-600">• {eat}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Safety & Accessibility */}
            <div className="grid grid-cols-2 gap-3">
              {insights.safety_notes && (
                <div className="bg-red-50 p-3 rounded-lg">
                  <div className="flex items-center gap-1 mb-1">
                    <AlertCircle className="w-3 h-3 text-red-600" />
                    <p className="text-xs font-semibold text-gray-700">Safety</p>
                  </div>
                  <p className="text-xs text-gray-600">{insights.safety_notes}</p>
                </div>
              )}
              {insights.accessibility_info && (
                <div className="bg-teal-50 p-3 rounded-lg">
                  <p className="text-xs font-semibold text-gray-700 mb-1">♿ Access</p>
                  <p className="text-xs text-gray-600">{insights.accessibility_info}</p>
                </div>
              )}
            </div>

            {/* Contextual Tips */}
            {insights.contextual_tips && insights.contextual_tips.length > 0 && (
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">💡 Tips for Right Now</p>
                <ul className="space-y-1">
                  {insights.contextual_tips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-gray-600">• {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Events */}
            {insights.nearby_events && (
              <div className="bg-yellow-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-1">🎉 What's Happening</p>
                <p className="text-xs text-gray-600">{insights.nearby_events}</p>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => generateInsights.mutate()}
              className="w-full"
            >
              Refresh Insights
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}