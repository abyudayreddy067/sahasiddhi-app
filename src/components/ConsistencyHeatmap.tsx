'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, calculateAchievementScore } from '@/lib/scoring';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  Flame,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';

export const ConsistencyHeatmap: React.FC = () => {
  const {
    currentUser,
    friends,
    tasks,
    targets,
    taskLogs,
    selectedDate,
    setSelectedDate,
    setActiveTab
  } = useApp();

  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [filterTaskId, setFilterTaskId] = useState<string>('all');
  const [filterUserId, setFilterUserId] = useState<string>(currentUser.id);

  // Generate all 365/366 days for the selected year
  const getDaysInYear = (year: number) => {
    const days: { dateStr: string; month: number; day: number; weekday: number }[] = [];
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    const monthsDays = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    for (let m = 0; m < 12; m++) {
      const daysCount = monthsDays[m];
      for (let d = 1; d <= daysCount; d++) {
        const dObj = new Date(year, m, d);
        const mStr = String(m + 1).padStart(2, '0');
        const dStr = String(d).padStart(2, '0');
        days.push({
          dateStr: `${year}-${mStr}-${dStr}`,
          month: m,
          day: d,
          weekday: dObj.getDay()
        });
      }
    }
    return days;
  };

  const yearDays = getDaysInYear(selectedYear);
  const todayStr = new Date().toISOString().split('T')[0];

  // Evaluate performance status for a given day
  const getDayStatus = (dateStr: string) => {
    const isFuture = dateStr > todayStr;
    if (isFuture) return 'future';

    const relevantTasks = filterTaskId === 'all' ? tasks.filter((t) => t.is_active) : tasks.filter((t) => t.id === filterTaskId);
    if (relevantTasks.length === 0) return 'unscheduled';

    let totalScore = 0;
    let loggedCount = 0;

    relevantTasks.forEach((task) => {
      const targetVal = resolveEffectiveTarget(targets, task.id, filterUserId, dateStr);
      const log = taskLogs.find((l) => l.task_id === task.id && l.user_id === filterUserId && l.date === dateStr);
      const actualVal = log?.actual_value ?? null;
      const { score, isBlank } = calculateAchievementScore(task, targetVal, actualVal);

      if (!isBlank) loggedCount++;
      totalScore += score;
    });

    if (loggedCount === 0) return 'unrecorded';
    const avgScore = totalScore / relevantTasks.length;

    if (avgScore >= 80) return 'completed'; // Green
    if (avgScore >= 40) return 'partial';   // Yellow
    return 'missed';                         // Red
  };

  const getColorClass = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-500 hover:ring-2 hover:ring-emerald-300';
      case 'partial':
        return 'bg-amber-500 hover:ring-2 hover:ring-amber-300';
      case 'missed':
        return 'bg-rose-500/80 hover:ring-2 hover:ring-rose-300';
      case 'unrecorded':
        return 'bg-slate-800 hover:bg-slate-700';
      case 'future':
        return 'bg-slate-900 border border-slate-800/80';
      default:
        return 'bg-slate-800';
    }
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Controls & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedYear((prev) => prev - 1)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-base font-bold text-white px-2">{selectedYear}</span>
            <button
              onClick={() => setSelectedYear((prev) => prev + 1)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* User selector */}
          <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
            <span className="text-xs text-slate-400 font-medium">Friend:</span>
            <select
              value={filterUserId}
              onChange={(e) => setFilterUserId(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 font-semibold outline-none"
            >
              {friends.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.full_name} {f.id === currentUser.id ? '(You)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Habit Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Habit:</span>
            <select
              value={filterTaskId}
              onChange={(e) => setFilterTaskId(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 font-semibold outline-none"
            >
              <option value="all">All Shared Habits</option>
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-emerald-500" /> Completed (≥80%)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-amber-500" /> Partial (40-79%)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-rose-500" /> Missed (&lt;40%)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-slate-800" /> Unrecorded
          </div>
        </div>
      </div>

      {/* Heatmap Grid Calendar */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            GitHub-Style Full Year Consistency Grid
          </h3>
          <span className="text-xs text-slate-400">Click any date block to jump to that day&apos;s habit tracker</span>
        </div>

        {/* Months Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {monthNames.map((mName, mIdx) => {
            const mDays = yearDays.filter((d) => d.month === mIdx);
            return (
              <div key={mName} className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3">
                <div className="text-xs font-bold text-slate-300 mb-2">{mName}</div>
                <div className="grid grid-cols-7 gap-1">
                  {/* Empty spacer for start weekday */}
                  {Array.from({ length: mDays[0].weekday }).map((_, i) => (
                    <div key={`empty_${i}`} className="w-4 h-4" />
                  ))}

                  {mDays.map((d) => {
                    const status = getDayStatus(d.dateStr);
                    const isSelected = d.dateStr === selectedDate;
                    return (
                      <button
                        key={d.dateStr}
                        onClick={() => {
                          setSelectedDate(d.dateStr);
                          setActiveTab('daily-tracker');
                        }}
                        title={`${d.dateStr}: ${status}`}
                        className={`w-4 h-4 rounded-sm transition-all ${getColorClass(status)} ${
                          isSelected ? 'ring-2 ring-white scale-110' : ''
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
