import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Wand2, MapPin, Clock, Loader2 } from 'lucide-react';

export default function AITourAssistant({ onTourGenerated }) {
  const [prompt, setPrompt] = useState('');
  const [generatedTour, setGeneratedTour] = useState(null);

  const generateTourMutation = useMutation({
    mutationFn: async (userPrompt) => {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a tour creation assistant for Atlanta, Georgia. Based on the user's request, generate a detailed tour itinerary.

User Request: ${userPrompt}

Generate a tour with:
1. A catchy title
2. Engaging description
3. 5-8 tour stops with specific Atlanta locations
4. Each stop should include: name, description, GPS coordinates (real Atlanta locations), and interesting facts

Return ONLY valid JSON in this exact format:
{
  "title": "Tour Title",
  "description": "Tour description",
  "theme": "historical|food_beverage|nightlife|sports|unusual_funny",
  "estimated_duration": {"walk": "2-3 hours"},
  "stops": [
    {
      "stop_name": "Stop Name",
      "latitude": 33.xxxx,
      "longitude": -84.xxxx,
      "story_beat": "Main story/description",
      "did_you_know": "Interesting fact",
      "stop_type": "poi"
    }
  ]
}`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            theme: { type: "string" },
            estimated_duration: {
              type: "object",
              properties: {
                walk: { type: "string" }
              }
            },
            stops: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  stop_name: { type: "string" },
                  latitude: { type: "number" },
                  longitude: { type: "number" },
                  story_beat: { type: "string" },
                  did_you_know: { type: "string" },
                  stop_type: { type: "string" }
                }
              }
            }
          }
        }
      });
      return response;
    },
    onSuccess: (data) => {
      setGeneratedTour(data);
    }
  });

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    generateTourMutation.mutate(prompt);
  };

  const handleUseGenerated = () => {
    if (generatedTour && onTourGenerated) {
      onTourGenerated(generatedTour);
      setGeneratedTour(null);
      setPrompt('');
    }
  };

  const examplePrompts = [
    "Create a food tour of Atlanta's best soul food restaurants",
    "Design a historical tour of the Civil Rights movement in Atlanta",
    "Plan a street art and murals tour in different neighborhoods",
    "Create a tour of Atlanta's best rooftop bars and views",
    "Design a tour showcasing Atlanta's hip-hop culture and landmarks"
  ];

  return (
    <Card className="border-2 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          AI Tour Creation Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Describe your ideal tour and let AI generate a complete itinerary with stops, descriptions, and locations.
        </p>

        {/* Example Prompts */}
        <div>
          <p className="text-xs font-medium text-gray-700 mb-2">Try these examples:</p>
          <div className="flex flex-wrap gap-2">
            {examplePrompts.map((example, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className="cursor-pointer hover:bg-purple-50"
                onClick={() => setPrompt(example)}
              >
                {example}
              </Badge>
            ))}
          </div>
        </div>

        {/* Input */}
        <Textarea
          placeholder="E.g., Create a tour exploring Atlanta's best coffee shops and bakeries in historic neighborhoods..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
        />

        <Button
          onClick={handleGenerate}
          disabled={!prompt.trim() || generateTourMutation.isPending}
          className="w-full bg-purple-600 hover:bg-purple-700"
        >
          {generateTourMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Tour...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4 mr-2" />
              Generate Tour with AI
            </>
          )}
        </Button>

        {/* Generated Tour Preview */}
        {generatedTour && (
          <div className="border rounded-lg p-4 bg-gradient-to-br from-purple-50 to-blue-50">
            <h3 className="font-bold text-lg mb-2">{generatedTour.title}</h3>
            <p className="text-sm text-gray-700 mb-3">{generatedTour.description}</p>
            
            <div className="flex gap-2 mb-3">
              <Badge className="bg-purple-100 text-purple-700">
                {generatedTour.theme?.replace('_', ' ')}
              </Badge>
              <Badge className="bg-blue-100 text-blue-700">
                <Clock className="w-3 h-3 mr-1" />
                {generatedTour.estimated_duration?.walk || '2-3 hours'}
              </Badge>
              <Badge className="bg-green-100 text-green-700">
                <MapPin className="w-3 h-3 mr-1" />
                {generatedTour.stops?.length || 0} stops
              </Badge>
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-xs font-medium text-gray-700">Tour Stops:</p>
              {generatedTour.stops?.slice(0, 3).map((stop, idx) => (
                <div key={idx} className="text-sm bg-white/60 p-2 rounded">
                  <p className="font-medium">{idx + 1}. {stop.stop_name}</p>
                  <p className="text-xs text-gray-600 line-clamp-1">{stop.story_beat}</p>
                </div>
              ))}
              {generatedTour.stops?.length > 3 && (
                <p className="text-xs text-gray-500">+ {generatedTour.stops.length - 3} more stops</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleUseGenerated}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Use This Tour
              </Button>
              <Button
                onClick={() => setGeneratedTour(null)}
                variant="outline"
                className="flex-1"
              >
                Generate New
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}