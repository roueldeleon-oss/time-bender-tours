import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trophy, Lock, Star, TrendingUp, Users, ArrowLeft } from 'lucide-react';
import ProgressDashboard from '../components/gamification/ProgressDashboard';
import Leaderboard from '../components/gamification/Leaderboard';
import { ACHIEVEMENTS } from '../components/gamification/GamificationManager';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AchievementsPage() {
  const [user, setUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  // Use predefined achievements from GamificationManager
  const achievements = Object.values(ACHIEVEMENTS);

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
    <div className="min-h-screen bg-[#e0e0e0] p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link to={createPageUrl('Profile')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">Achievements</h1>
            <p className="text-gray-600">Track your progress and unlock rewards</p>
          </div>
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

        {/* Leaderboard */}
        <div className="mb-8">
          <Leaderboard limit={10} />
        </div>

        {/* Achievements Grid */}
        <div className="neumorphic-card p-6 rounded-2xl mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-600" />
            Your Achievements
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAchievements.map(achievement => {
              const unlocked = isUnlocked(achievement.achievement_id);
              const isSecret = achievement.is_secret && !unlocked;

              return (
                <div
                  key={achievement.achievement_id}
                  className={`neumorphic-feature-card p-6 rounded-2xl ${
                    unlocked 
                      ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300' 
                      : 'opacity-60'
                  } hover:shadow-lg transition-all`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-5xl">
                      {isSecret ? '❓' : achievement.icon}
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <Badge className={`neumorphic-badge ${rarityColors[achievement.rarity]}`}>
                        {achievement.rarity}
                      </Badge>
                      {unlocked ? (
                        <Badge className="bg-green-500 text-white">Unlocked ✓</Badge>
                      ) : (
                        <Badge variant="outline" className="neumorphic-badge">
                          <Lock className="w-3 h-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-800 mb-2">
                    {isSecret ? '???' : achievement.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-4">
                    {isSecret ? 'Complete hidden challenge to unlock' : achievement.description}
                  </p>
                  
                  <Badge className="neumorphic-badge bg-indigo-100 text-indigo-700">
                    <Trophy className="w-3 h-3 mr-1" />
                    {achievement.points} points
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>

        {filteredAchievements.length === 0 && (
          <div className="text-center text-gray-600 py-8">
            <p>No achievements in this category yet.</p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="neumorphic-card p-6 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Earn More Points</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <Link to={createPageUrl('ToursDiscovery')}>
              <Button className="neumorphic-button w-full py-3 rounded-xl">
                Explore Tours
              </Button>
            </Link>
            <Link to={createPageUrl('TourCreator')}>
              <Button className="neumorphic-button w-full py-3 rounded-xl">
                Create Tour
              </Button>
            </Link>
            <Link to={createPageUrl('GroupSession')}>
              <Button className="neumorphic-button w-full py-3 rounded-xl">
                <Users className="w-4 h-4 mr-2" />
                Join Group
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}