import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Database, TrendingUp } from 'lucide-react';

export default function DataDictionary({ events }) {
  const eventMetadata = useMemo(() => {
    const metadata = {};
    
    events.forEach(event => {
      if (!metadata[event.event_name]) {
        metadata[event.event_name] = {
          count: 0,
          uniqueUsers: new Set(),
          firstSeen: new Date(event.created_date),
          lastSeen: new Date(event.created_date),
          properties: new Set()
        };
      }
      
      metadata[event.event_name].count++;
      metadata[event.event_name].uniqueUsers.add(event.user_email);
      
      const eventDate = new Date(event.created_date);
      if (eventDate < metadata[event.event_name].firstSeen) {
        metadata[event.event_name].firstSeen = eventDate;
      }
      if (eventDate > metadata[event.event_name].lastSeen) {
        metadata[event.event_name].lastSeen = eventDate;
      }
      
      if (event.properties) {
        Object.keys(event.properties).forEach(key => {
          metadata[event.event_name].properties.add(key);
        });
      }
    });

    return Object.entries(metadata).map(([event, data]) => ({
      event,
      count: data.count,
      uniqueUsers: data.uniqueUsers.size,
      firstSeen: data.firstSeen,
      lastSeen: data.lastSeen,
      properties: Array.from(data.properties)
    })).sort((a, b) => b.count - a.count);
  }, [events]);

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          Event Data Dictionary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {eventMetadata.map((item, idx) => (
            <div key={idx} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{item.event}</h3>
                  <p className="text-xs text-gray-600">
                    First seen: {item.firstSeen.toLocaleDateString()} • Last: {item.lastSeen.toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <Badge className="bg-indigo-500">{item.count} events</Badge>
                  <p className="text-xs text-gray-600 mt-1">{item.uniqueUsers} users</p>
                </div>
              </div>
              {item.properties.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-gray-600 mb-1">Properties:</p>
                  <div className="flex flex-wrap gap-1">
                    {item.properties.map((prop, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{prop}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}