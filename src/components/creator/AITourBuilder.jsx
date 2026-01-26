import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, MapPin, Clock, Lightbulb } from 'lucide-react';

export default function AITourBuilder({ onTourGenerated }) {
  const [theme, setTheme] = useState('');
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [generatedTour, setGeneratedTour] = useState(null);

  const generateTour = useMutation({
    mutationFn: async () => {
      const prompt = `You are an expert tour designer. Create a detailed walking tour based on these requirements:

**Theme:** ${theme}
**Location/Area:** ${location}
**Desired Duration:** ${duration}
**Additional Details:** ${additionalDetails || 'None'}

Generate a complete tour with:
1. Tour title and compelling description
2. 6-10 stops with specific locations (include coordinates if possible)
3. For each stop:
   - Stop name and exact location
   - Historical context or story beat (2-3 sentences)
   - "Did you know?" interesting fact
   - Photo composition tips
   - Estimated time to spend there
4. Suggested walking route order
5. Total estimated distance
6. Best transportation modes
7. Accessibility considerations

Return structured JSON format.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            theme: { type: 'string' },
            estimated_duration: {
              type: 'object',
              properties: {
                walk: { type: 'string' },
                bike: { type: 'string' }
              }
            },
            total_distance_km: { type: 'number' },
            accessibility_notes: { type: 'string' },
            stops: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  stop_name: { type: 'string' },
                  latitude: { type: 'number' },
                  longitude: { type: 'number' },
                  story_beat: { type: 'string' },
                  did_you_know: { type: 'string' },
                  photo_prompts: { type: 'array', items: { type: 'string' } },
                  estimated_time: { type: 'string' },
                  order: { type: 'number' }
                }
              }
            }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setGeneratedTour(data);
    }
  });

  const handleUseTour = () => {
    if (generatedTour && onTourGenerated) {
      onTourGenerated(generatedTour);
    }
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          AI Tour Builder
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!generatedTour ? (
          <>
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                <Lightbulb className="w-4 h-4 inline mr-1" />
                Tour Theme
              </label>
              <Input
                placeholder="e.g., Civil Rights History, Street Art, Hidden Gems, Food & Culture"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                <MapPin className="w-4 h-4 inline mr-1" />
                Location/Area
              </label>
              <Input
                placeholder="e.g., Downtown Atlanta, Midtown, Virginia Highland"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                <Clock className="w-4 h-4 inline mr-1" />
                Desired Duration
              </label>
              <Input
                placeholder="e.g., 2 hours, Half day, Full day"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">
                Additional Details (Optional)
              </label>
              <Textarea
                placeholder="Any specific interests, accessibility needs, audience type, etc."
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                rows={3}
              />
            </div>

            <Button
              onClick={() => generateTour.mutate()}
              disabled={!theme || !location || !duration || generateTour.isPending}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {generateTour.isPending ? 'Generating Tour...' : 'Generate Tour with AI'}
            </Button>

            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-xs text-gray-700">
                💡 <span className="font-semibold">Tip:</span> Be specific! Better prompts = better tours.
                The AI will research real locations and create engaging stories.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{generatedTour.title}</h3>
              <p className="text-sm text-gray-700 mb-3">{generatedTour.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge className="bg-purple-500">
                  {generatedTour.stops?.length || 0} stops
                </Badge>
                <Badge className="bg-blue-500">
                  {generatedTour.total_distance_km}km
                </Badge>
                <Badge className="bg-green-500">
                  {generatedTour.estimated_duration?.walk || 'N/A'}
                </Badge>
              </div>

              {generatedTour.accessibility_notes && (
                <div className="bg-white p-2 rounded mb-3">
                  <p className="text-xs text-gray-600">
                    ♿ {generatedTour.accessibility_notes}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              <p className="text-sm font-semibold text-gray-700">Generated Stops:</p>
              {generatedTour.stops?.map((stop, idx) => (
                <div key={idx} className="bg-white border rounded p-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-indigo-600">{idx + 1}.</span>
                    <div>
                      <p className="font-semibold text-gray-900">{stop.stop_name}</p>
                      <p className="text-xs text-gray-600">{stop.story_beat}</p>
                      {stop.estimated_time && (
                        <p className="text-xs text-gray-500 mt-1">⏱️ {stop.estimated_time}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => setGeneratedTour(null)}
                variant="outline"
                className="flex-1"
              >
                Start Over
              </Button>
              <Button
                onClick={handleUseTour}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Use This Tour
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}