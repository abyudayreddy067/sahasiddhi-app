import { Task, TaskTarget, TaskLog, Profile } from '@/types/database';

/**
 * Calculates achievement percentage safely according to habit scoring rules:
 * - Higher is better: MIN(actual / target, 1.0) * 100
 * - Lower is better (max limit): 100 if actual <= target, scaling down if exceeded
 * - Boolean: 100 if completed, 0 if not
 * Handles null (blank), zero targets, and unit boundaries safely.
 */
export function calculateAchievementScore(
  task: Task,
  targetValue: number,
  actualValue: number | null
): { score: number; isCompleted: boolean; isBlank: boolean } {
  if (actualValue === null || actualValue === undefined) {
    return { score: 0, isCompleted: false, isBlank: true };
  }

  if (task.measurement_type === 'boolean') {
    const isCompleted = actualValue >= 1;
    return { score: isCompleted ? 100 : 0, isCompleted, isBlank: false };
  }

  if (targetValue <= 0) {
    return { score: actualValue > 0 ? 100 : 0, isCompleted: actualValue > 0, isBlank: false };
  }

  if (task.scoring_direction === 'lower_is_better') {
    // Max-limit habit (e.g. Instagram usage max 30 mins)
    if (actualValue <= targetValue) {
      return { score: 100, isCompleted: true, isBlank: false };
    }
    // Penalize excess: drop proportionally
    const excess = actualValue - targetValue;
    const penalty = (excess / targetValue) * 100;
    const score = Math.max(0, Math.round(100 - penalty));
    return { score, isCompleted: false, isBlank: false };
  }

  // Higher is better (e.g. 60 min coding, 3L water)
  const ratio = actualValue / targetValue;
  const clampedRatio = Math.min(ratio, 1.0);
  const score = Math.round(clampedRatio * 100);
  return { score, isCompleted: actualValue >= targetValue, isBlank: false };
}

/**
 * Resolves the valid effective target for a given date.
 * If multiple targets exist, it selects the record where effective_from <= date
 * and (effective_to is null or effective_to >= date).
 */
export function resolveEffectiveTarget(
  targets: TaskTarget[],
  taskId: string,
  userId: string,
  dateStr: string
): number {
  const matches = targets.filter(
    (t) =>
      t.task_id === taskId &&
      t.user_id === userId &&
      t.effective_from <= dateStr &&
      (!t.effective_to || t.effective_to >= dateStr)
  );

  if (matches.length === 0) return 0;
  // If multiple, sort descending by effective_from to grab the most recent policy
  matches.sort((a, b) => b.effective_from.localeCompare(a.effective_from));
  return matches[0].target_value;
}

/**
 * Calculates streak count backwards from reference date
 */
export function calculateStreak(
  taskLogs: TaskLog[],
  taskId: string,
  userId: string,
  referenceDateStr: string
): { currentStreak: number; longestStreak: number } {
  const userLogs = taskLogs
    .filter((l) => l.task_id === taskId && l.user_id === userId && l.is_completed)
    .map((l) => l.date)
    .sort();

  if (userLogs.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Calculate longest streak
  let longestStreak = 0;
  let running = 0;
  let prevDate: Date | null = null;

  for (const dateStr of userLogs) {
    const curDate = new Date(dateStr);
    if (!prevDate) {
      running = 1;
    } else {
      const diffDays = Math.round((curDate.getTime() - prevDate.getTime()) / (1000 * 3600 * 24));
      if (diffDays === 1) {
        running += 1;
      } else if (diffDays > 1) {
        running = 1;
      }
    }
    prevDate = curDate;
    if (running > longestStreak) longestStreak = running;
  }

  // Calculate current streak backwards from referenceDateStr
  let currentStreak = 0;
  let check = new Date(referenceDateStr);

  while (true) {
    const dStr = check.toISOString().split('T')[0];
    const hasLog = userLogs.includes(dStr);
    if (hasLog) {
      currentStreak += 1;
      check.setDate(check.getDate() - 1);
    } else {
      // If today is not logged yet, check if yesterday was logged to preserve active streak
      if (currentStreak === 0 && dStr === referenceDateStr) {
        check.setDate(check.getDate() - 1);
        const yStr = check.toISOString().split('T')[0];
        if (userLogs.includes(yStr)) {
          currentStreak += 1;
          check.setDate(check.getDate() - 1);
          continue;
        }
      }
      break;
    }
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
}
