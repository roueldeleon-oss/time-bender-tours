import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Plus, Loader2 } from 'lucide-react';

export default function SmartStopSuggestions({ tourTheme, existingStops, onAddStop }) {
  const [suggestions, setSuggestions] = useState([]);

  const getSuggestionsMutation = useMutation({
    mutationFn: async () => {
      const existingNames = existingStops.map(s => s.stop_name).join(', ');
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Suggest 5 unique tour stops in Atlanta, Georgia for a ${tourTheme} themed tour.

Current stops: ${existingNames || 'None yet'}

Provide stops that complement but DON'T duplicate existing stops. Each suggestion should include:
- Specific Atlanta location name
- Real GPS coordinates
- Brief description
- Why it fits the theme

Return ONLY valid JSON array:
[
  {
    "stop_name": "Location Name",
    "latitude": 33.xxxx,
    "longitude": -84.xxxx,
    "description": "Why this stop is great",
    "reasoning": "How it fits the theme"
  }
]`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  stop_name: { type: "string" },
                  latitude: { type: "number" },
                  longitude: { type: "number" },
                  description: { type: "string" },
                  reasoning: { type: "string" }
                }
              }
            }
          }
        }
      });
      return response.suggestions || [];
    },
    onSuccess: (data) => {
      setSuggestions(data);
    }
  });

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-cyan-50">
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Smart Stop Suggestions</h3>
        </div>

        {suggestions.length === 0 ? (
          <Button
            onClick={() => getSuggestionsMutation.mutate()}
            disabled={getSuggestionsMutation.isPending}
            variant="outline"
            className="w-full"
          >
            {getSuggestionsMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Finding Stops...
              </>
            ) : (
              <>
                <Lightbulb className="w-4 h-4 mr-2" />
                Get AI Suggestions
              </>
            )}
          </Button>
        ) : (
          <div className="space-y-2">
            {suggestions.map((suggestion, idx) => (
              <div key={idx} className="bg-white p-3 rounded-lg border">
                <div className="flex items-start justify-between mb-1">
                  <h4 className="font-medium text-sm">{suggestion.stop_name}</h4>
                  <Button
                    size="sm"
                    onClick={() => onAddStop({
                      stop_name: suggestion.stop_name,
                      latitude: suggestion.latitude,
                      longitude: suggestion.longitude,
                      story_beat: suggestion.description,
                      stop_type: 'poi'
                    })}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add
                  </Button>
                </div>
                <p className="text-xs text-gray-600 mb-1">{suggestion.description}</p>
                <Badge variant="outline" className="text-xs">
                  {suggestion.reasoning}
                </Badge>
              </div>
            ))}
            <Button
              onClick={() => getSuggestionsMutation.mutate()}
              variant="outline"
              size="sm"
              className="w-full"
            >
              Refresh Suggestions
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}