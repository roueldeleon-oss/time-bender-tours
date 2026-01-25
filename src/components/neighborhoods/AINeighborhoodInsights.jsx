import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, MapPin, Clock, Users, TrendingUp } from 'lucide-react';

export default function AINeighborhoodInsights({ neighborhood, pois, userPreferences }) {
  const [insights, setInsights] = useState(null);

  const generateInsights = useMutation({
    mutationFn: async () => {
      const prompt = `You are a local Atlanta expert and tour guide. Generate personalized insights for this neighborhood:

**Neighborhood:** ${neighborhood.name}
**Summary:** ${neighborhood.summary}
**Location:** ${neighborhood.location_hint}
**Interesting Fact:** ${neighborhood.interesting_fact}
**Transportation:** ${neighborhood.mode_guidance}

**Available POIs (${pois.length}):**
${pois.slice(0, 15).map(p => `- ${p.name} (${p.category}): ${p.description}`).join('\n')}

${userPreferences ? `**User Preferences:** ${JSON.stringify(userPreferences)}` : ''}

Provide:
1. Best time to visit (time of day, day of week, season)
2. Estimated duration for full exploration
3. Who would love this neighborhood (target audience)
4. Hidden gems (3 lesser-known spots from the POIs)
5. Must-try food/drinks
6. Photography hotspots (3 locations with photo tips)
7. Local tips and insider knowledge
8. Nearby parking/transit options
9. Accessibility notes
10. Recommended itinerary (morning/afternoon/evening)

Return JSON format.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            best_time_to_visit: {
              type: 'object',
              properties: {
                time_of_day: { type: 'string' },
                day_of_week: { type: 'string' },
                season: { type: 'string' },
                reasoning: { type: 'string' }
              }
            },
            estimated_duration: { type: 'string' },
            target_audience: { type: 'array', items: { type: 'string' } },
            hidden_gems: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  why_special: { type: 'string' }
                }
              }
            },
            must_try: { type: 'array', items: { type: 'string' } },
            photo_hotspots: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  location: { type: 'string' },
                  tip: { type: 'string' }
                }
              }
            },
            local_tips: { type: 'array', items: { type: 'string' } },
            parking_transit: { type: 'string' },
            accessibility: { type: 'string' },
            recommended_itinerary: {
              type: 'object',
              properties: {
                morning: { type: 'string' },
                afternoon: { type: 'string' },
                evening: { type: 'string' }
              }
            }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setInsights(data);
    }
  });

  return (
    <Card className="neumorphic-card mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          AI Neighborhood Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!insights ? (
          <div className="text-center">
            <p className="text-gray-600 mb-4">
              Get personalized recommendations, hidden gems, and local insider tips powered by AI.
            </p>
            <Button
              onClick={() => generateInsights.mutate()}
              disabled={generateInsights.isPending}
              className="bg-purple-600"
            >
              {generateInsights.isPending ? 'Generating Insights...' : 'Generate AI Insights'}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Best Time to Visit */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                Best Time to Visit
              </h4>
              <div className="grid grid-cols-3 gap-3 mb-2">
                <Badge className="bg-blue-500">{insights.best_time_to_visit.time_of_day}</Badge>
                <Badge className="bg-indigo-500">{insights.best_time_to_visit.day_of_week}</Badge>
                <Badge className="bg-purple-500">{insights.best_time_to_visit.season}</Badge>
              </div>
              <p className="text-sm text-gray-700">{insights.best_time_to_visit.reasoning}</p>
            </div>

            {/* Duration & Audience */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-green-600" />
                  Duration
                </h4>
                <p className="text-gray-700">{insights.estimated_duration}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4 text-orange-600" />
                  Perfect For
                </h4>
                <div className="flex flex-wrap gap-2">
                  {insights.target_audience.map((audience, idx) => (
                    <Badge key={idx} variant="outline" className="text-orange-700">{audience}</Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Hidden Gems */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                Hidden Gems
              </h4>
              <div className="space-y-2">
                {insights.hidden_gems.map((gem, idx) => (
                  <div key={idx} className="bg-purple-50 p-3 rounded-lg">
                    <p className="font-semibold text-sm text-gray-900">{gem.name}</p>
                    <p className="text-xs text-gray-600">{gem.why_special}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Must Try */}
            <div className="bg-amber-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">🍽️ Must-Try</h4>
              <ul className="space-y-1">
                {insights.must_try.map((item, idx) => (
                  <li key={idx} className="text-sm text-gray-700">• {item}</li>
                ))}
              </ul>
            </div>

            {/* Photo Hotspots */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">📸 Photo Hotspots</h4>
              <div className="space-y-2">
                {insights.photo_hotspots.map((spot, idx) => (
                  <div key={idx} className="bg-pink-50 p-3 rounded-lg">
                    <p className="font-semibold text-sm text-gray-900">{spot.location}</p>
                    <p className="text-xs text-gray-600">{spot.tip}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Local Tips */}
            <div className="bg-teal-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">💡 Local Tips</h4>
              <ul className="space-y-1">
                {insights.local_tips.map((tip, idx) => (
                  <li key={idx} className="text-sm text-gray-700">• {tip}</li>
                ))}
              </ul>
            </div>

            {/* Parking & Accessibility */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">🅿️ Parking & Transit</h4>
                <p className="text-sm text-gray-700">{insights.parking_transit}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">♿ Accessibility</h4>
                <p className="text-sm text-gray-700">{insights.accessibility}</p>
              </div>
            </div>

            {/* Itinerary */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-3">📅 Recommended Itinerary</h4>
              <div className="space-y-3">
                <div>
                  <p className="font-semibold text-sm text-indigo-700">Morning</p>
                  <p className="text-sm text-gray-700">{insights.recommended_itinerary.morning}</p>
                </div>
                <div>
                  <p className="font-semibold text-sm text-purple-700">Afternoon</p>
                  <p className="text-sm text-gray-700">{insights.recommended_itinerary.afternoon}</p>
                </div>
                <div>
                  <p className="font-semibold text-sm text-pink-700">Evening</p>
                  <p className="text-sm text-gray-700">{insights.recommended_itinerary.evening}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}