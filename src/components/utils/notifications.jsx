import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';

/**
 * Create a notification for a user
 */
export async function createNotification({ userEmail, type, title, message, icon, actionUrl, priority = 'normal', metadata = {} }) {
  try {
    await base44.entities.Notification.create({
      user_email: userEmail,
      type,
      title,
      message,
      icon,
      action_url: actionUrl,
      priority,
      metadata,
      is_read: false
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

/**
 * Notify user of achievement unlock
 */
export async function notifyAchievementUnlocked(userEmail, achievement) {
  await createNotification({
    userEmail,
    type: 'achievement',
    title: 'Achievement Unlocked!',
    message: `You earned: ${achievement.title}`,
    icon: achievement.icon || '🏆',
    actionUrl: createPageUrl('Achievements'),
    priority: achievement.rarity === 'legendary' ? 'high' : 'normal',
    metadata: { achievement_id: achievement.achievement_id }
  });
}

/**
 * Notify user of tour completion
 */
export async function notifyTourComplete(userEmail, tourTitle) {
  await createNotification({
    userEmail,
    type: 'tour_complete',
    title: 'Tour Completed!',
    message: `Congratulations on completing "${tourTitle}". Share your experience!`,
    icon: '🎯',
    actionUrl: createPageUrl('Achievements'),
    priority: 'normal'
  });
}

/**
 * Notify user of new review on their tour
 */
export async function notifyNewReview(userEmail, tourTitle, rating) {
  await createNotification({
    userEmail,
    type: 'review',
    title: 'New Review',
    message: `Someone gave "${tourTitle}" ${rating} stars!`,
    icon: '⭐',
    priority: 'normal'
  });
}

/**
 * Notify user of itinerary reminder
 */
export async function notifyItineraryReminder(userEmail, itineraryTitle, daysUntil) {
  await createNotification({
    userEmail,
    type: 'itinerary',
    title: 'Trip Reminder',
    message: `Your trip "${itineraryTitle}" is in ${daysUntil} days!`,
    icon: '📅',
    actionUrl: createPageUrl('MyItineraries'),
    priority: daysUntil <= 3 ? 'high' : 'normal'
  });
}

/**
 * System notification
 */
export async function notifySystem(userEmail, title, message) {
  await createNotification({
    userEmail,
    type: 'system',
    title,
    message,
    icon: '🔔',
    priority: 'normal'
  });
}