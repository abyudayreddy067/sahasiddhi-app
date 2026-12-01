'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, evaluateFrequencyProgress, getWeekBoundaries, getMonthBoundaries } from '@/lib/frequencyScoring';
import {
  BarChart3,
  TrendingUp,
  Users,
  CheckCircle2,
  Calendar,
  Layers,
  Inbox,
  UserCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export const DedicatedStatisticsView: React.FC = () => {
  const { friends, tasks, targets, taskLogs, exceptions, selectedDate, todos } = useApp();

  const [activeTabMode, setActiveTabMode] = useState<'combined' | 'individual'>('combined');
  const [filterUser, setFilterUser] = useState<string>(friends[0].id);

  const nitish = friends[0];
  const abyuday = friends[1];
  const activeTasks = tasks.filter((t) => t.is_active);

  const todayStr = new Date().toISOString().split('T')[0];
  const { weekDates } = getWeekBoundaries(selectedDate, 1);
  const { monthDates } = getMonthBoundaries(selectedDate);

  // Helper for computing single user stats
  const computeUserStats = (userId: string) => {
    // 1. Daily
    let dScheduled = 0;
    let dCompleted = 0;
    activeTasks.forEach((t) => {
      const tgt = resolveEffectiveTarget(targets, t.id, userId, selectedDate);
      if (!tgt) return;
      const p = evaluateFrequencyProgress(t, tgt, taskLogs, exceptions, selectedDate);
      if (p.status !== 'not_scheduled') {
        dScheduled++;
        const log = taskLogs.find((l) => l.task_id === t.id && l.user_id === userId && l.date === selectedDate);
        if (log?.is_completed || p.status === 'target_achieved') dCompleted++;
      }
    });

    // 2. Weekly
    let wScheduled = 0;
    let wCompleted = 0;
    weekDates.forEach((dStr) => {
      activeTasks.forEach((t) => {
        const tgt = resolveEffectiveTarget(targets, t.id, userId, dStr);
        if (!tgt) return;
        const p = evaluateFrequencyProgress(t, tgt, taskLogs, exceptions, dStr);
        if (p.status !== 'not_scheduled') {
          wScheduled++;
          const log = taskLogs.find((l) => l.task_id === t.id && l.user_id === userId && l.date === dStr);
          if (log?.is_completed || p.status === 'target_achieved') wCompleted++;
        }
      });
    });

    // 3. Monthly & Missed
    let mScheduled = 0;
    let mCompleted = 0;
    let mMissed = 0;
    monthDates.forEach((dStr) => {
      activeTasks.forEach((t) => {
        const tgt = resolveEffectiveTarget(targets, t.id, userId, dStr);
        if (!tgt) return;
        const p = evaluateFrequencyProgress(t, tgt, taskLogs, exceptions, dStr);
        if (p.status !== 'not_scheduled') {
          mScheduled++;
          const log = taskLogs.find((l) => l.task_id === t.id && l.user_id === userId && l.date === dStr);
          if (log?.is_completed || p.status === 'target_achieved') {
            mCompleted++;
          } else if (dStr < todayStr) {
            mMissed++;
          }
        }
      });
    });

    // 4. Include Planner Todos assigned to userId
    const userTodos = todos.filter((t) => t.assigned_to?.includes(userId) || t.created_by === userId);
    const isTodoDoneOn = (t: any, dStr: string) => {
      const assignees = t.assigned_to && t.assigned_to.length > 0 ? t.assigned_to : [t.created_by];
      if (t.recurrence === 'daily_recurring') {
        if (t.completed_dates_by_user) return (t.completed_dates_by_user[userId] || []).includes(dStr);
        return assignees.length === 1 && (t.completed_dates?.includes(dStr) || false);
      }
      if (t.completed_by) return t.completed_by[userId] === true;
      return assignees.length === 1 && t.status === 'completed';
    };

    userTodos.forEach((t) => {
      if (t.recurrence === 'daily_recurring' || t.due_date === selectedDate || !t.due_date) {
        dScheduled++;
        if (isTodoDoneOn(t, selectedDate)) dCompleted++;
      }
    });

    weekDates.forEach((dStr) => {
      userTodos.forEach((t) => {
        if (t.recurrence === 'daily_recurring' || t.due_date === dStr) {
          wScheduled++;
          if (isTodoDoneOn(t, dStr)) wCompleted++;
        }
      });
    });

    monthDates.forEach((dStr) => {
      userTodos.forEach((t) => {
        if (t.recurrence === 'daily_recurring' || t.due_date === dStr) {
          mScheduled++;
          if (isTodoDoneOn(t, dStr)) {
            mCompleted++;
          } else if (dStr < todayStr) {
            mMissed++;
          }
        }
      });
    });

    return {
      dailyPct: dScheduled > 0 ? Math.round((dCompleted / dScheduled) * 100) : 0,
      dCompleted,
      dScheduled,
      weeklyPct: wScheduled > 0 ? Math.round((wCompleted / wScheduled) * 100) : 0,
      wCompleted,
      wScheduled,
      monthlyPct: mScheduled > 0 ? Math.round((mCompleted / mScheduled) * 100) : 0,
      mCompleted,
      mScheduled,
      mMissed
    };
  };

  const nitishStats = computeUserStats(nitish.id);
  const abyudayStats = computeUserStats(abyuday.id);

  // Combined Combined Statistics for Common / Shared Tasks
  const combinedDailyScheduled = nitishStats.dScheduled + abyudayStats.dScheduled;
  const combinedDailyCompleted = nitishStats.dCompleted + abyudayStats.dCompleted;
  const combinedDailyRate = combinedDailyScheduled > 0 ? Math.round((combinedDailyCompleted / combinedDailyScheduled) * 100) : 0;

  const combinedWeeklyScheduled = nitishStats.wScheduled + abyudayStats.wScheduled;
  const combinedWeeklyCompleted = nitishStats.wCompleted + abyudayStats.wCompleted;
  const combinedWeeklyRate = combinedWeeklyScheduled > 0 ? Math.round((combinedWeeklyCompleted / combinedWeeklyScheduled) * 100) : 0;

  const combinedMonthlyScheduled = nitishStats.mScheduled + abyudayStats.mScheduled;
  const combinedMonthlyCompleted = nitishStats.mCompleted + abyudayStats.mCompleted;
  const combinedMonthlyRate = combinedMonthlyScheduled > 0 ? Math.round((combinedMonthlyCompleted / combinedMonthlyScheduled) * 100) : 0;

  // Common Tasks List (Where both friends have scheduled targets)
  const commonTasks = activeTasks.filter((t) => {
    const tgtF1 = resolveEffectiveTarget(targets, t.id, nitish.id, selectedDate);
    const tgtF2 = resolveEffectiveTarget(targets, t.id, abyuday.id, selectedDate);
    return Boolean(tgtF1 && tgtF2);
  });

  const hasCommonTasks = commonTasks.length > 0;

  // Comparison Data for Common Tasks
  const comparisonData = (hasCommonTasks ? commonTasks : activeTasks).map((t) => {
    const tgtF1 = resolveEffectiveTarget(targets, t.id, nitish.id, selectedDate);
    const pF1 = tgtF1 ? evaluateFrequencyProgress(t, tgtF1, taskLogs, exceptions, selectedDate).completionPercentage : 0;

    const tgtF2 = resolveEffectiveTarget(targets, t.id, abyuday.id, selectedDate);
    const pF2 = tgtF2 ? evaluateFrequencyProgress(t, tgtF2, taskLogs, exceptions, selectedDate).completionPercentage : 0;

    const logF1 = taskLogs.find((l) => l.task_id === t.id && l.user_id === nitish.id && l.date === selectedDate);
    const logF2 = taskLogs.find((l) => l.task_id === t.id && l.user_id === abyuday.id && l.date === selectedDate);

    const bothDone = (logF1?.is_completed ?? false) && (logF2?.is_completed ?? false);
    const avgScore = Math.round((pF1 + pF2) / 2);

    return {
      task: t.title,
      Combined: avgScore,
      Nitish: pF1,
      Abyuday: pF2,
      bothDone,
      unit: t.unit
    };
  });

  const activeStats = filterUser === nitish.id ? nitishStats : abyudayStats;

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <BarChart3 className="w-4 h-4" />
              <span>Statistics Hub</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              {activeTabMode === 'combined'
                ? 'Combined Statistics for Common Tasks'
                : `Individual Statistics: ${friends.find((f) => f.id === filterUser)?.full_name}`}
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-0.5">
              {activeTabMode === 'combined'
                ? 'Aggregated mutual performance on shared habits and responsibilities.'
                : 'Dedicated personal completion rates and individual consistency history.'}
            </p>
          </div>

          {/* Toggle between Combined & Individual Views */}
          <div className="flex items-center p-1 bg-[#FAF8F5] border border-[#E8E2D5] rounded-2xl shadow-2xs">
            <button
              onClick={() => setActiveTabMode('combined')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTabMode === 'combined'
                  ? 'bg-[#C2820C] text-white shadow-2xs'
                  : 'text-[#78716C] hover:text-[#2B2521]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Combined Common Stats</span>
            </button>
            <button
              onClick={() => setActiveTabMode('individual')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTabMode === 'individual'
                  ? 'bg-[#C2820C] text-white shadow-2xs'
                  : 'text-[#78716C] hover:text-[#2B2521]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Separate Individual Stats</span>
            </button>
          </div>
        </div>

        {/* Profile Switcher for Individual mode */}
        {activeTabMode === 'individual' && (
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[#E8E2D5]">
            <span className="text-xs font-semibold text-[#78716C]">Select Profile:</span>
            <select
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              className="bg-white border border-[#E8E2D5] rounded-xl px-3 py-1.5 text-xs font-bold text-[#2B2521] outline-none shadow-2xs"
            >
              {friends.map((f) => (
                <option key={f.id} value={f.id}>{f.full_name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* KPI CARDS: COMBINED OR INDIVIDUAL */}
      {activeTabMode === 'combined' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm">
            <span className="text-[11px] font-bold text-[#A16207] uppercase">Combined Daily Rate</span>
            <p className="text-2xl font-serif font-black text-[#2B2521] mt-1">{combinedDailyRate}%</p>
            <span className="text-[11px] text-[#78716C]">
              {combinedDailyCompleted} / {combinedDailyScheduled} total daily checkoffs
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm">
            <span className="text-[11px] font-bold text-[#C2820C] uppercase">Combined Weekly Rate</span>
            <p className="text-2xl font-serif font-black text-[#C2820C] mt-1">{combinedWeeklyRate}%</p>
            <span className="text-[11px] text-[#78716C]">
              {combinedWeeklyCompleted} / {combinedWeeklyScheduled} across both friends
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm">
            <span className="text-[11px] font-bold text-[#15803D] uppercase">Combined Monthly Rate</span>
            <p className="text-2xl font-serif font-black text-[#15803D] mt-1">{combinedMonthlyRate}%</p>
            <span className="text-[11px] text-[#78716C]">
              {combinedMonthlyCompleted} total completed this month
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm">
            <span className="text-[11px] font-bold text-[#2B2521] uppercase">Common Active Tasks</span>
            <p className="text-2xl font-serif font-black text-[#2B2521] mt-1">{commonTasks.length}</p>
            <span className="text-[11px] text-[#78716C]">
              {hasCommonTasks ? 'Both friends participating' : 'No common tasks yet'}
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm">
            <span className="text-[11px] font-bold text-[#78716C] uppercase">Daily Rate</span>
            <p className="text-2xl font-serif font-black text-[#2B2521] mt-1">{activeStats.dailyPct}%</p>
            <span className="text-[11px] text-[#78716C]">{activeStats.dCompleted} / {activeStats.dScheduled} today</span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm">
            <span className="text-[11px] font-bold text-[#78716C] uppercase">Weekly Rate</span>
            <p className="text-2xl font-serif font-black text-[#C2820C] mt-1">{activeStats.weeklyPct}%</p>
            <span className="text-[11px] text-[#78716C]">{activeStats.wCompleted} completed this week</span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm">
            <span className="text-[11px] font-bold text-[#78716C] uppercase">Monthly Rate</span>
            <p className="text-2xl font-serif font-black text-[#15803D] mt-1">{activeStats.monthlyPct}%</p>
            <span className="text-[11px] text-[#78716C]">{activeStats.mCompleted} total month tasks</span>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-[#E8E2D5] shadow-sm">
            <span className="text-[11px] font-bold text-[#78716C] uppercase">Missed Past Targets</span>
            <p className="text-2xl font-serif font-black text-[#C2410C] mt-1">{activeStats.mMissed}</p>
            <span className="text-[11px] text-[#78716C]">Excludes unscheduled rest days</span>
          </div>
        </div>
      )}

      {/* COMBINED COMMON TASKS PERFORMANCE LIST */}
      {activeTabMode === 'combined' && (
        <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E2D5] pb-3">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#C2820C]" />
              Common Task Status Breakdown ({selectedDate})
            </h3>
            <span className="text-xs text-[#78716C]">
              {commonTasks.length} common tasks mapped
            </span>
          </div>

          {!hasCommonTasks ? (
            <div className="py-12 text-center text-[#78716C] text-xs">
              <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No common tasks scheduled for both friends yet. Head can add shared habits with targets for both friends.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {comparisonData.map((item) => (
                <div
                  key={item.task}
                  className="p-4 rounded-2xl border border-[#E8E2D5] bg-[#FAF8F5] flex items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="font-serif font-semibold text-sm text-[#2B2521]">{item.task}</h4>
                    <div className="flex items-center gap-3 text-xs text-[#78716C] mt-1">
                      <span>Nitish: <strong className="text-[#C2820C]">{item.Nitish}%</strong></span>
                      <span>•</span>
                      <span>Abyuday: <strong className="text-[#15803D]">{item.Abyuday}%</strong></span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      item.bothDone
                        ? 'bg-[#EBF5ED] text-[#15803D] border border-[#B7E4BE]'
                        : 'bg-[#FDF7E7] text-[#9A6700] border border-[#F3DE9A]'
                    }`}>
                      {item.bothDone ? 'Both Done ✓' : `Combined: ${item.Combined}%`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COMPARISON CHART */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm">
        <h3 className="text-sm font-serif font-bold text-[#2B2521] mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#C2820C]" />
          {activeTabMode === 'combined'
            ? `Combined vs. Individual Comparison on Common Tasks (${selectedDate})`
            : `Task-by-Task Consistency for ${friends.find((f) => f.id === filterUser)?.full_name} (${selectedDate})`}
        </h3>

        {comparisonData.length === 0 ? (
          <div className="py-12 text-center text-[#78716C] text-xs">
            <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No tasks recorded yet in the database.
          </div>
        ) : (
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D5" opacity={0.6} />
                <XAxis dataKey="task" stroke="#78716C" fontSize={11} tickLine={false} />
                <YAxis stroke="#78716C" fontSize={11} domain={[0, 100]} unit="%" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#DFD7C7',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                {activeTabMode === 'combined' && (
                  <Bar dataKey="Combined" fill="#2B2521" radius={[4, 4, 0, 0]} />
                )}
                <Bar dataKey="Nitish" fill="#C2820C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Abyuday" fill="#15803D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
