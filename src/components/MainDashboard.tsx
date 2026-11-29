'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { calculateAchievementScore, resolveEffectiveTarget, calculateStreak } from '@/lib/scoring';
import {
  Flame,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trophy,
  TrendingUp,
  ArrowRight,
  ShieldAlert,
  Zap,
  Sparkles,
  Calendar,
  CalendarCheck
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

export const MainDashboard: React.FC = () => {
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

  const otherFriend = friends.find((f) => f.id !== currentUser.id) || friends[1];

  // Current day statistics for current user
  let scheduledCount = 0;
  let completedCount = 0;
  let partialCount = 0;
  let missedCount = 0;
  let totalScoreSum = 0;

  tasks.forEach((task) => {
    if (!task.is_active) return;
    scheduledCount++;

    const targetVal = resolveEffectiveTarget(targets, task.id, currentUser.id, selectedDate);
    const log = taskLogs.find(
      (l) => l.task_id === task.id && l.user_id === currentUser.id && l.date === selectedDate
    );
    const actualVal = log?.actual_value ?? null;
    const { score, isCompleted, isBlank } = calculateAchievementScore(task, targetVal, actualVal);

    totalScoreSum += score;
    if (isCompleted) {
      completedCount++;
    } else if (!isBlank && actualVal !== null && actualVal > 0) {
      partialCount++;
    } else {
      // If it's a past date or today with blank entry
      missedCount++;
    }
  });

  const dailyProductivityScore = scheduledCount > 0 ? Math.round(totalScoreSum / scheduledCount) : 0;

  // Streak calculations
  let maxActiveStreak = 0;
  let bestHabitTitle = 'None';
  let worstHabitTitle = 'None';
  let minScore = 999;
  let maxScore = -1;

  tasks.forEach((task) => {
    const { currentStreak } = calculateStreak(taskLogs, task.id, currentUser.id, selectedDate);
    if (currentStreak > maxActiveStreak) {
      maxActiveStreak = currentStreak;
      bestHabitTitle = task.title;
    }

    const targetVal = resolveEffectiveTarget(targets, task.id, currentUser.id, selectedDate);
    const log = taskLogs.find(
      (l) => l.task_id === task.id && l.user_id === currentUser.id && l.date === selectedDate
    );
    const actualVal = log?.actual_value ?? null;
    const { score } = calculateAchievementScore(task, targetVal, actualVal);

    if (score < minScore) {
      minScore = score;
      worstHabitTitle = task.title;
    }
    if (score > maxScore) {
      maxScore = score;
    }
  });

  // Calculate Friend 2's current day score for head-to-head comparison
  let friend2ScoreSum = 0;
  tasks.forEach((task) => {
    if (!task.is_active) return;
    const targetVal = resolveEffectiveTarget(targets, task.id, otherFriend.id, selectedDate);
    const log = taskLogs.find(
      (l) => l.task_id === task.id && l.user_id === otherFriend.id && l.date === selectedDate
    );
    const actualVal = log?.actual_value ?? null;
    const { score } = calculateAchievementScore(task, targetVal, actualVal);
    friend2ScoreSum += score;
  });
  const friend2Score = scheduledCount > 0 ? Math.round(friend2ScoreSum / scheduledCount) : 0;

  // Comparison Chart Data for all active habits
  const comparisonData = tasks.map((task) => {
    const tF1 = resolveEffectiveTarget(targets, task.id, currentUser.id, selectedDate);
    const logF1 = taskLogs.find((l) => l.task_id === task.id && l.user_id === currentUser.id && l.date === selectedDate);
    const actualF1 = logF1?.actual_value ?? null;
    const scoreF1 = calculateAchievementScore(task, tF1, actualF1).score;

    const tF2 = resolveEffectiveTarget(targets, task.id, otherFriend.id, selectedDate);
    const logF2 = taskLogs.find((l) => l.task_id === task.id && l.user_id === otherFriend.id && l.date === selectedDate);
    const actualF2 = logF2?.actual_value ?? null;
    const scoreF2 = calculateAchievementScore(task, tF2, actualF2).score;

    return {
      habit: task.title,
      [currentUser.full_name.split(' ')[0]]: scoreF1,
      [otherFriend.full_name.split(' ')[0]]: scoreF2
    };
  });

  const dailyWinner =
    dailyProductivityScore > friend2Score
      ? currentUser.full_name
      : friend2Score > dailyProductivityScore
      ? otherFriend.full_name
      : 'Tied Consistency!';

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Greeting & Motivation Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900/80 border border-indigo-500/30 p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>SahaSiddhi Shared Mission • Daily Focus</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              Namaste, {currentUser.full_name}!
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              &quot;We are two individuals with one shared mission: to become better versions of ourselves every single day.&quot;
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-200 outline-none cursor-pointer"
              />
            </div>
            <div className="w-[1px] h-6 bg-slate-800" />
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500 animate-pulse" />
              <div className="text-right">
                <span className="text-xs font-bold text-amber-400 leading-none">{maxActiveStreak} Days</span>
                <p className="text-[10px] text-slate-400">Best Active Streak</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Productivity Score */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Productivity Score</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{dailyProductivityScore}%</span>
            <span className="text-xs text-slate-400">weighted achievement</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${dailyProductivityScore}%` }}
            />
          </div>
        </div>

        {/* Completed vs Scheduled */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Habit Completion</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-400">{completedCount}</span>
            <span className="text-xs text-slate-400">/ {scheduledCount} habits completed</span>
          </div>
          <p className="text-[11px] text-slate-400">
            {partialCount} partial • {missedCount} pending/missed
          </p>
        </div>

        {/* Head-to-Head Daily Winner */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Daily Winner</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="my-3 flex items-center gap-2">
            <span className="text-lg font-bold text-amber-300 truncate">{dailyWinner}</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>You: {dailyProductivityScore}%</span>
            <span>{otherFriend.full_name.split(' ')[0]}: {friend2Score}%</span>
          </div>
        </div>

        {/* Habit Requiring Improvement */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Focus Area</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="my-3">
            <p className="text-sm font-semibold text-rose-300 truncate">{worstHabitTitle}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Lowest achievement today</p>
          </div>
          <button
            onClick={() => setActiveTab('daily-tracker')}
            className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
          >
            Update now <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Comparison Chart: Friend 1 vs Friend 2 on Today's Habits */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              Head-to-Head Habit Consistency ({selectedDate})
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Mutual comparison for healthy accountability between {currentUser.full_name} and {otherFriend.full_name}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('competition')}
            className="text-xs px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/30 border border-indigo-500/30 font-medium transition-all"
          >
            Full Competition Board
          </button>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="habit" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} unit="%" tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  fontSize: '12px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey={currentUser.full_name.split(' ')[0]} fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey={otherFriend.full_name.split(' ')[0]} fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Action Dock */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveTab('daily-tracker')}
          className="p-4 rounded-xl bg-slate-900/40 hover:bg-slate-800/80 border border-slate-800 text-left transition-all group"
        >
          <CalendarCheck className="w-5 h-5 text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
          <h4 className="text-sm font-semibold text-slate-200">Log Daily Habits</h4>
          <p className="text-[11px] text-slate-400">Quick 5-minute update</p>
        </button>

        <button
          onClick={() => setActiveTab('todos')}
          className="p-4 rounded-xl bg-slate-900/40 hover:bg-slate-800/80 border border-slate-800 text-left transition-all group"
        >
          <Clock className="w-5 h-5 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
          <h4 className="text-sm font-semibold text-slate-200">Daily To-Do Planner</h4>
          <p className="text-[11px] text-slate-400">Manage tasks & deadlines</p>
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className="p-4 rounded-xl bg-slate-900/40 hover:bg-slate-800/80 border border-slate-800 text-left transition-all group"
        >
          <Calendar className="w-5 h-5 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
          <h4 className="text-sm font-semibold text-slate-200">Year Heatmap</h4>
          <p className="text-[11px] text-slate-400">Consistency activity grid</p>
        </button>

        <button
          onClick={() => setActiveTab('task-ownership')}
          className="p-4 rounded-xl bg-slate-900/40 hover:bg-slate-800/80 border border-slate-800 text-left transition-all group"
        >
          <ShieldAlert className="w-5 h-5 text-violet-400 mb-2 group-hover:scale-110 transition-transform" />
          <h4 className="text-sm font-semibold text-slate-200">Task Owner Analytics</h4>
          <p className="text-[11px] text-slate-400">Accountability oversight</p>
        </button>
      </div>
    </div>
  );
};
