import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Zap, TrendingDown, AlertTriangle, Code, Copy, Activity } from 'lucide-react';

export default function AIPerformanceAnalyzer() {
  const [analysisType, setAnalysisType] = useState('analytics');
  const [userJourney, setUserJourney] = useState('');
  const [analysis, setAnalysis] = useState(null);

  // Fetch recent analytics data
  const { data: analyticsData = [] } = useQuery({
    queryKey: ['eventAnalytics'],
    queryFn: async () => {
      try {
        return await base44.entities.EventAnalytics.list('-created_date', 500);
      } catch {
        return [];
      }
    }
  });

  const analyzePerformance = useMutation({
    mutationFn: async () => {
      let prompt = '';

      if (analysisType === 'analytics') {
        const eventCounts = analyticsData.reduce((acc, event) => {
          acc[event.event_name] = (acc[event.event_name] || 0) + 1;
          return acc;
        }, {});

        const eventSummary = Object.entries(eventCounts)
          .map(([name, count]) => `${name}: ${count}`)
          .join('\n');

        prompt = `You are a performance engineering expert. Analyze this application usage data to identify performance bottlenecks and optimization opportunities:

**Analytics Summary (Last 500 events):**
${eventSummary}

**Total Events:** ${analyticsData.length}
**Unique Users:** ${new Set(analyticsData.map(e => e.user_id)).size}
**Event Types:** ${Object.keys(eventCounts).length}

**Sample Events:**
${analyticsData.slice(0, 10).map(e => `- ${e.event_name} (${e.tour_id || 'N/A'})`).join('\n')}

Provide a comprehensive performance analysis with:
1. Identified bottlenecks (top 5)
2. Root cause analysis for each bottleneck
3. Optimization strategies (prioritized)
4. Expected impact (High/Medium/Low)
5. Implementation complexity (Low/Medium/High)
6. Metrics to track improvement

Return JSON format.`;
      } else {
        prompt = `You are a performance engineering expert. Generate a comprehensive performance test script for this user journey:

**User Journey:**
${userJourney}

Create a performance test script that includes:
1. Test name and objectives
2. Load profile (concurrent users, ramp-up)
3. Performance thresholds (response times, throughput)
4. Key metrics to monitor
5. Test scenarios (happy path + edge cases)
6. Complete test code using k6 or Artillery
7. Assertions for performance SLAs

Return JSON format with executable test code.`;
      }

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            bottlenecks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  root_cause: { type: 'string' },
                  impact: { type: 'string' },
                  affected_users: { type: 'string' }
                }
              }
            },
            optimizations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  strategy: { type: 'string' },
                  description: { type: 'string' },
                  priority: { type: 'string' },
                  expected_impact: { type: 'string' },
                  complexity: { type: 'string' },
                  implementation_steps: { type: 'array', items: { type: 'string' } }
                }
              }
            },
            metrics_to_track: { type: 'array', items: { type: 'string' } },
            test_script: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                objectives: { type: 'array', items: { type: 'string' } },
                load_profile: { type: 'string' },
                thresholds: { type: 'object' },
                code: { type: 'string' },
                scenarios: { type: 'array', items: { type: 'string' } }
              }
            },
            summary: { type: 'string' }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setAnalysis(data);
    }
  });

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert('Code copied to clipboard!');
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          AI Performance Analyzer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={analysisType} onValueChange={setAnalysisType}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="analytics">
              <Activity className="w-4 h-4 mr-2" />
              Analyze App Data
            </TabsTrigger>
            <TabsTrigger value="test-gen">
              <Code className="w-4 h-4 mr-2" />
              Generate Perf Tests
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Available Data:</strong> {analyticsData.length} events from {new Set(analyticsData.map(e => e.user_id)).size} users
              </p>
            </div>

            <Button
              onClick={() => analyzePerformance.mutate()}
              disabled={analyzePerformance.isPending}
              className="w-full bg-yellow-600"
            >
              {analyzePerformance.isPending ? 'Analyzing...' : 'Analyze Performance'}
            </Button>
          </TabsContent>

          <TabsContent value="test-gen" className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">User Journey</label>
              <Textarea
                placeholder="Example: User opens app → Views tour list → Selects tour → Starts navigation → Completes 3 stops → Views leaderboard"
                value={userJourney}
                onChange={(e) => setUserJourney(e.target.value)}
                className="min-h-32"
              />
            </div>

            <Button
              onClick={() => analyzePerformance.mutate()}
              disabled={!userJourney || analyzePerformance.isPending}
              className="w-full bg-yellow-600"
            >
              {analyzePerformance.isPending ? 'Generating...' : 'Generate Performance Test'}
            </Button>
          </TabsContent>
        </Tabs>

        {analysis && (
          <div className="space-y-6 mt-6">
            {/* Bottlenecks */}
            {analysis.bottlenecks && analysis.bottlenecks.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  Performance Bottlenecks
                </h3>
                {analysis.bottlenecks.map((bottleneck, idx) => (
                  <div key={idx} className="bg-orange-50 p-4 rounded-lg border-l-4 border-orange-500">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">{bottleneck.name}</h4>
                      <Badge className="bg-orange-600">{bottleneck.impact} Impact</Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{bottleneck.description}</p>
                    <div className="text-xs text-gray-600 space-y-1">
                      <p><strong>Root Cause:</strong> {bottleneck.root_cause}</p>
                      {bottleneck.affected_users && (
                        <p><strong>Affected:</strong> {bottleneck.affected_users}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Optimization Strategies */}
            {analysis.optimizations && analysis.optimizations.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-green-600" />
                  Optimization Strategies
                </h3>
                {analysis.optimizations.map((opt, idx) => (
                  <div key={idx} className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">{opt.strategy}</h4>
                      <div className="flex gap-2">
                        <Badge className="bg-purple-600">{opt.priority}</Badge>
                        <Badge variant="outline">{opt.complexity}</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{opt.description}</p>
                    <p className="text-xs text-green-700 mb-2">
                      <strong>Expected Impact:</strong> {opt.expected_impact}
                    </p>
                    {opt.implementation_steps && opt.implementation_steps.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-semibold text-gray-700 mb-1">Implementation:</p>
                        <ol className="text-xs text-gray-600 list-decimal list-inside space-y-1">
                          {opt.implementation_steps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Metrics to Track */}
            {analysis.metrics_to_track && analysis.metrics_to_track.length > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-sm mb-2">📊 Key Metrics to Track</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.metrics_to_track.map((metric, idx) => (
                    <Badge key={idx} variant="outline" className="text-blue-700">{metric}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Performance Test Script */}
            {analysis.test_script && (
              <div className="space-y-3">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Code className="w-5 h-5 text-indigo-600" />
                  Performance Test Script
                </h3>
                
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">{analysis.test_script.name}</h4>
                  
                  {analysis.test_script.objectives && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-gray-700 mb-1">Objectives:</p>
                      <ul className="text-xs text-gray-600 list-disc list-inside">
                        {analysis.test_script.objectives.map((obj, i) => (
                          <li key={i}>{obj}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.test_script.load_profile && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-gray-700">Load Profile:</p>
                      <p className="text-xs text-gray-600">{analysis.test_script.load_profile}</p>
                    </div>
                  )}

                  {analysis.test_script.thresholds && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-gray-700 mb-1">Performance Thresholds:</p>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(analysis.test_script.thresholds).map(([key, value]) => (
                          <Badge key={key} variant="outline" className="text-xs">
                            {key}: {String(value)}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {analysis.test_script.code && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-sm text-gray-700">Test Code:</h4>
                      <Button size="sm" variant="outline" onClick={() => copyCode(analysis.test_script.code)}>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy
                      </Button>
                    </div>
                    <pre className="bg-gray-900 text-green-400 p-4 rounded text-xs overflow-x-auto max-h-96">
                      <code>{analysis.test_script.code}</code>
                    </pre>
                  </div>
                )}
              </div>
            )}

            {/* Summary */}
            {analysis.summary && (
              <div className="bg-gray-50 p-4 rounded-lg border-t-4 border-indigo-500">
                <h4 className="font-semibold text-sm mb-2">Summary</h4>
                <p className="text-sm text-gray-700">{analysis.summary}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}