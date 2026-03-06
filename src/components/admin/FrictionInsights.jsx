import { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, TrendingDown, Lightbulb, Loader2, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

// Key funnels to automatically monitor
const WATCHED_FUNNELS = [
  {
    id: 'onboarding',
    label: 'Onboarding',
    steps: ['page_view', 'signup_started', 'signup_completed', 'first_tour_started'],
  },
  {
    id: 'tour_purchase',
    label: 'Tour Purchase',
    steps: ['tour_viewed', 'paywall_shown', 'checkout_started', 'purchase_completed'],
  },
  {
    id: 'map_engagement',
    label: 'Map Engagement',
    steps: ['map_opened', 'poi_tapped', 'poi_detail_viewed', 'route_started'],
  },
  {
    id: 'tour_completion',
    label: 'Tour Completion',
    steps: ['tour_started', 'stop_1_reached', 'halfway_reached', 'tour_complete'],
  },
];

function computeFunnel(steps, events) {
  return steps.map((step, idx) => {
    const users = new Set(events.filter(e => e.event_name === step).map(e => e.user_email));
    const prev = idx > 0
      ? new Set(events.filter(e => e.event_name === steps[idx - 1]).map(e => e.user_email))
      : null;
    const dropoffRate = prev && prev.size > 0 ? ((1 - users.size / prev.size) * 100).toFixed(0) : null;
    return { step, count: users.size, dropoffRate: dropoffRate ? Number(dropoffRate) : null };
  });
}

function DropoffAlert({ funnel, steps }) {
  const [open, setOpen] = useState(false);
  const worstStep = steps.slice(1).reduce((worst, s) => (s.dropoffRate > (worst?.dropoffRate || 0) ? s : worst), null);

  if (!worstStep || worstStep.dropoffRate < 30) return null;

  const severity = worstStep.dropoffRate >= 70 ? 'high' : worstStep.dropoffRate >= 50 ? 'medium' : 'low';
  const colors = { high: 'bg-red-50 border-red-200 text-red-700', medium: 'bg-orange-50 border-orange-200 text-orange-700', low: 'bg-yellow-50 border-yellow-200 text-yellow-700' };
  const badgeColors = { high: 'bg-red-100 text-red-700', medium: 'bg-orange-100 text-orange-700', low: 'bg-yellow-100 text-yellow-700' };

  return (
    <div className={`border rounded-xl p-4 ${colors[severity]}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold">{funnel.label} Funnel — Drop-off Detected</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${badgeColors[severity]}`}>
                {severity === 'high' ? 'Critical' : severity === 'medium' ? 'Warning' : 'Watch'}
              </span>
            </div>
            <p className="text-sm mt-1">
              <strong>{worstStep.dropoffRate}%</strong> of users drop off at <strong>{worstStep.step}</strong>
            </p>
          </div>
        </div>
        <button onClick={() => setOpen(o => !o)} className="text-sm underline flex items-center gap-1 flex-shrink-0">
          {open ? <><ChevronUp className="w-4 h-4" />Less</> : <><ChevronDown className="w-4 h-4" />Detail</>}
        </button>
      </div>
      {open && (
        <div className="mt-3 space-y-1">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <span className="w-32 truncate font-mono text-xs opacity-70">{s.step}</span>
              <div className="flex-1 bg-white/40 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-current opacity-60"
                  style={{ width: `${steps[0].count > 0 ? (s.count / steps[0].count) * 100 : 0}%` }}
                />
              </div>
              <span className="w-16 text-right font-semibold">{s.count} users</span>
              {s.dropoffRate !== null && (
                <span className="w-16 text-right text-xs opacity-70">↓{s.dropoffRate}%</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AIInsightPanel({ events, timeframe }) {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);

  const eventSummary = useMemo(() => {
    const counts = {};
    events.forEach(e => { counts[e.event_name] = (counts[e.event_name] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 20);
  }, [events]);

  const run = async () => {
    setLoading(true);
    setInsight(null);
    const prompt = `You are a product analytics expert analyzing a mobile city tour app called Time Bender Tours (Atlanta).

Here are the top events tracked in the last ${timeframe} days (event_name: count):
${eventSummary.map(([k, v]) => `- ${k}: ${v}`).join('\n')}

Total unique users: ${new Set(events.map(e => e.user_email)).size}
Total events: ${events.length}

Based on this data:
1. What are the 3 most significant user behaviour patterns?
2. What are the 2-3 biggest friction points or drop-off risks you can identify?
3. Give 3 specific, actionable product recommendations to improve retention and conversion.

Be concise and specific. Focus on what the data actually shows, not generic advice.`;

    const result = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: {
      type: 'object',
      properties: {
        patterns: { type: 'array', items: { type: 'string' } },
        friction_points: { type: 'array', items: { type: 'object', properties: { issue: { type: 'string' }, impact: { type: 'string' } }, required: ['issue', 'impact'] } },
        recommendations: { type: 'array', items: { type: 'object', properties: { action: { type: 'string' }, rationale: { type: 'string' }, priority: { type: 'string', enum: ['high', 'medium', 'low'] } }, required: ['action', 'rationale', 'priority'] } }
      }
    }});
    setInsight(result);
    setLoading(false);
  };

  const priorityColors = { high: 'bg-red-100 text-red-700', medium: 'bg-yellow-100 text-yellow-700', low: 'bg-green-100 text-green-700' };

  return (
    <Card className="neumorphic-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-yellow-500" />
          AI Pattern & Friction Analysis
        </CardTitle>
        <Button onClick={run} disabled={loading} className="neumorphic-button-blue text-sm" size="sm">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-1" />Analysing…</> : <><RefreshCw className="w-4 h-4 mr-1" />Run Analysis</>}
        </Button>
      </CardHeader>
      <CardContent>
        {events.length === 0 && !insight && (
          <p className="text-sm text-gray-500 text-center py-8">
            No events tracked yet. Instrument your app using the <strong>Tracking Guide</strong> tab to start collecting data.
          </p>
        )}
        {!insight && events.length > 0 && !loading && (
          <p className="text-sm text-gray-500 text-center py-8">
            Click "Run Analysis" to generate AI-powered insights from {events.length} tracked events.
          </p>
        )}
        {loading && (
          <div className="flex items-center justify-center py-12 gap-3 text-gray-500">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Analysing {events.length} events…</span>
          </div>
        )}
        {insight && (
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2 text-sm uppercase tracking-wide">Behaviour Patterns</h4>
              <ul className="space-y-2">
                {insight.patterns?.map((p, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-700">
                    <span className="text-indigo-500 font-bold flex-shrink-0">{i + 1}.</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2 text-sm uppercase tracking-wide">Friction Points</h4>
              <div className="space-y-2">
                {insight.friction_points?.map((f, i) => (
                  <div key={i} className="p-3 bg-orange-50 border border-orange-100 rounded-lg">
                    <p className="font-semibold text-sm text-orange-800">{f.issue}</p>
                    <p className="text-xs text-orange-600 mt-0.5">{f.impact}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2 text-sm uppercase tracking-wide">Recommended Actions</h4>
              <div className="space-y-2">
                {insight.recommendations?.map((r, i) => (
                  <div key={i} className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg flex gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="font-semibold text-sm text-indigo-900">{r.action}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${priorityColors[r.priority]}`}>{r.priority}</span>
                      </div>
                      <p className="text-xs text-indigo-700">{r.rationale}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function FrictionInsights({ events, timeframe }) {
  const funnelsWithData = WATCHED_FUNNELS.map(f => ({
    ...f,
    steps: computeFunnel(f.steps, events),
  }));

  const alertFunnels = funnelsWithData.filter(f => f.steps.some(s => s.dropoffRate >= 30));

  return (
    <div className="space-y-6">
      {/* Drop-off Alerts */}
      <Card className="neumorphic-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-red-500" />
            Funnel Drop-off Alerts
            {alertFunnels.length > 0 && (
              <Badge className="bg-red-500 text-white ml-2">{alertFunnels.length} issue{alertFunnels.length > 1 ? 's' : ''}</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">No event data yet — instrument your app to see funnel alerts.</p>
          ) : alertFunnels.length === 0 ? (
            <p className="text-sm text-green-600 text-center py-6">✓ No critical drop-offs detected across monitored funnels.</p>
          ) : (
            <div className="space-y-3">
              {funnelsWithData.map(f => (
                <DropoffAlert key={f.id} funnel={f} steps={f.steps} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Insight Panel */}
      <AIInsightPanel events={events} timeframe={timeframe} />
    </div>
  );
}