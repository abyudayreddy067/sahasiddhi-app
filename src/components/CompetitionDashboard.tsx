'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, calculateAchievementScore, calculateStreak } from '@/lib/scoring';
import {
  Trophy,
  Award,
  Flame,
  TrendingUp,
  Sparkles,
  Users,
  Target,
  Medal
} from 'lucide-react';

export const CompetitionDashboard: React.FC = () => {
  const { currentUser, friends, tasks, targets, taskLogs, selectedDate } = useApp();
  const otherFriend = friends.find((f) => f.id !== currentUser.id) || friends[1];

  // Calculate consistency over past 7 days and 30 days
  const evaluateUserRange = (userId: string, daysBack: number) => {
    let totalScore = 0;
    let totalSlots = 0;
    const ref = new Date();

    for (let i = 0; i < daysBack; i++) {
      const d = new Date(ref);
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];

      tasks.forEach((task) => {
        if (!task.is_active) return;
        totalSlots++;
        const targetVal = resolveEffectiveTarget(targets, task.id, userId, dStr);
        const log = taskLogs.find((l) => l.task_id === task.id && l.user_id === userId && l.date === dStr);
        const actualVal = log?.actual_value ?? null;
        const { score } = calculateAchievementScore(task, targetVal, actualVal);
        totalScore += score;
      });
    }

    return totalSlots > 0 ? Math.round(totalScore / totalSlots) : 0;
  };

  const f1WeekScore = evaluateUserRange(friends[0].id, 7);
  const f2WeekScore = evaluateUserRange(friends[1].id, 7);

  const f1MonthScore = evaluateUserRange(friends[0].id, 30);
  const f2MonthScore = evaluateUserRange(friends[1].id, 30);

  // Best active streaks
  let f1BestStreak = 0;
  let f2BestStreak = 0;
  tasks.forEach((t) => {
    const s1 = calculateStreak(taskLogs, t.id, friends[0].id, selectedDate).currentStreak;
    const s2 = calculateStreak(taskLogs, t.id, friends[1].id, selectedDate).currentStreak;
    if (s1 > f1BestStreak) f1BestStreak = s1;
    if (s2 > f2BestStreak) f2BestStreak = s2;
  });

  const weeklyWinner =
    f1WeekScore > f2WeekScore
      ? friends[0].full_name
      : f2WeekScore > f1WeekScore
      ? friends[1].full_name
      : 'Joint Champions!';

  const monthlyWinner =
    f1MonthScore > f2MonthScore
      ? friends[0].full_name
      : f2MonthScore > f1MonthScore
      ? friends[1].full_name
      : 'Joint Champions!';

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 border border-amber-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
          <Trophy className="w-4 h-4" />
          <span>Growth Accountability & Friendly Competition</span>
        </div>
        <h2 className="text-xl font-bold text-white">The Consistency Podium</h2>
        <p className="text-xs text-slate-300 mt-1 max-w-2xl">
          Designed for positive peer elevation, not destructive comparison. We celebrate daily discipline, consistency milestones, and habit streaks.
        </p>
      </div>

      {/* Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 7-Day Consistency Champion */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Weekly Champion</span>
            <Medal className="w-5 h-5 text-amber-400" />
          </div>
          <div className="my-4">
            <h3 className="text-xl font-bold text-amber-300">{weeklyWinner}</h3>
            <p className="text-xs text-slate-400 mt-1">Highest 7-day weighted completion</p>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-300 pt-3 border-t border-slate-800">
            <span>{friends[0].full_name.split(' ')[0]}: {f1WeekScore}%</span>
            <span>{friends[1].full_name.split(' ')[0]}: {f2WeekScore}%</span>
          </div>
        </div>

        {/* 30-Day Monthly Titan */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Consistency</span>
            <Trophy className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="my-4">
            <h3 className="text-xl font-bold text-indigo-300">{monthlyWinner}</h3>
            <p className="text-xs text-slate-400 mt-1">30-day endurance and discipline</p>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-300 pt-3 border-t border-slate-800">
            <span>{friends[0].full_name.split(' ')[0]}: {f1MonthScore}%</span>
            <span>{friends[1].full_name.split(' ')[0]}: {f2MonthScore}%</span>
          </div>
        </div>

        {/* Streak Master */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Streak Leader</span>
            <Flame className="w-5 h-5 text-rose-500 animate-pulse" />
          </div>
          <div className="my-4">
            <h3 className="text-xl font-bold text-rose-400">
              {f1BestStreak >= f2BestStreak ? `${friends[0].full_name} (${f1BestStreak}d)` : `${friends[1].full_name} (${f2BestStreak}d)`}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Unbroken chain of daily completions</p>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-300 pt-3 border-t border-slate-800">
            <span>{friends[0].full_name.split(' ')[0]}: {f1BestStreak} days</span>
            <span>{friends[1].full_name.split(' ')[0]}: {f2BestStreak} days</span>
          </div>
        </div>
      </div>

      {/* Scoring Philosophy & Safeguards */}
      <div className="p-6 rounded-2xl bg-slate-950/40 border border-slate-800 space-y-3">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" /> Scoring Engine Standards
        </h4>
        <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
          <li><strong>Higher-is-better:</strong> Scored proportionally up to 100% of target (capped to prevent toxic overworking).</li>
          <li><strong>Lower-is-better:</strong> Full 100% score as long as usage remains within the maximum ceiling, penalizing excessive usage.</li>
          <li><strong>Future Dates & Unscheduled Tasks:</strong> Never penalized or counted as missed days.</li>
        </ul>
      </div>
    </div>
  );
};
