'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { getWeekBoundaries, resolveEffectiveTarget, evaluateFrequencyProgress } from '@/lib/frequencyScoring';
import {
  Calendar,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Users
} from 'lucide-react';

export const WeeklyReviewView: React.FC = () => {
  const { friends, tasks, targets, taskLogs, exceptions, selectedDate } = useApp();

  const { weekStart, weekEnd } = getWeekBoundaries(selectedDate, 1);
  const activeTasks = tasks.filter((t) => t.is_active);

  const calculateUserWeek = (userId: string) => {
    let commitmentsTotal = 0;
    let commitmentsMet = 0;
    let strongestHabit = 'None yet';
    let weakestHabit = 'None yet';
    let maxPct = -1;
    let minPct = 999;

    activeTasks.forEach((task) => {
      const target = resolveEffectiveTarget(targets, task.id, userId, selectedDate);
      if (!target) return;

      const progress = evaluateFrequencyProgress(task, target, taskLogs, exceptions, selectedDate);
      if (progress.status !== 'not_scheduled') {
        commitmentsTotal++;
        if (progress.status === 'target_achieved' || progress.status === 'target_exceeded') {
          commitmentsMet++;
        }
        if (progress.completionPercentage > maxPct) {
          maxPct = progress.completionPercentage;
          strongestHabit = task.title;
        }
        if (progress.completionPercentage < minPct) {
          minPct = progress.completionPercentage;
          weakestHabit = task.title;
        }
      }
    });

    const completionRate = commitmentsTotal > 0 ? Math.round((commitmentsMet / commitmentsTotal) * 100) : 0;
    return { commitmentsTotal, commitmentsMet, completionRate, strongestHabit, weakestHabit };
  };

  const nitishStats = calculateUserWeek(friends[0].id);
  const abyudayStats = calculateUserWeek(friends[1].id);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-white  border border-slate-200/80  rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600  uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>Weekly Accountability &amp; Review Cycle</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 ">
              Weekly Performance Review
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Week of {weekStart} to {weekEnd} (Monday to Sunday cycle)
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100  text-xs font-semibold text-slate-700 ">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>Cycle: {weekStart} → {weekEnd}</span>
          </div>
        </div>
      </div>

      {/* Dual Column Friend Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Nitish Card */}
        <div className="bg-white  border border-slate-200/80  rounded-3xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100  pb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs"
                style={{ backgroundColor: friends[0].accent_color }}
              >
                {friends[0].full_name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 ">{friends[0].full_name}</h3>
                <span className="text-xs text-slate-500">Weekly Summary</span>
              </div>
            </div>
            <span className="text-xl font-black text-blue-600">{nitishStats.completionRate}%</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-50  p-3 rounded-xl border border-slate-200/60 ">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Commitments Met</span>
              <p className="text-lg font-extrabold text-slate-900  mt-1">
                {nitishStats.commitmentsMet} / {nitishStats.commitmentsTotal}
              </p>
            </div>
            <div className="bg-slate-50  p-3 rounded-xl border border-slate-200/60 ">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Strongest Habit</span>
              <p className="text-sm font-bold text-emerald-600 mt-1 truncate">{nitishStats.strongestHabit}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/50  border border-blue-200/60  text-xs text-blue-700 ">
            <strong>Coach Note:</strong> Focus habit for next week: <em>{nitishStats.weakestHabit}</em>.
          </div>
        </div>

        {/* Abyuday Card */}
        <div className="bg-white  border border-slate-200/80  rounded-3xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100  pb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs"
                style={{ backgroundColor: friends[1].accent_color }}
              >
                {friends[1].full_name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 ">{friends[1].full_name}</h3>
                <span className="text-xs text-slate-500">Weekly Summary</span>
              </div>
            </div>
            <span className="text-xl font-black text-emerald-600">{abyudayStats.completionRate}%</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-50  p-3 rounded-xl border border-slate-200/60 ">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Commitments Met</span>
              <p className="text-lg font-extrabold text-slate-900  mt-1">
                {abyudayStats.commitmentsMet} / {abyudayStats.commitmentsTotal}
              </p>
            </div>
            <div className="bg-slate-50  p-3 rounded-xl border border-slate-200/60 ">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Strongest Habit</span>
              <p className="text-sm font-bold text-emerald-600 mt-1 truncate">{abyudayStats.strongestHabit}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/50  border border-emerald-200/60  text-xs text-emerald-700 ">
            <strong>Coach Note:</strong> Focus habit for next week: <em>{abyudayStats.weakestHabit}</em>.
          </div>
        </div>
      </div>
    </div>
  );
};
