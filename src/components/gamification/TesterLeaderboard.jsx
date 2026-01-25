import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award } from 'lucide-react';
import BadgeDisplay from './BadgeDisplay';

export default function TesterLeaderboard() {
  const { data: users = [] } = useQuery({
    queryKey: ['testerLeaderboard'],
    queryFn: async () => {
      const allUsers = await base44.entities.User.list();
      return allUsers
        .filter(u => u.role === 'tester' || u.role === 'admin')
        .sort((a, b) => (b.qa_points || 0) - (a.qa_points || 0));
    },
    initialData: []
  });

  const topThree = users.slice(0, 3);
  const rest = users.slice(3, 10);

  const getRankIcon = (rank) => {
    if (rank === 0) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (rank === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 2) return <Award className="w-6 h-6 text-orange-600" />;
    return null;
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Tester Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Top 3 */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {topThree.map((user, idx) => (
            <div key={user.id} className={`text-center p-4 rounded-lg ${idx === 0 ? 'bg-yellow-50' : idx === 1 ? 'bg-gray-50' : 'bg-orange-50'}`}>
              <div className="flex justify-center mb-2">{getRankIcon(idx)}</div>
              <p className="font-bold text-gray-900">{user.full_name}</p>
              <p className="text-2xl font-bold text-indigo-600">{user.qa_points || 0}</p>
              <p className="text-xs text-gray-600">points</p>
              {user.qa_badges && user.qa_badges.length > 0 && (
                <div className="mt-2 flex justify-center">
                  <BadgeDisplay badges={user.qa_badges.slice(0, 3)} size="sm" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Rest of top 10 */}
        <div className="space-y-2">
          {rest.map((user, idx) => (
            <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-gray-400">#{idx + 4}</span>
                <div>
                  <p className="font-semibold text-gray-900">{user.full_name}</p>
                  <p className="text-xs text-gray-600">{user.qa_badges?.length || 0} badges</p>
                </div>
              </div>
              <Badge className="bg-indigo-500">{user.qa_points || 0} pts</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}