import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, MapPin, Clock, Star, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AITourRecommendations({ tours, user, tourStopCounts }) {
  const [recommendations, setRecommendations] = useState(null);
  const [preferences, setPreferences] = useState({
    interests: '',
    duration: '',
    groupType: '',
    accessibility: ''
  });

  const generateRecommendations = useMutation({
    mutationFn: async () => {
      const prompt = `You are an Atlanta tour expert. Recommend the best tours for this user:

**User Preferences:**
${preferences.interests ? `Interests: ${preferences.interests}` : ''}
${preferences.duration ? `Available Time: ${preferences.duration}` : ''}
${preferences.groupType ? `Group Type: ${preferences.groupType}` : ''}
${preferences.accessibility ? `Accessibility Needs: ${preferences.accessibility}` : ''}

**Available Tours (${tours.length}):**
${tours.slice(0, 20).map(t => `
- ${t.title} (${t.tour_type}, ${t.theme || 'general'})
  ${t.description}
  Duration: ${t.estimated_duration?.walk || 'N/A'}
  Stops: ${tourStopCounts[t.id] || 0}
  Rating: ${t.average_rating || 'N/A'}
`).join('\n')}

Provide:
1. Top 3 recommended tours (with tour titles matching exactly from the list)
2. Why each tour matches their preferences
3. What makes each tour special
4. Best time to take each tour
5. Pro tips for each tour
6. Alternative suggestions if their interests are diverse

Return JSON format with tour recommendations.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            top_recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tour_title: { type: 'string' },
                  match_score: { type: 'number' },
                  why_recommended: { type: 'string' },
                  unique_highlights: { type: 'array', items: { type: 'string' } },
                  best_time: { type: 'string' },
                  pro_tips: { type: 'array', items: { type: 'string' } }
                }
              }
            },
            alternative_suggestions: { type: 'array', items: { type: 'string' } },
            personalized_message: { type: 'string' }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setRecommendations(data);
    }
  });

  return (
    <Card className="neumorphic-card mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          My Tour Guide
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!recommendations ? (
          <div className="space-y-4">
            <p className="text-gray-600">
              Tell us about your preferences and we'll recommend the perfect tours for you.
            </p>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">What interests you?</label>
                <input
                  type="text"
                  placeholder="History, food, nightlife, architecture..."
                  value={preferences.interests}
                  onChange={(e) => setPreferences({ ...preferences, interests: e.target.value })}
                  className="w-full p-2 border rounded"
                />
              </div>
              
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">How much time do you have?</label>
                <select
                  value={preferences.duration}
                  onChange={(e) => setPreferences({ ...preferences, duration: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Select duration</option>
                  <option value="1-2 hours">1-2 hours</option>
                  <option value="2-3 hours">2-3 hours</option>
                  <option value="3-4 hours">3-4 hours</option>
                  <option value="Half day">Half day</option>
                  <option value="Full day">Full day</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">Who's coming?</label>
                <select
                  value={preferences.groupType}
                  onChange={(e) => setPreferences({ ...preferences, groupType: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Select group type</option>
                  <option value="Solo">Solo</option>
                  <option value="Couple">Couple</option>
                  <option value="Family with kids">Family with kids</option>
                  <option value="Friends group">Friends group</option>
                  <option value="Large group">Large group</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">Accessibility needs?</label>
                <input
                  type="text"
                  placeholder="Wheelchair accessible, limited mobility..."
                  value={preferences.accessibility}
                  onChange={(e) => setPreferences({ ...preferences, accessibility: e.target.value })}
                  className="w-full p-2 border rounded"
                />
              </div>
            </div>

            <Button
              onClick={() => generateRecommendations.mutate()}
              disabled={generateRecommendations.isPending || !preferences.interests}
              className="w-full bg-purple-600"
            >
              {generateRecommendations.isPending ? 'Generating Recommendations...' : "Let's Go!"}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Personalized Message */}
            {recommendations.personalized_message && (
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-lg">
                <p className="text-gray-800">{recommendations.personalized_message}</p>
              </div>
            )}

            {/* Top Recommendations */}
            <div className="space-y-4">
              {recommendations.top_recommendations.map((rec, idx) => {
                const tour = tours.find(t => t.title === rec.tour_title);
                if (!tour) return null;

                return (
                  <div key={idx} className="bg-white border-2 border-purple-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">
                          {idx + 1}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-gray-900">{tour.title}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className="bg-purple-500">
                              <TrendingUp className="w-3 h-3 mr-1" />
                              {rec.match_score}% Match
                            </Badge>
                            {tour.tour_type === 'free' && <Badge className="bg-green-500">Free</Badge>}
                          </div>
                        </div>
                      </div>
                      {tour.average_rating && (
                        <Badge className="bg-yellow-100 text-yellow-700">
                          <Star className="w-3 h-3 fill-yellow-500 mr-1" />
                          {tour.average_rating}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-gray-700 mb-3">{rec.why_recommended}</p>

                    {rec.unique_highlights && rec.unique_highlights.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-700 mb-1">✨ Highlights:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {rec.unique_highlights.map((highlight, i) => (
                            <li key={i}>• {highlight}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div className="bg-blue-50 p-2 rounded">
                        <p className="text-xs text-gray-600">Best Time</p>
                        <p className="text-xs font-semibold text-gray-900">{rec.best_time}</p>
                      </div>
                      <div className="bg-green-50 p-2 rounded">
                        <p className="text-xs text-gray-600">Duration</p>
                        <p className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {tour.estimated_duration?.walk || '2-3 hrs'}
                        </p>
                      </div>
                    </div>

                    {rec.pro_tips && rec.pro_tips.length > 0 && (
                      <div className="bg-amber-50 p-3 rounded mb-3">
                        <p className="text-xs font-semibold text-gray-700 mb-1">💡 Pro Tips:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {rec.pro_tips.map((tip, i) => (
                            <li key={i}>• {tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <Link to={createPageUrl(`TourExperience?tour_id=${tour.id}`)}>
                      <Button className="w-full bg-indigo-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        Explore This Tour
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Alternative Suggestions */}
            {recommendations.alternative_suggestions && recommendations.alternative_suggestions.length > 0 && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-semibold text-sm text-gray-900 mb-2">🔄 You Might Also Like:</p>
                <ul className="text-sm text-gray-700 space-y-1">
                  {recommendations.alternative_suggestions.map((suggestion, idx) => (
                    <li key={idx}>• {suggestion}</li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              onClick={() => {
                setRecommendations(null);
                setPreferences({ interests: '', duration: '', groupType: '', accessibility: '' });
              }}
              className="w-full border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold"
            >
              Get New Recommendations
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}