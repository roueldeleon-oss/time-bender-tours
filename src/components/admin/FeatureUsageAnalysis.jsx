import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Sparkles } from 'lucide-react';

export default function FeatureUsageAnalysis({ events }) {
  const featureUsage = useMemo(() => {
    const usage = {};
    events.forEach(event => {
      if (!usage[event.event_name]) {
        usage[event.event_name] = { 
          count: 0, 
          users: new Set(),
          lastUsed: new Date(event.created_date)
        };
      }
      usage[event.event_name].count++;
      usage[event.event_name].users.add(event.user_email);
      const eventDate = new Date(event.created_date);
      if (eventDate > usage[event.event_name].lastUsed) {
        usage[event.event_name].lastUsed = eventDate;
      }
    });

    return Object.entries(usage)
      .map(([feature, data]) => ({
        feature,
        count: data.count,
        uniqueUsers: data.users.size,
        avgPerUser: (data.count / data.users.size).toFixed(1),
        lastUsed: data.lastUsed
      }))
      .sort((a, b) => b.count - a.count);
  }, [events]);

  const chartData = featureUsage.slice(0, 10).map(f => ({
    name: f.feature.replace(/_/g, ' '),
    value: f.count
  }));

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Feature Usage & Adoption
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value">
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-6 space-y-2 max-h-64 overflow-y-auto">
          {featureUsage.slice(0, 20).map((feature, idx) => (
            <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <div>
                <p className="font-semibold text-sm text-gray-900">{feature.feature}</p>
                <p className="text-xs text-gray-600">{feature.uniqueUsers} users • {feature.avgPerUser} avg/user</p>
              </div>
              <Badge variant="outline">{feature.count}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}