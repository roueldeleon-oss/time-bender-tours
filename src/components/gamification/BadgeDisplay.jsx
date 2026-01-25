import { Badge } from '@/components/ui/badge';
import { Award, Trophy, Bug, Zap, Target, Star } from 'lucide-react';

const BADGE_DEFINITIONS = {
  first_test: { name: 'First Steps', icon: Star, color: 'bg-blue-500', description: 'Complete your first test run' },
  power_tester: { name: 'Power Tester', icon: Zap, color: 'bg-purple-500', description: 'Complete 10 test runs' },
  test_master: { name: 'Test Master', icon: Trophy, color: 'bg-yellow-500', description: 'Complete 50 test runs' },
  bug_hunter: { name: 'Bug Hunter', icon: Bug, color: 'bg-red-500', description: 'Find 5 critical bugs' },
  bug_destroyer: { name: 'Bug Destroyer', icon: Target, color: 'bg-orange-500', description: 'Find 20 bugs' },
  perfectionist: { name: 'Perfectionist', icon: Award, color: 'bg-green-500', description: 'Complete a runbook with all passes' }
};

export default function BadgeDisplay({ badges, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8';
  const containerSize = size === 'sm' ? 'w-12 h-12' : size === 'lg' ? 'w-20 h-20' : 'w-16 h-16';

  return (
    <div className="flex flex-wrap gap-3">
      {badges.map((badge, idx) => {
        const def = BADGE_DEFINITIONS[badge.badge_id] || BADGE_DEFINITIONS.first_test;
        const Icon = def.icon;
        
        return (
          <div key={idx} className="group relative">
            <div className={`${containerSize} ${def.color} rounded-full flex items-center justify-center shadow-lg transform transition-transform hover:scale-110`}>
              <Icon className={`${iconSize} text-white`} />
            </div>
            <div className="absolute z-10 bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block">
              <div className="bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-nowrap">
                <p className="font-bold">{def.name}</p>
                <p className="text-gray-300">{def.description}</p>
                <p className="text-gray-400 text-xs mt-1">Earned: {new Date(badge.earned_at).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export { BADGE_DEFINITIONS };