import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, AlertCircle, CheckCircle, Zap } from 'lucide-react';

export default function AITourOptimizer({ tour, stops }) {
  const [analysis, setAnalysis] = useState(null);

  const analyzeTour = useMutation({
    mutationFn: async () => {
      const prompt = `You are a tour optimization expert. Analyze this tour and provide actionable recommendations:

**Tour Title:** ${tour.title}
**Description:** ${tour.description}
**Theme:** ${tour.theme || 'Not specified'}
**Number of Stops:** ${stops.length}

**Stops:**
${stops.map((stop, idx) => `
${idx + 1}. ${stop.stop_name}
   - Story: ${stop.story_beat || 'None'}
   - Did You Know: ${stop.did_you_know || 'None'}
   - Photo Tips: ${stop.photo_prompts?.join(', ') || 'None'}
   - Order: ${stop.order}
`).join('\n')}

Provide analysis on:
1. **Engagement Score** (1-10): How compelling is the tour content?
2. **Flow & Pacing**: Are stops well-ordered? Any improvements?
3. **Story Coherence**: Do stops build a narrative?
4. **Missing Elements**: What's missing to make it better?
5. **Strengths**: What's working well?
6. **Specific Recommendations**: Actionable improvements (3-5 items)
7. **Suggested Reordering**: If stops should be reordered
8. **Content Gaps**: Stops that need more detail

Return structured JSON.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            engagement_score: { type: 'number' },
            flow_analysis: { type: 'string' },
            story_coherence: { type: 'string' },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } },
            recommendations: { type: 'array', items: { type: 'string' } },
            suggested_reorder: { type: 'array', items: { type: 'string' } },
            content_gaps: { type: 'array', items: { type: 'string' } },
            priority_actions: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setAnalysis(data);
    }
  });

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-500" />
          AI Tour Optimizer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!analysis ? (
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-3">
              Get AI-powered insights to improve your tour's engagement and flow
            </p>
            <Button
              onClick={() => analyzeTour.mutate()}
              disabled={analyzeTour.isPending || stops.length === 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {analyzeTour.isPending ? 'Analyzing Tour...' : 'Analyze & Optimize'}
            </Button>
            {stops.length === 0 && (
              <p className="text-xs text-red-600 mt-2">Add some stops first to analyze</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Engagement Score */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Engagement Score</h4>
                <Badge className={`${
                  analysis.engagement_score >= 8 ? 'bg-green-500' :
                  analysis.engagement_score >= 6 ? 'bg-yellow-500' :
                  'bg-red-500'
                } text-white text-lg`}>
                  {analysis.engagement_score}/10
                </Badge>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    analysis.engagement_score >= 8 ? 'bg-green-500' :
                    analysis.engagement_score >= 6 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${analysis.engagement_score * 10}%` }}
                />
              </div>
            </div>

            {/* Priority Actions */}
            {analysis.priority_actions && analysis.priority_actions.length > 0 && (
              <div className="bg-red-50 p-3 rounded-lg border border-red-200">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-red-600" />
                  <p className="text-sm font-semibold text-gray-900">Priority Actions</p>
                </div>
                <ul className="space-y-1">
                  {analysis.priority_actions.map((action, idx) => (
                    <li key={idx} className="text-xs text-gray-700">🔥 {action}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Strengths */}
            {analysis.strengths && analysis.strengths.length > 0 && (
              <div className="bg-green-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <p className="text-sm font-semibold text-gray-900">What's Working Well</p>
                </div>
                <ul className="space-y-1">
                  {analysis.strengths.map((strength, idx) => (
                    <li key={idx} className="text-xs text-gray-700">✓ {strength}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Weaknesses */}
            {analysis.weaknesses && analysis.weaknesses.length > 0 && (
              <div className="bg-orange-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-orange-600" />
                  <p className="text-sm font-semibold text-gray-900">Areas for Improvement</p>
                </div>
                <ul className="space-y-1">
                  {analysis.weaknesses.map((weakness, idx) => (
                    <li key={idx} className="text-xs text-gray-700">• {weakness}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommendations */}
            {analysis.recommendations && analysis.recommendations.length > 0 && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm font-semibold text-gray-900 mb-2">💡 Recommendations</p>
                <ul className="space-y-1">
                  {analysis.recommendations.map((rec, idx) => (
                    <li key={idx} className="text-xs text-gray-700">→ {rec}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Flow Analysis */}
            {analysis.flow_analysis && (
              <div className="bg-purple-50 p-3 rounded-lg">
                <p className="text-sm font-semibold text-gray-900 mb-1">Flow & Pacing</p>
                <p className="text-xs text-gray-700">{analysis.flow_analysis}</p>
              </div>
            )}

            {/* Suggested Reordering */}
            {analysis.suggested_reorder && analysis.suggested_reorder.length > 0 && (
              <div className="bg-yellow-50 p-3 rounded-lg">
                <p className="text-sm font-semibold text-gray-900 mb-2">📍 Suggested Stop Order</p>
                <ol className="space-y-1 text-xs text-gray-700">
                  {analysis.suggested_reorder.map((stop, idx) => (
                    <li key={idx}>{idx + 1}. {stop}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* Content Gaps */}
            {analysis.content_gaps && analysis.content_gaps.length > 0 && (
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm font-semibold text-gray-900 mb-2">Missing Content</p>
                <ul className="space-y-1">
                  {analysis.content_gaps.map((gap, idx) => (
                    <li key={idx} className="text-xs text-gray-600">- {gap}</li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setAnalysis(null)}
              className="w-full"
            >
              Run Analysis Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}