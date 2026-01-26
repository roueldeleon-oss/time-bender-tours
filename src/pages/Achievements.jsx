import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trophy, Lock, Star, TrendingUp } from 'lucide-react';
import ProgressDashboard from '../components/gamification/ProgressDashboard';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AchievementsPage() {
  const [user, setUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: achievements = [] } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => base44.entities.Achievement.list(),
    initialData: []
  });

  const { data: progress } = useQuery({
    queryKey: ['userProgress', user?.email],
    queryFn: async () => {
      const results = await base44.entities.UserProgress.filter({ user_email: user.email });
      return results[0];
    },
    enabled: !!user?.email
  });

  const categories = [
    { id: 'all', name: 'All', icon: Trophy },
    { id: 'explorer', name: 'Explorer', icon: Star },
    { id: 'creator', name: 'Creator', icon: TrendingUp },
    { id: 'social', name: 'Social', icon: Star },
    { id: 'streak', name: 'Streak', icon: Star }
  ];

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  const isUnlocked = (achievementId) => {
    return progress?.achievements_unlocked?.includes(achievementId);
  };

  const rarityColors = {
    common: 'bg-gray-100 text-gray-700',
    rare: 'bg-blue-100 text-blue-700',
    epic: 'bg-purple-100 text-purple-700',
    legendary: 'bg-yellow-100 text-yellow-700'
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
            <p className="text-gray-600 mb-4">
              Track your achievements and progress
            </p>
            <Button onClick={() => base44.auth.redirectToLogin()}>
              Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Achievements</h1>
          <p className="text-gray-600">Track your progress and unlock rewards</p>
        </div>

        {/* Progress Dashboard */}
        <div className="mb-8">
          <ProgressDashboard userEmail={user.email} />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map(cat => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(cat.id)}
              size="sm"
            >
              <cat.icon className="w-4 h-4 mr-2" />
              {cat.name}
            </Button>
          ))}
        </div>

        {/* Achievements Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAchievements.map(achievement => {
            const unlocked = isUnlocked(achievement.achievement_id);
            const isSecret = achievement.is_secret && !unlocked;

            return (
              <Card
                key={achievement.id}
                className={`${
                  unlocked 
                    ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300' 
                    : 'bg-gray-50 opacity-60'
                } hover:shadow-lg transition-all`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="text-4xl mb-2">
                      {isSecret ? '❓' : achievement.icon}
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <Badge className={rarityColors[achievement.rarity]}>
                        {achievement.rarity}
                      </Badge>
                      {unlocked ? (
                        <Badge className="bg-green-500 text-white">Unlocked</Badge>
                      ) : (
                        <Badge variant="outline">
                          <Lock className="w-3 h-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-lg">
                    {isSecret ? '???' : achievement.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700 mb-3">
                    {isSecret ? 'Complete hidden challenge to unlock' : achievement.description}
                  </p>
                  <Badge className="bg-indigo-500 text-white">
                    <Trophy className="w-3 h-3 mr-1" />
                    {achievement.points} points
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredAchievements.length === 0 && (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-gray-600">No achievements in this category yet.</p>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card className="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50">
          <CardContent className="pt-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Earn More Points</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <Link to={createPageUrl('ToursDiscovery')}>
                <Button variant="outline" className="w-full">
                  Explore Tours
                </Button>
              </Link>
              <Link to={createPageUrl('TourCreator')}>
                <Button variant="outline" className="w-full">
                  Create Tour
                </Button>
              </Link>
              <Button variant="outline" className="w-full" disabled>
                Share with Friends
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}