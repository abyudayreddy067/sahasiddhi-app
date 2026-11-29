import {
  Task,
  TaskTarget,
  TaskLog,
  HabitException,
  PeriodProgressResult,
  FrequencyType
} from '@/types/database';

/**
 * Resolves the valid effective target for a given date.
 */
export function resolveEffectiveTarget(
  targets: TaskTarget[],
  taskId: string,
  userId: string,
  dateStr: string
): TaskTarget | null {
  const matches = targets.filter(
    (t) =>
      t.task_id === taskId &&
      t.user_id === userId &&
      t.effective_from <= dateStr &&
      (!t.effective_to || t.effective_to >= dateStr)
  );

  if (matches.length === 0) return null;
  // Pick the most recent policy
  matches.sort((a, b) => b.effective_from.localeCompare(a.effective_from));
  return matches[0];
}

/**
 * Checks if a date falls within an excused exception period (vacation, sick day, pause).
 */
export function isHabitExcusedOnDate(
  exceptions: HabitException[],
  taskId: string,
  userId: string,
  dateStr: string
): { isExcused: boolean; exception?: HabitException } {
  const match = exceptions.find(
    (e) =>
      e.task_id === taskId &&
      e.user_id === userId &&
      e.start_date <= dateStr &&
      e.end_date >= dateStr
  );
  return { isExcused: Boolean(match), exception: match };
}

/**
 * Calculates start and end of week (default Monday to Sunday).
 */
export function getWeekBoundaries(referenceDateStr: string, weekStartDay: number = 1): { weekStart: string; weekEnd: string; weekDates: string[] } {
  const d = new Date(referenceDateStr);
  const day = d.getDay();
  const diff = (day < weekStartDay ? 7 : 0) + day - weekStartDay;

  const start = new Date(d);
  start.setDate(d.getDate() - diff);

  const weekDates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(start);
    cur.setDate(start.getDate() + i);
    weekDates.push(cur.toISOString().split('T')[0]);
  }

  return {
    weekStart: weekDates[0],
    weekEnd: weekDates[6],
    weekDates
  };
}

/**
 * Calculates start and end of month.
 */
export function getMonthBoundaries(referenceDateStr: string): { monthStart: string; monthEnd: string; monthDates: string[] } {
  const d = new Date(referenceDateStr);
  const year = d.getFullYear();
  const month = d.getMonth();

  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const daysInMonths = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const totalDays = daysInMonths[month];

  const monthDates: string[] = [];
  const mStr = String(month + 1).padStart(2, '0');

  for (let day = 1; day <= totalDays; day++) {
    const dStr = String(day).padStart(2, '0');
    monthDates.push(`${year}-${mStr}-${dStr}`);
  }

  return {
    monthStart: monthDates[0],
    monthEnd: monthDates[totalDays - 1],
    monthDates
  };
}

/**
 * FREQUENCY-AWARE CALCULATION ENGINE
 * Evaluates progress across Daily, N times/week, Weekly Quantity, Specific Weekdays, Monthly Quantity, etc.
 */
export function evaluateFrequencyProgress(
  task: Task,
  target: TaskTarget,
  logs: TaskLog[],
  exceptions: HabitException[],
  referenceDateStr: string
): PeriodProgressResult {
  const { isExcused } = isHabitExcusedOnDate(exceptions, task.id, target.user_id, referenceDateStr);
  if (isExcused) {
    return {
      status: 'paused',
      actualAccumulated: 0,
      targetValue: target.target_value,
      sessionsCompleted: 0,
      targetSessions: 0,
      completionPercentage: 100,
      isExempt: true,
      periodLabel: 'Excused / Paused'
    };
  }

  const freq = target.frequency_type;
  const config = target.schedule_config || {};
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. SPECIFIC WEEKDAYS (e.g. Mon, Wed, Fri)
  if (freq === 'specific_weekdays') {
    const allowedDays = config.weekdays || [1, 3, 5];
    const refDay = new Date(referenceDateStr).getDay();
    const isScheduledToday = allowedDays.includes(refDay);

    if (!isScheduledToday) {
      return {
        status: 'not_scheduled',
        actualAccumulated: 0,
        targetValue: target.target_value,
        sessionsCompleted: 0,
        targetSessions: 0,
        completionPercentage: 100,
        isExempt: true,
        periodLabel: 'Rest Day (Unscheduled)'
      };
    }

    const todayLog = logs.find((l) => l.task_id === task.id && l.user_id === target.user_id && l.date === referenceDateStr);
    const actual = todayLog?.actual_value ?? null;
    const isDone = todayLog?.is_completed || (actual !== null && actual >= target.target_value);

    return {
      status: isDone ? 'target_achieved' : referenceDateStr < todayStr ? 'missed_deadline' : 'in_progress',
      actualAccumulated: actual ?? 0,
      targetValue: target.target_value,
      sessionsCompleted: isDone ? 1 : 0,
      targetSessions: 1,
      completionPercentage: isDone ? 100 : actual ? Math.min(Math.round((actual / target.target_value) * 100), 99) : 0,
      isExempt: false,
      periodLabel: 'Scheduled Weekday'
    };
  }

  // 2. N TIMES PER WEEK (e.g. 3 sessions / week)
  if (freq === 'n_times_per_week') {
    const targetSessions = config.target_count || target.target_value || 3;
    const { weekDates, weekEnd } = getWeekBoundaries(referenceDateStr, config.week_start_day ?? 1);

    let completedSessions = 0;
    let accumulatedValue = 0;

    weekDates.forEach((dStr) => {
      const log = logs.find((l) => l.task_id === task.id && l.user_id === target.user_id && l.date === dStr);
      if (log && log.actual_value !== null && log.actual_value > 0) {
        completedSessions++;
        accumulatedValue += log.actual_value;
      }
    });

    const pct = Math.min(Math.round((completedSessions / targetSessions) * 100), 100);
    const isExceeded = completedSessions > targetSessions;
    const isAchieved = completedSessions >= targetSessions;
    const isWeekOver = todayStr > weekEnd;

    let status: PeriodProgressResult['status'] = 'in_progress';
    if (isExceeded) status = 'target_exceeded';
    else if (isAchieved) status = 'target_achieved';
    else if (isWeekOver) status = 'missed_deadline';
    else if (completedSessions === 0) status = 'not_started';

    return {
      status,
      actualAccumulated: accumulatedValue,
      targetValue: targetSessions,
      sessionsCompleted: completedSessions,
      targetSessions,
      completionPercentage: pct,
      isExempt: false,
      periodLabel: `${completedSessions} / ${targetSessions} weekly sessions`
    };
  }

  // 3. WEEKLY QUANTITY (e.g. 10 hours or 50 pages / week)
  if (freq === 'weekly_quantity') {
    const { weekDates, weekEnd } = getWeekBoundaries(referenceDateStr, config.week_start_day ?? 1);
    let totalSum = 0;

    weekDates.forEach((dStr) => {
      const log = logs.find((l) => l.task_id === task.id && l.user_id === target.user_id && l.date === dStr);
      if (log && log.actual_value !== null) {
        totalSum += log.actual_value;
      }
    });

    const targetVal = target.target_value;
    const pct = targetVal > 0 ? Math.min(Math.round((totalSum / targetVal) * 100), 100) : 0;
    const isWeekOver = todayStr > weekEnd;

    let status: PeriodProgressResult['status'] = 'in_progress';
    if (totalSum > targetVal) status = 'target_exceeded';
    else if (totalSum >= targetVal) status = 'target_achieved';
    else if (isWeekOver) status = 'missed_deadline';
    else if (totalSum === 0) status = 'not_started';

    return {
      status,
      actualAccumulated: totalSum,
      targetValue: targetVal,
      sessionsCompleted: totalSum >= targetVal ? 1 : 0,
      targetSessions: 1,
      completionPercentage: pct,
      isExempt: false,
      periodLabel: `${totalSum} / ${targetVal} ${task.unit} this week`
    };
  }

  // 4. MONTHLY QUANTITY (e.g. 1 book / month, 300 pages / month)
  if (freq === 'monthly_quantity' || freq === 'n_times_per_month') {
    const { monthDates, monthEnd } = getMonthBoundaries(referenceDateStr);
    let totalSum = 0;
    let completedDays = 0;

    monthDates.forEach((dStr) => {
      const log = logs.find((l) => l.task_id === task.id && l.user_id === target.user_id && l.date === dStr);
      if (log && log.actual_value !== null && log.actual_value > 0) {
        totalSum += log.actual_value;
        completedDays++;
      }
    });

    const targetVal = target.target_value;
    const countOrSum = freq === 'n_times_per_month' ? completedDays : totalSum;
    const pct = targetVal > 0 ? Math.min(Math.round((countOrSum / targetVal) * 100), 100) : 0;
    const isMonthOver = todayStr > monthEnd;

    let status: PeriodProgressResult['status'] = 'in_progress';
    if (countOrSum >= targetVal) status = 'target_achieved';
    else if (isMonthOver) status = 'missed_deadline';
    else if (countOrSum === 0) status = 'not_started';

    return {
      status,
      actualAccumulated: countOrSum,
      targetValue: targetVal,
      sessionsCompleted: completedDays,
      targetSessions: Math.round(targetVal),
      completionPercentage: pct,
      isExempt: false,
      periodLabel: `${countOrSum} / ${targetVal} ${freq === 'n_times_per_month' ? 'times' : task.unit} this month`
    };
  }

  // 5. STANDARD DAILY
  const todayLog = logs.find((l) => l.task_id === task.id && l.user_id === target.user_id && l.date === referenceDateStr);
  const actual = todayLog?.actual_value ?? null;
  const isDone = todayLog?.is_completed || (actual !== null && actual >= target.target_value);

  return {
    status: isDone ? 'target_achieved' : referenceDateStr < todayStr ? 'missed_deadline' : 'in_progress',
    actualAccumulated: actual ?? 0,
    targetValue: target.target_value,
    sessionsCompleted: isDone ? 1 : 0,
    targetSessions: 1,
    completionPercentage: isDone ? 100 : actual ? Math.min(Math.round((actual / target.target_value) * 100), 99) : 0,
    isExempt: false,
    periodLabel: `${actual ?? 0} / ${target.target_value} ${task.unit} today`
  };
}
