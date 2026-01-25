import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowDown, TrendingDown } from 'lucide-react';

export default function EventFunnelAnalysis({ events }) {
  const [funnelSteps, setFunnelSteps] = useState(['page_view', 'tour_start', 'tour_complete']);

  const calculateFunnel = () => {
    const usersByStep = funnelSteps.map(step => {
      const users = new Set(events.filter(e => e.event_name === step).map(e => e.user_email));
      return { step, count: users.size, users };
    });

    return usersByStep.map((current, idx) => {
      if (idx === 0) return { ...current, conversionRate: 100 };
      const previous = usersByStep[idx - 1];
      const conversionRate = previous.count > 0 ? ((current.count / previous.count) * 100).toFixed(1) : 0;
      const dropoff = previous.count - current.count;
      return { ...current, conversionRate, dropoff };
    });
  };

  const funnelData = calculateFunnel();

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle>Conversion Funnel Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {funnelData.map((step, idx) => (
            <div key={idx}>
              <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{step.step}</p>
                  <p className="text-sm text-gray-600">{step.count} users ({step.conversionRate}%)</p>
                </div>
                {step.dropoff !== undefined && (
                  <div className="flex items-center gap-2 text-red-600">
                    <TrendingDown className="w-4 h-4" />
                    <span className="text-sm font-semibold">{step.dropoff} dropped</span>
                  </div>
                )}
              </div>
              {idx < funnelData.length - 1 && (
                <div className="flex justify-center py-2">
                  <ArrowDown className="w-6 h-6 text-gray-400" />
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}