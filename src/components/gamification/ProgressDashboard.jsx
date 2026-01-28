import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Trophy, Target, TrendingUp, Award, Map, Zap } from 'lucide-react';

export default function ProgressDashboard({ userEmail }) {
  const { data: progress, isLoading } = useQuery({
    queryKey: ['userProgress', userEmail],
    queryFn: async () => {
      const results = await base44.entities.UserProgress.filter({ user_email: userEmail });
      if (results.length === 0) {
        return await base44.entities.UserProgress.create({
          user_email: userEmail,
          total_points: 0,
          level: 1
        });
      }
      return results[0];
    },
    enabled: !!userEmail
  });

  if (isLoading || !progress) {
    return (
      <Card className="neumorphic-card">
        <CardContent className="pt-6">
          <p className="text-center text-gray-600">Loading progress...</p>
        </CardContent>
      </Card>
    );
  }

  const pointsToNextLevel = ((progress.level || 1) * 100) - (progress.total_points || 0);
  const progressToNextLevel = ((progress.total_points || 0) % 100);

  const stats = [
    {
      icon: Trophy,
      label: 'Total Points',
      value: progress.total_points || 0,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      icon: Target,
      label: 'Level',
      value: progress.level || 1,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: TrendingUp,
      label: 'Tours Completed',
      value: progress.tours_completed || 0,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: Map,
      label: 'Neighborhoods',
      value: progress.neighborhoods_explored?.length || 0,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: Zap,
      label: 'Current Streak',
      value: `${progress.current_streak || 0} days`,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    },
    {
      icon: Award,
      label: 'Achievements',
      value: progress.achievements_unlocked?.length || 0,
      color: 'text-pink-600',
      bgColor: 'bg-pink-100'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Level Progress Card */}
      <Card className="neumorphic-card bg-gradient-to-br from-blue-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="neumorphic-icon-container w-10 h-10 rounded-full flex items-center justify-center">
              <Trophy className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">Level {progress.level || 1}</div>
              <div className="text-sm text-gray-600 font-normal">
                {pointsToNextLevel} points to Level {(progress.level || 1) + 1}
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progressToNextLevel} className="h-3 mb-2" />
          <div className="flex justify-between text-xs text-gray-600">
            <span>{progressToNextLevel}/100 XP</span>
            <span>{progress.total_points || 0} total points</span>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="neumorphic-card">
            <CardContent className="pt-6">
              <div className={`${stat.bgColor} w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="text-2xl font-bold text-gray-800 text-center mb-1">
                {stat.value}
              </div>
              <div className="text-xs text-gray-600 text-center">
                {stat.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Streak Info */}
      {(progress.current_streak || 0) > 0 && (
        <Card className="neumorphic-card bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-8 h-8 text-orange-600" />
                <div>
                  <div className="font-bold text-gray-800">
                    {progress.current_streak} Day Streak! 🔥
                  </div>
                  <div className="text-sm text-gray-600">
                    Longest: {progress.longest_streak || 0} days
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-600">Keep it up!</div>
                <div className="text-sm font-semibold text-orange-600">
                  +10 pts daily
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}