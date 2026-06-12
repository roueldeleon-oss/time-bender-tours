import { base44 } from '@/api/base44Client';
import { notifyAchievementUnlocked, notifyTourComplete } from './notifications';

/**
 * Award points and update user progress
 */
export async function awardPoints(userEmail, points, activity) {
  try {
    const progressResults = await base44.entities.UserProgress.filter({ user_email: userEmail });
    let progress = progressResults[0];

    if (!progress) {
      progress = await base44.entities.UserProgress.create({
        user_email: userEmail,
        total_points: 0,
        level: 1,
        tours_completed: 0,
        tours_created: 0,
        reviews_written: 0,
        current_streak: 0,
        longest_streak: 0,
        badges_earned: [],
        achievements_unlocked: [],
        neighborhoods_explored: [],
        total_distance_km: 0
      });
    }

    const newPoints = progress.total_points + points;
    const newLevel = Math.floor(newPoints / 1000) + 1;

    await base44.entities.UserProgress.update(progress.id, {
      total_points: newPoints,
      level: newLevel,
      last_activity_date: new Date().toISOString().split('T')[0]
    });

    return { newPoints, newLevel, leveledUp: newLevel > progress.level };
  } catch (error) {
    console.error('Error awarding points:', error);
  }
}

/**
 * Update streak
 */
export async function updateStreak(userEmail) {
  try {
    const progressResults = await base44.entities.UserProgress.filter({ user_email: userEmail });
    const progress = progressResults[0];
    
    if (!progress) return;

    const today = new Date().toISOString().split('T')[0];
    const lastActivity = progress.last_activity_date;

    if (!lastActivity) {
      await base44.entities.UserProgress.update(progress.id, {
        current_streak: 1,
        longest_streak: Math.max(1, progress.longest_streak),
        last_activity_date: today
      });
      return;
    }

    const lastDate = new Date(lastActivity);
    const todayDate = new Date(today);
    const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return;
    } else if (diffDays === 1) {
      const newStreak = progress.current_streak + 1;
      await base44.entities.UserProgress.update(progress.id, {
        current_streak: newStreak,
        longest_streak: Math.max(newStreak, progress.longest_streak),
        last_activity_date: today
      });
    } else {
      await base44.entities.UserProgress.update(progress.id, {
        current_streak: 1,
        last_activity_date: today
      });
    }
  } catch (error) {
    console.error('Error updating streak:', error);
  }
}

/**
 * Check and unlock achievements
 */
export async function checkAchievements(userEmail) {
  try {
    const progressResults = await base44.entities.UserProgress.filter({ user_email: userEmail });
    const progress = progressResults[0];
    
    if (!progress) return [];

    const allAchievements = await base44.entities.Achievement.list();
    const unlockedAchievements = [];

    for (const achievement of allAchievements) {
      if (progress.achievements_unlocked?.includes(achievement.achievement_id)) {
        continue;
      }

      const criteria = achievement.unlock_criteria;
      let shouldUnlock = false;

      if (criteria?.type === 'tours_completed' && progress.tours_completed >= criteria.count) {
        shouldUnlock = true;
      } else if (criteria?.type === 'tours_created' && progress.tours_created >= criteria.count) {
        shouldUnlock = true;
      } else if (criteria?.type === 'reviews_written' && progress.reviews_written >= criteria.count) {
        shouldUnlock = true;
      } else if (criteria?.type === 'streak' && progress.current_streak >= criteria.count) {
        shouldUnlock = true;
      } else if (criteria?.type === 'points' && progress.total_points >= criteria.count) {
        shouldUnlock = true;
      }

      if (shouldUnlock) {
        const updatedAchievements = [...(progress.achievements_unlocked || []), achievement.achievement_id];
        const updatedBadges = [...(progress.badges_earned || []), achievement.icon];
        
        await base44.entities.UserProgress.update(progress.id, {
          achievements_unlocked: updatedAchievements,
          badges_earned: updatedBadges,
          total_points: progress.total_points + achievement.points
        });

        // Send notification
        await notifyAchievementUnlocked(userEmail, achievement);

        unlockedAchievements.push(achievement);
      }
    }

    return unlockedAchievements;
  } catch (error) {
    console.error('Error checking achievements:', error);
    return [];
  }
}

/**
 * Award tour completion
 */
export async function awardTourCompletion(userEmail, tourData) {
  try {
    const progressResults = await base44.entities.UserProgress.filter({ user_email: userEmail });
    let progress = progressResults[0];
    
    if (!progress) {
      progress = await base44.entities.UserProgress.create({
        user_email: userEmail,
        total_points: 0,
        level: 1,
        tours_completed: 0,
        tours_created: 0,
        reviews_written: 0,
        current_streak: 0,
        longest_streak: 0,
        badges_earned: [],
        achievements_unlocked: [],
        neighborhoods_explored: [],
        total_distance_km: 0
      });
    }

    await base44.entities.UserProgress.update(progress.id, {
      tours_completed: progress.tours_completed + 1,
      total_distance_km: progress.total_distance_km + (tourData.distance || 0)
    });

    await awardPoints(userEmail, 100, 'tour_completed');
    await updateStreak(userEmail);
    const newAchievements = await checkAchievements(userEmail);
    
    return newAchievements;
  } catch (error) {
    console.error('Error awarding tour completion:', error);
    return [];
  }
}