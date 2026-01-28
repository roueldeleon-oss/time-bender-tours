import React, { useEffect, useState } from 'react';
import { X, Trophy, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import confetti from 'canvas-confetti';

export default function AchievementUnlockModal({ achievement, onClose }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    
    // Trigger confetti
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#FFD700', '#FFA500', '#FF6347']
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#FFD700', '#FFA500', '#FF6347']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  const rarityColors = {
    common: 'from-gray-400 to-gray-600',
    rare: 'from-blue-400 to-blue-600',
    epic: 'from-purple-400 to-purple-600',
    legendary: 'from-yellow-400 to-yellow-600'
  };

  const rarityGlow = {
    common: 'shadow-gray-500/50',
    rare: 'shadow-blue-500/50',
    epic: 'shadow-purple-500/50',
    legendary: 'shadow-yellow-500/50'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div
        className={`relative bg-gradient-to-br ${rarityColors[achievement.rarity]} rounded-3xl p-1 max-w-md w-full transform transition-all duration-500 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        } shadow-2xl ${rarityGlow[achievement.rarity]}`}
      >
        <div className="bg-[#e0e0e0] rounded-3xl p-8 text-center">
          <Button
            onClick={onClose}
            className="absolute top-4 right-4 neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-full w-8 h-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>

          {/* Achievement Icon */}
          <div className="relative mb-6">
            <div className="text-8xl animate-bounce mb-4">{achievement.icon}</div>
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-4">
              <Star className="w-8 h-8 text-yellow-400 animate-spin" />
            </div>
          </div>

          {/* Achievement Info */}
          <div className="mb-6">
            <div className="inline-block bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-4 py-1 rounded-full text-sm font-bold mb-4 uppercase tracking-wide">
              Achievement Unlocked!
            </div>
            
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              {achievement.title}
            </h2>
            
            <p className="text-gray-600 mb-4">
              {achievement.description}
            </p>

            <div className="flex items-center justify-center gap-4">
              <div className="neumorphic-badge px-4 py-2 rounded-full">
                <Trophy className="w-4 h-4 text-yellow-600 inline mr-2" />
                <span className="font-bold text-gray-800">+{achievement.points} points</span>
              </div>
              
              <div className={`px-4 py-2 rounded-full text-white font-bold uppercase text-xs bg-gradient-to-r ${rarityColors[achievement.rarity]}`}>
                {achievement.rarity}
              </div>
            </div>
          </div>

          {/* Close Button */}
          <Button
            onClick={onClose}
            className="neumorphic-button-coral w-full py-4 rounded-xl text-lg font-semibold"
          >
            Awesome!
          </Button>
        </div>
      </div>
    </div>
  );
}