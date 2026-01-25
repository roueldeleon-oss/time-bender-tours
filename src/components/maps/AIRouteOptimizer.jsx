import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Navigation, Clock, MapPin, TrendingUp } from 'lucide-react';

export default function AIRouteOptimizer({ stops, currentLocation, travelMode = 'walk', userPreferences }) {
  const [optimizedRoute, setOptimizedRoute] = useState(null);

  const optimizeRoute = useMutation({
    mutationFn: async () => {
      const prompt = `You are a route optimization expert for a tour guide app. Optimize the route for these tour stops:

**Current Location:** ${currentLocation ? `${currentLocation.lat}, ${currentLocation.lng}` : 'Not available'}
**Travel Mode:** ${travelMode}
**Number of Stops:** ${stops.length}

**Stops:**
${stops.map((stop, idx) => `
${idx + 1}. ${stop.name || stop.stop_name}
   Location: ${stop.latitude}, ${stop.longitude}
   ${stop.description || stop.story_beat || ''}
`).join('\n')}

${userPreferences ? `**User Preferences:** ${JSON.stringify(userPreferences)}` : ''}

Provide an optimized route considering:
1. Travel distance and time
2. Logical flow of the tour narrative
3. Opening hours and peak times (if applicable)
4. Weather considerations (outdoor vs indoor stops)
5. Energy levels (start easy, end with highlights)
6. Efficient clustering of nearby stops

Return:
1. Optimized stop order (array of stop indices)
2. Reasoning for the optimization
3. Estimated total duration
4. Key waypoints/decision points
5. Alternative route if conditions change
6. Pro tips for each segment

Return JSON format.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            optimized_order: { type: 'array', items: { type: 'number' } },
            optimization_reasoning: { type: 'string' },
            estimated_duration: { type: 'string' },
            total_distance: { type: 'string' },
            segments: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  from_stop: { type: 'string' },
                  to_stop: { type: 'string' },
                  duration: { type: 'string' },
                  distance: { type: 'string' },
                  notes: { type: 'string' }
                }
              }
            },
            key_waypoints: { type: 'array', items: { type: 'string' } },
            alternative_route: { type: 'string' },
            pro_tips: { type: 'array', items: { type: 'string' } },
            time_saving: { type: 'string' }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setOptimizedRoute(data);
    }
  });

  const getOptimizedStops = () => {
    if (!optimizedRoute || !optimizedRoute.optimized_order) return stops;
    return optimizedRoute.optimized_order.map(idx => stops[idx]);
  };

  return (
    <Card className="neumorphic-card mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          AI Route Optimizer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!optimizedRoute ? (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Let AI optimize your route for efficiency, narrative flow, and the best experience.
            </p>
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-700">Current Route:</span>
                <Badge variant="outline">{stops.length} stops</Badge>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-700">Travel Mode:</span>
                <Badge className="bg-indigo-500">{travelMode}</Badge>
              </div>
            </div>
            <Button
              onClick={() => optimizeRoute.mutate()}
              disabled={optimizeRoute.isPending || stops.length < 2}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white"
            >
              {optimizeRoute.isPending ? 'Optimizing Route...' : 'Optimize My Route'}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Summary */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold text-gray-900">Optimized Route</h4>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-600">Total Duration</p>
                  <p className="font-bold text-green-700">{optimizedRoute.estimated_duration}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Total Distance</p>
                  <p className="font-bold text-green-700">{optimizedRoute.total_distance}</p>
                </div>
              </div>
              {optimizedRoute.time_saving && (
                <Badge className="bg-green-600 mt-2">⚡ Saves {optimizedRoute.time_saving}</Badge>
              )}
            </div>

            {/* Reasoning */}
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs font-semibold text-gray-700 mb-1">Why this route?</p>
              <p className="text-sm text-gray-600">{optimizedRoute.optimization_reasoning}</p>
            </div>

            {/* Optimized Stop Order */}
            <div>
              <p className="text-sm font-semibold text-gray-900 mb-2">Optimized Stop Order:</p>
              <div className="space-y-2">
                {getOptimizedStops().map((stop, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white p-2 rounded border-l-4 border-indigo-500">
                    <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900">{stop.name || stop.stop_name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Route Segments */}
            {optimizedRoute.segments && optimizedRoute.segments.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-2">Route Segments:</p>
                <div className="space-y-2">
                  {optimizedRoute.segments.map((segment, idx) => (
                    <div key={idx} className="bg-blue-50 p-3 rounded-lg text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-gray-900">
                          {segment.from_stop} → {segment.to_stop}
                        </p>
                        <div className="flex gap-2">
                          <Badge variant="outline" className="text-xs">{segment.duration}</Badge>
                          <Badge variant="outline" className="text-xs">{segment.distance}</Badge>
                        </div>
                      </div>
                      {segment.notes && <p className="text-gray-600">{segment.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pro Tips */}
            {optimizedRoute.pro_tips && optimizedRoute.pro_tips.length > 0 && (
              <div className="bg-amber-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">💡 Pro Tips:</p>
                <ul className="space-y-1">
                  {optimizedRoute.pro_tips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-gray-600">• {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Alternative Route */}
            {optimizedRoute.alternative_route && (
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-1">🔄 Alternative Route:</p>
                <p className="text-xs text-gray-600">{optimizedRoute.alternative_route}</p>
              </div>
            )}

            <Button
              variant="outline"
              onClick={() => setOptimizedRoute(null)}
              className="w-full"
            >
              Reset to Original Route
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}