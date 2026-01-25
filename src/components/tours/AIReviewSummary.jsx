import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, TrendingUp, AlertCircle, ThumbsUp } from 'lucide-react';

export default function AIReviewSummary({ tourId }) {
  const [summary, setSummary] = useState(null);

  const { data: reviews = [] } = useQuery({
    queryKey: ['tourReviews', tourId],
    queryFn: async () => {
      return await base44.entities.TourRating.filter({ 
        tour_id: tourId,
        completed: true
      });
    },
    enabled: !!tourId,
    initialData: []
  });

  const generateSummary = useMutation({
    mutationFn: async () => {
      if (reviews.length === 0) return null;

      const prompt = `You are a tour review analyst. Analyze these tour reviews and provide insights:

**Number of Reviews:** ${reviews.length}
**Average Rating:** ${(reviews.reduce((sum, r) => sum + r.overall_rating, 0) / reviews.length).toFixed(1)} / 5

**Reviews:**
${reviews.map((r, idx) => `
${idx + 1}. Rating: ${r.overall_rating}/5
   Tags: ${r.tags?.join(', ') || 'None'}
   Review: ${r.review_text || 'No text'}
`).join('\n')}

Provide:
1. Overall sentiment and key themes
2. What people love most (3-4 points)
3. Common concerns or areas for improvement (if any)
4. Best for (what type of travelers)
5. Pro tips from reviewers
6. Notable quotes (if any meaningful reviews)

Return JSON format.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            overall_sentiment: { type: 'string' },
            sentiment_score: { type: 'number' },
            what_people_love: { type: 'array', items: { type: 'string' } },
            areas_for_improvement: { type: 'array', items: { type: 'string' } },
            best_for: { type: 'array', items: { type: 'string' } },
            pro_tips: { type: 'array', items: { type: 'string' } },
            notable_quotes: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setSummary(data);
    }
  });

  if (reviews.length < 3) {
    return null;
  }

  return (
    <Card className="neumorphic-card mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          AI Review Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!summary ? (
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-3">
              Get AI-powered insights from {reviews.length} reviews
            </p>
            <Button
              onClick={() => generateSummary.mutate()}
              disabled={generateSummary.isPending}
              className="bg-purple-600"
            >
              {generateSummary.isPending ? 'Analyzing Reviews...' : 'Generate Summary'}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Overall Sentiment */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold text-gray-900">Overall Sentiment</h4>
                {summary.sentiment_score && (
                  <Badge className="bg-green-500">
                    {(summary.sentiment_score * 100).toFixed(0)}% Positive
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-700">{summary.overall_sentiment}</p>
            </div>

            {/* What People Love */}
            {summary.what_people_love && summary.what_people_love.length > 0 && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <ThumbsUp className="w-4 h-4 text-blue-600" />
                  <p className="text-xs font-semibold text-gray-700">What People Love</p>
                </div>
                <ul className="space-y-1">
                  {summary.what_people_love.map((point, idx) => (
                    <li key={idx} className="text-sm text-gray-700">✓ {point}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Areas for Improvement */}
            {summary.areas_for_improvement && summary.areas_for_improvement.length > 0 && (
              <div className="bg-orange-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-orange-600" />
                  <p className="text-xs font-semibold text-gray-700">Things to Note</p>
                </div>
                <ul className="space-y-1">
                  {summary.areas_for_improvement.map((point, idx) => (
                    <li key={idx} className="text-sm text-gray-700">• {point}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Best For */}
            {summary.best_for && summary.best_for.length > 0 && (
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">👥 Best For</p>
                <div className="flex flex-wrap gap-2">
                  {summary.best_for.map((type, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Pro Tips */}
            {summary.pro_tips && summary.pro_tips.length > 0 && (
              <div className="bg-yellow-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">💡 Pro Tips from Reviewers</p>
                <ul className="space-y-1">
                  {summary.pro_tips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-gray-600">• {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Notable Quotes */}
            {summary.notable_quotes && summary.notable_quotes.length > 0 && (
              <div className="space-y-2">
                {summary.notable_quotes.map((quote, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-lg border-l-4 border-indigo-500">
                    <p className="text-sm text-gray-700 italic">"{quote}"</p>
                  </div>
                ))}
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSummary(null)}
              className="w-full"
            >
              Regenerate Summary
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}