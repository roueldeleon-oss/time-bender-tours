import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award } from 'lucide-react';

export default function Leaderboard({ limit = 10, sessionId = null }) {
  const { data: leaderboardData, isLoading } = useQuery({
    queryKey: ['leaderboard', sessionId, limit],
    queryFn: async () => {
      if (sessionId) {
        // Group session leaderboard
        const events = await base44.entities.LeaderboardEvent.filter({ session_id: sessionId });
        
        // Aggregate points by user
        const userPoints = {};
        events.forEach(event => {
          if (!userPoints[event.user_id]) {
            userPoints[event.user_id] = { user_id: event.user_id, points: 0 };
          }
          userPoints[event.user_id].points += event.points;
        });
        
        return Object.values(userPoints)
          .sort((a, b) => b.points - a.points)
          .slice(0, limit);
      } else {
        // Global leaderboard
        const allProgress = await base44.entities.UserProgress.list('-total_points', limit);
        return allProgress.map(p => ({
          user_email: p.user_email,
          total_points: p.total_points,
          level: p.level,
          achievements: p.achievements_unlocked?.length || 0
        }));
      }
    }
  });

  if (isLoading) {
    return (
      <Card className="neumorphic-card">
        <CardContent className="pt-6">
          <p className="text-center text-gray-600">Loading leaderboard...</p>
        </CardContent>
      </Card>
    );
  }

  const getRankIcon = (rank) => {
    if (rank === 0) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (rank === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 2) return <Award className="w-6 h-6 text-orange-600" />;
    return <span className="w-6 h-6 flex items-center justify-center font-bold text-gray-600">{rank + 1}</span>;
  };

  const getRankColor = (rank) => {
    if (rank === 0) return 'bg-gradient-to-r from-yellow-100 to-yellow-200 border-2 border-yellow-400';
    if (rank === 1) return 'bg-gradient-to-r from-gray-100 to-gray-200 border-2 border-gray-400';
    if (rank === 2) return 'bg-gradient-to-r from-orange-100 to-orange-200 border-2 border-orange-400';
    return 'bg-white';
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-600" />
          {sessionId ? 'Session Leaderboard' : 'Global Leaderboard'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {leaderboardData?.map((entry, index) => (
            <div
              key={entry.user_id || entry.user_email || index}
              className={`neumorphic-feature-card p-4 rounded-xl ${getRankColor(index)} transition-all hover:shadow-lg`}
            >
              <div className="flex items-center gap-4">
                {/* Rank */}
                <div className="flex-shrink-0">
                  {getRankIcon(index)}
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-800 truncate">
                    {entry.user_email || entry.user_id || 'Anonymous'}
                  </div>
                  {entry.level && (
                    <div className="text-xs text-gray-600">
                      Level {entry.level}
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="text-right">
                  <div className="font-bold text-lg text-gray-800">
                    {entry.total_points || entry.points} pts
                  </div>
                  {entry.achievements > 0 && (
                    <Badge className="bg-purple-100 text-purple-700 text-xs">
                      {entry.achievements} 🏆
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          ))}

          {(!leaderboardData || leaderboardData.length === 0) && (
            <div className="text-center text-gray-600 py-8">
              No leaderboard data yet. Be the first!
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}