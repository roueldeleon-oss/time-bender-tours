import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GitFork, ArrowRight } from 'lucide-react';

export default function UserPathAnalysis({ events }) {
  const pathData = useMemo(() => {
    // Group events by user and sort by timestamp
    const userPaths = {};
    events.forEach(event => {
      if (!userPaths[event.user_email]) {
        userPaths[event.user_email] = [];
      }
      userPaths[event.user_email].push({
        event: event.event_name,
        time: new Date(event.created_date)
      });
    });

    // Sort events for each user
    Object.keys(userPaths).forEach(user => {
      userPaths[user].sort((a, b) => a.time - b.time);
    });

    // Find common paths (sequences of 3 events)
    const pathSequences = {};
    Object.values(userPaths).forEach(path => {
      for (let i = 0; i < path.length - 2; i++) {
        const sequence = `${path[i].event} → ${path[i+1].event} → ${path[i+2].event}`;
        pathSequences[sequence] = (pathSequences[sequence] || 0) + 1;
      }
    });

    return Object.entries(pathSequences)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
  }, [events]);

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitFork className="w-5 h-5" />
          User Journey Paths
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {pathData.map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Badge className="bg-indigo-500 text-white">{item.count}x</Badge>
              <div className="flex items-center gap-2 flex-wrap text-sm text-gray-700">
                {item.path.split(' → ').map((step, i, arr) => (
                  <span key={i} className="flex items-center gap-2">
                    <span className="font-medium">{step}</span>
                    {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-gray-400" />}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}