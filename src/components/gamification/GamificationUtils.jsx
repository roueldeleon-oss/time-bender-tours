import { base44 } from '@/api/base44Client';

const POINTS = {
  TEST_RUN_COMPLETE: 50,
  TEST_PASS: 5,
  TEST_FAIL: 10,
  BUG_FOUND_P0: 100,
  BUG_FOUND_P1: 50,
  BUG_FOUND_P2: 25,
  BUG_FOUND_P3: 10,
  PERFECT_RUNBOOK: 200
};

const BADGE_THRESHOLDS = {
  first_test: { check: (stats) => stats.totalRuns >= 1 },
  power_tester: { check: (stats) => stats.totalRuns >= 10 },
  test_master: { check: (stats) => stats.totalRuns >= 50 },
  bug_hunter: { check: (stats) => stats.criticalBugs >= 5 },
  bug_destroyer: { check: (stats) => stats.totalBugs >= 20 },
  perfectionist: { check: (stats) => stats.perfectRuns >= 1 }
};

export async function awardPoints(userId, pointType) {
  const user = await base44.entities.User.filter({ id: userId });
  if (!user || user.length === 0) return;
  
  const currentUser = user[0];
  const newPoints = (currentUser.qa_points || 0) + POINTS[pointType];
  
  await base44.entities.User.update(userId, { qa_points: newPoints });
  return newPoints;
}

export async function checkAndAwardBadges(userId) {
  const user = await base44.entities.User.filter({ id: userId });
  if (!user || user.length === 0) return;
  
  const currentUser = user[0];
  const existingBadges = currentUser.qa_badges || [];
  const earnedBadgeIds = existingBadges.map(b => b.badge_id);

  // Fetch user stats
  const testRuns = await base44.entities.TestRun.filter({ tester_user_id: userId });
  const completedRuns = testRuns.filter(r => r.status === 'completed');
  
  const testResults = await base44.entities.TestResult.filter({});
  const userResults = testResults.filter(r => 
    testRuns.some(run => run.test_run_id === r.test_run_id)
  );
  
  const failResults = userResults.filter(r => r.status === 'fail');
  const criticalBugs = failResults.filter(r => 
    r.fail_report?.severity === 'P0' || r.fail_report?.severity === 'critical'
  );

  // Check for perfect runs
  const perfectRuns = completedRuns.filter(run => {
    const runResults = userResults.filter(r => r.test_run_id === run.test_run_id);
    return runResults.length > 0 && runResults.every(r => r.status === 'pass');
  });

  const stats = {
    totalRuns: completedRuns.length,
    criticalBugs: criticalBugs.length,
    totalBugs: failResults.length,
    perfectRuns: perfectRuns.length
  };

  // Check for new badges
  const newBadges = [];
  Object.entries(BADGE_THRESHOLDS).forEach(([badgeId, { check }]) => {
    if (!earnedBadgeIds.includes(badgeId) && check(stats)) {
      newBadges.push({
        badge_id: badgeId,
        name: badgeId.replace(/_/g, ' '),
        earned_at: new Date().toISOString()
      });
    }
  });

  if (newBadges.length > 0) {
    const updatedBadges = [...existingBadges, ...newBadges];
    await base44.entities.User.update(userId, { qa_badges: updatedBadges });
  }

  return newBadges;
}

export { POINTS };