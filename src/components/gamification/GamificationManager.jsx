import { base44 } from '@/api/base44Client';

// Rewards granted automatically when milestones are hit
const ACHIEVEMENT_REWARDS = {
  early_adopter: 'addon_pro_photo_tools',       // Early Adopter badge → free Pro Photo Tools
  tour_legend: 'neighborhoods_food_photo_pack'   // Tour Legend (50 tours) → free Neighborhoods pack
};

const STREAK_REWARDS = {
  7: 'reward_streak7_map_skin'   // 7-day streak → unlocks themed map skin
};

const LEVEL_REWARDS = {
  5: 'reward_level5_bonus_map'   // Level 5 → unlocks bonus neighborhood map layer
};

// Grant a pack/reward to the current user's unlocked_packs
async function grantPackReward(packId) {
  try {
    const user = await base44.auth.me();
    const current = user.unlocked_packs || [];
    if (current.includes(packId)) return; // already granted
    await base44.auth.updateMe({ unlocked_packs: [...current, packId] });
    console.log(`[Gamification] Reward granted: ${packId}`);
  } catch (e) {
    console.warn('[Gamification] Could not grant reward:', e);
  }
}

// Points awarded for different actions
export const POINTS = {
  // Tours
  TOUR_COMPLETED: 100,
  TOUR_CREATED: 200,
  TOUR_SHARED: 25,
  
  // Discoveries
  INFOSPOT_CREATED: 50,
  AR_VIEW_USED: 30,
  PHOTO_CAPTURED: 10,
  
  // Social
  REVIEW_WRITTEN: 40,
  TOUR_RATED: 20,
  GROUP_SESSION_JOINED: 50,
  GROUP_SESSION_HOSTED: 75,
  
  // Streaks
  DAILY_LOGIN: 10,
  STREAK_BONUS_7: 100,
  STREAK_BONUS_30: 500,
  
  // Neighborhoods
  NEIGHBORHOOD_EXPLORED: 50,
  ALL_FREE_NEIGHBORHOODS: 300,
  
  // Special
  FIRST_TOUR: 50,
  PERFECT_REVIEW: 25,
  EARLY_ADOPTER: 500
};

// Achievement definitions
export const ACHIEVEMENTS = {
  // Explorer Achievements
  first_steps: {
    achievement_id: 'first_steps',
    title: 'First Steps',
    description: 'Complete your first tour',
    icon: '👣',
    category: 'explorer',
    points: 100,
    rarity: 'common',
    unlock_criteria: { type: 'tours_completed', count: 1 }
  },
  tour_veteran: {
    achievement_id: 'tour_veteran',
    title: 'Tour Veteran',
    description: 'Complete 10 tours',
    icon: '🎖️',
    category: 'explorer',
    points: 300,
    rarity: 'rare',
    unlock_criteria: { type: 'tours_completed', count: 10 }
  },
  tour_legend: {
    achievement_id: 'tour_legend',
    title: 'Tour Legend',
    description: 'Complete 50 tours',
    icon: '👑',
    category: 'explorer',
    points: 1000,
    rarity: 'legendary',
    unlock_criteria: { type: 'tours_completed', count: 50 }
  },
  neighborhood_explorer: {
    achievement_id: 'neighborhood_explorer',
    title: 'Neighborhood Explorer',
    description: 'Visit 5 different neighborhoods',
    icon: '🗺️',
    category: 'explorer',
    points: 200,
    rarity: 'common',
    unlock_criteria: { type: 'neighborhoods_explored', count: 5 }
  },
  atlanta_expert: {
    achievement_id: 'atlanta_expert',
    title: 'Atlanta Expert',
    description: 'Explore all neighborhoods',
    icon: '🏙️',
    category: 'explorer',
    points: 800,
    rarity: 'epic',
    unlock_criteria: { type: 'neighborhoods_explored', count: 15 }
  },
  
  // Creator Achievements
  first_creation: {
    achievement_id: 'first_creation',
    title: 'First Creation',
    description: 'Create your first tour',
    icon: '✨',
    category: 'creator',
    points: 150,
    rarity: 'common',
    unlock_criteria: { type: 'tours_created', count: 1 }
  },
  tour_architect: {
    achievement_id: 'tour_architect',
    title: 'Tour Architect',
    description: 'Create 5 tours',
    icon: '🏗️',
    category: 'creator',
    points: 500,
    rarity: 'rare',
    unlock_criteria: { type: 'tours_created', count: 5 }
  },
  
  // Social Achievements
  helpful_reviewer: {
    achievement_id: 'helpful_reviewer',
    title: 'Helpful Reviewer',
    description: 'Write 10 reviews',
    icon: '📝',
    category: 'social',
    points: 250,
    rarity: 'common',
    unlock_criteria: { type: 'reviews_written', count: 10 }
  },
  social_butterfly: {
    achievement_id: 'social_butterfly',
    title: 'Social Butterfly',
    description: 'Join 5 group sessions',
    icon: '🦋',
    category: 'social',
    points: 300,
    rarity: 'rare',
    unlock_criteria: { type: 'group_sessions', count: 5 }
  },
  
  // Streak Achievements
  week_warrior: {
    achievement_id: 'week_warrior',
    title: 'Week Warrior',
    description: '7-day streak',
    icon: '🔥',
    category: 'streak',
    points: 200,
    rarity: 'common',
    unlock_criteria: { type: 'current_streak', count: 7 }
  },
  month_master: {
    achievement_id: 'month_master',
    title: 'Month Master',
    description: '30-day streak',
    icon: '⚡',
    category: 'streak',
    points: 1000,
    rarity: 'epic',
    unlock_criteria: { type: 'current_streak', count: 30 }
  },
  
  // Special Achievements
  time_traveler: {
    achievement_id: 'time_traveler',
    title: 'Time Traveler',
    description: 'Use AR View 10 times',
    icon: '⏰',
    category: 'special',
    points: 300,
    rarity: 'rare',
    unlock_criteria: { type: 'ar_views', count: 10 },
    is_secret: false
  },
  shutterBug: {
    achievement_id: 'shutterbug',
    title: 'Shutterbug',
    description: 'Capture 50 photos',
    icon: '📸',
    category: 'special',
    points: 250,
    rarity: 'common',
    unlock_criteria: { type: 'photos_captured', count: 50 }
  },
  early_adopter: {
    achievement_id: 'early_adopter',
    title: 'Early Adopter',
    description: 'Joined during beta',
    icon: '🚀',
    category: 'special',
    points: 1000,
    rarity: 'legendary',
    unlock_criteria: { type: 'special', value: 'beta_user' },
    is_secret: true
  }
};

// Initialize user progress
export async function initializeUserProgress(userEmail) {
  const existing = await base44.entities.UserProgress.filter({ user_email: userEmail });
  
  if (existing.length === 0) {
    return await base44.entities.UserProgress.create({
      user_email: userEmail,
      total_points: 0,
      level: 1,
      last_activity_date: new Date().toISOString().split('T')[0]
    });
  }
  
  return existing[0];
}

// Award points and check for level up
export async function awardPoints(userEmail, pointType, customPoints = null) {
  let progress = await initializeUserProgress(userEmail);
  
  const pointsToAdd = customPoints || POINTS[pointType] || 0;
  const newTotalPoints = (progress.total_points || 0) + pointsToAdd;
  
  // Calculate new level (100 points per level)
  const newLevel = Math.floor(newTotalPoints / 100) + 1;
  const leveledUp = newLevel > (progress.level || 1);
  const oldLevel = progress.level || 1;

  // Grant level milestone rewards
  for (const [lvl, packId] of Object.entries(LEVEL_REWARDS)) {
    if (oldLevel < Number(lvl) && newLevel >= Number(lvl)) {
      await grantPackReward(packId);
    }
  }

  await base44.entities.UserProgress.update(progress.id, {
    total_points: newTotalPoints,
    level: newLevel,
    last_activity_date: new Date().toISOString().split('T')[0]
  });
  
  return { pointsAwarded: pointsToAdd, newLevel, leveledUp, newTotalPoints };
}

// Track action and award points
export async function trackAction(userEmail, actionType, metadata = {}) {
  const result = await awardPoints(userEmail, actionType);
  
  // Update specific counters
  const progress = await initializeUserProgress(userEmail);
  const updates = {};
  
  switch (actionType) {
    case 'TOUR_COMPLETED':
      updates.tours_completed = (progress.tours_completed || 0) + 1;
      break;
    case 'TOUR_CREATED':
      updates.tours_created = (progress.tours_created || 0) + 1;
      break;
    case 'REVIEW_WRITTEN':
      updates.reviews_written = (progress.reviews_written || 0) + 1;
      break;
    case 'NEIGHBORHOOD_EXPLORED':
      if (metadata.neighborhoodId && !progress.neighborhoods_explored?.includes(metadata.neighborhoodId)) {
        updates.neighborhoods_explored = [...(progress.neighborhoods_explored || []), metadata.neighborhoodId];
      }
      break;
  }
  
  if (Object.keys(updates).length > 0) {
    await base44.entities.UserProgress.update(progress.id, updates);
  }
  
  // Check for new achievements
  const newAchievements = await checkAchievements(userEmail);
  
  return { ...result, newAchievements };
}

// Check and unlock achievements
export async function checkAchievements(userEmail) {
  const progress = await initializeUserProgress(userEmail);
  const unlockedIds = progress.achievements_unlocked || [];
  const newlyUnlocked = [];
  
  for (const [key, achievement] of Object.entries(ACHIEVEMENTS)) {
    if (unlockedIds.includes(achievement.achievement_id)) continue;
    
    const criteria = achievement.unlock_criteria;
    let unlocked = false;
    
    switch (criteria.type) {
      case 'tours_completed':
        unlocked = (progress.tours_completed || 0) >= criteria.count;
        break;
      case 'tours_created':
        unlocked = (progress.tours_created || 0) >= criteria.count;
        break;
      case 'reviews_written':
        unlocked = (progress.reviews_written || 0) >= criteria.count;
        break;
      case 'neighborhoods_explored':
        unlocked = (progress.neighborhoods_explored?.length || 0) >= criteria.count;
        break;
      case 'current_streak':
        unlocked = (progress.current_streak || 0) >= criteria.count;
        break;
    }
    
    if (unlocked) {
      newlyUnlocked.push(achievement);
      
      // Award achievement points
      await awardPoints(userEmail, null, achievement.points);

      // Grant any associated pack reward
      const rewardPack = ACHIEVEMENT_REWARDS[achievement.achievement_id];
      if (rewardPack) await grantPackReward(rewardPack);
    }
  }
  
  if (newlyUnlocked.length > 0) {
    const updatedAchievements = [
      ...unlockedIds,
      ...newlyUnlocked.map(a => a.achievement_id)
    ];
    
    await base44.entities.UserProgress.update(progress.id, {
      achievements_unlocked: updatedAchievements
    });
  }
  
  return newlyUnlocked;
}

// Update daily streak
export async function updateStreak(userEmail) {
  const progress = await initializeUserProgress(userEmail);
  const today = new Date().toISOString().split('T')[0];
  const lastActivity = progress.last_activity_date;
  
  if (lastActivity === today) return progress;
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  let newStreak = 1;
  if (lastActivity === yesterdayStr) {
    newStreak = (progress.current_streak || 0) + 1;
  }
  
  const longestStreak = Math.max(progress.longest_streak || 0, newStreak);
  
  await base44.entities.UserProgress.update(progress.id, {
    current_streak: newStreak,
    longest_streak: longestStreak,
    last_activity_date: today
  });
  
  // Award streak bonuses + rewards
  if (newStreak === 7) {
    await awardPoints(userEmail, 'STREAK_BONUS_7');
    if (STREAK_REWARDS[7]) await grantPackReward(STREAK_REWARDS[7]);
  } else if (newStreak === 30) {
    await awardPoints(userEmail, 'STREAK_BONUS_30');
  }
  
  await checkAchievements(userEmail);
  
  return { newStreak, longestStreak };
}

// Get leaderboard
export async function getLeaderboard(limit = 10) {
  const allProgress = await base44.entities.UserProgress.list('-total_points', limit);
  return allProgress;
}