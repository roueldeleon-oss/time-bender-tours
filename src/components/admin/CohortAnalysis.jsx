import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';

export default function CohortAnalysis({ events }) {
  const cohorts = useMemo(() => {
    // Group users by first event date (signup cohort)
    const userFirstEvent = {};
    events.forEach(event => {
      if (!userFirstEvent[event.user_email]) {
        userFirstEvent[event.user_email] = new Date(event.created_date).toISOString().split('T')[0];
      }
    });

    // Calculate retention by cohort
    const cohortMap = {};
    Object.entries(userFirstEvent).forEach(([email, firstDate]) => {
      if (!cohortMap[firstDate]) {
        cohortMap[firstDate] = { users: new Set(), activeUsers: new Set() };
      }
      cohortMap[firstDate].users.add(email);

      // Check if user was active in last 7 days
      const recentEvents = events.filter(e => 
        e.user_email === email && 
        new Date(e.created_date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      );
      if (recentEvents.length > 0) {
        cohortMap[firstDate].activeUsers.add(email);
      }
    });

    return Object.entries(cohortMap)
      .map(([date, data]) => ({
        cohort: date,
        totalUsers: data.users.size,
        activeUsers: data.activeUsers.size,
        retention: ((data.activeUsers.size / data.users.size) * 100).toFixed(1)
      }))
      .sort((a, b) => b.cohort.localeCompare(a.cohort))
      .slice(0, 10);
  }, [events]);

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Cohort Retention Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {cohorts.map(cohort => (
            <div key={cohort.cohort} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-semibold text-gray-900">{cohort.cohort}</p>
                <p className="text-sm text-gray-600">{cohort.totalUsers} users signed up</p>
              </div>
              <div className="text-right">
                <Badge className={cohort.retention > 50 ? 'bg-green-500' : cohort.retention > 25 ? 'bg-yellow-500' : 'bg-red-500'}>
                  {cohort.retention}% 7-day retention
                </Badge>
                <p className="text-xs text-gray-600 mt-1">{cohort.activeUsers} active</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}