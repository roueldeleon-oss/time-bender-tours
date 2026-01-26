import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

export default function AchievementUnlockModal({ achievement, onClose }) {
  useEffect(() => {
    if (achievement) {
      // Trigger confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [achievement]);

  if (!achievement) return null;

  const rarityColors = {
    common: 'bg-gray-500',
    rare: 'bg-blue-500',
    epic: 'bg-purple-500',
    legendary: 'bg-yellow-500'
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 50 }}
          transition={{ type: 'spring', duration: 0.5 }}
        >
          <Card className="max-w-md w-full bg-gradient-to-br from-yellow-50 to-orange-50 border-4 border-yellow-400 shadow-2xl">
            <CardContent className="p-8 text-center relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>

              <motion.div
                animate={{
                  rotate: [0, -10, 10, -10, 10, 0],
                  scale: [1, 1.1, 1, 1.1, 1]
                }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mb-4"
              >
                <div className="text-7xl mb-4">{achievement.icon}</div>
              </motion.div>

              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Achievement Unlocked!
              </h2>

              <h3 className="text-2xl font-bold text-indigo-600 mb-2">
                {achievement.title}
              </h3>

              <p className="text-gray-700 mb-4">
                {achievement.description}
              </p>

              <div className="flex items-center justify-center gap-2 mb-6">
                <Badge className={`${rarityColors[achievement.rarity]} text-white`}>
                  {achievement.rarity?.toUpperCase()}
                </Badge>
                <Badge className="bg-yellow-500 text-white">
                  <Trophy className="w-3 h-3 mr-1" />
                  +{achievement.points} points
                </Badge>
              </div>

              <Button
                onClick={onClose}
                className="bg-indigo-600 hover:bg-indigo-700 w-full"
              >
                Awesome!
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}