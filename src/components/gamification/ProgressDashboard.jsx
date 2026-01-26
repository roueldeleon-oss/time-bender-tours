import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Trophy, TrendingUp, MapPin, Star, Flame, Target } from 'lucide-react';

export default function ProgressDashboard({ userEmail }) {
  const { data: progress, isLoading } = useQuery({
    queryKey: ['userProgress', userEmail],
    queryFn: async () => {
      const results = await base44.entities.UserProgress.filter({ user_email: userEmail });
      return results[0] || null;
    },
    enabled: !!userEmail
  });

  if (isLoading) {
    return (
      <Card className="neumorphic-card">
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!progress) {
    return (
      <Card className="neumorphic-card">
        <CardContent className="pt-6 text-center">
          <p className="text-gray-600">Start exploring to track your progress!</p>
        </CardContent>
      </Card>
    );
  }

  const levelProgress = ((progress.total_points % 1000) / 1000) * 100;
  const nextLevelPoints = (progress.level) * 1000;

  return (
    <div className="space-y-4">
      {/* Level & Points Card */}
      <Card className="neumorphic-card bg-gradient-to-br from-indigo-50 to-purple-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold text-indigo-600">
                Level {progress.level}
              </CardTitle>
              <p className="text-sm text-gray-600">
                {progress.total_points} / {nextLevelPoints} XP
              </p>
            </div>
            <div className="text-4xl">🎯</div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={levelProgress} className="h-3" />
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {/* Tours Completed */}
        <Card className="neumorphic-feature-card">
          <CardContent className="pt-4 text-center">
            <MapPin className="w-6 h-6 text-blue-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.tours_completed}</p>
            <p className="text-xs text-gray-600">Tours</p>
          </CardContent>
        </Card>

        {/* Current Streak */}
        <Card className="neumorphic-feature-card">
          <CardContent className="pt-4 text-center">
            <Flame className="w-6 h-6 text-orange-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.current_streak}</p>
            <p className="text-xs text-gray-600">Day Streak</p>
          </CardContent>
        </Card>

        {/* Reviews Written */}
        <Card className="neumorphic-feature-card">
          <CardContent className="pt-4 text-center">
            <Star className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.reviews_written}</p>
            <p className="text-xs text-gray-600">Reviews</p>
          </CardContent>
        </Card>

        {/* Tours Created */}
        <Card className="neumorphic-feature-card">
          <CardContent className="pt-4 text-center">
            <Target className="w-6 h-6 text-green-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.tours_created}</p>
            <p className="text-xs text-gray-600">Created</p>
          </CardContent>
        </Card>

        {/* Distance Traveled */}
        <Card className="neumorphic-feature-card">
          <CardContent className="pt-4 text-center">
            <TrendingUp className="w-6 h-6 text-purple-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.total_distance_km?.toFixed(1)}</p>
            <p className="text-xs text-gray-600">km Traveled</p>
          </CardContent>
        </Card>

        {/* Badges */}
        <Card className="neumorphic-feature-card">
          <CardContent className="pt-4 text-center">
            <Trophy className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{progress.badges_earned?.length || 0}</p>
            <p className="text-xs text-gray-600">Badges</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Badges */}
      {progress.badges_earned && progress.badges_earned.length > 0 && (
        <Card className="neumorphic-card">
          <CardHeader>
            <CardTitle className="text-lg">Recent Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {progress.badges_earned.slice(-5).map((badge, idx) => (
                <Badge key={idx} className="bg-yellow-100 text-yellow-800 text-lg px-3 py-1">
                  {badge}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}