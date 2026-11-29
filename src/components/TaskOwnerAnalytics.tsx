'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, calculateAchievementScore, calculateStreak } from '@/lib/scoring';
import {
  ShieldCheck,
  TrendingUp,
  Award,
  Users,
  CheckCircle2,
  Calendar,
  Lock,
  ArrowUpRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export const TaskOwnerAnalytics: React.FC = () => {
  const { currentUser, friends, tasks, targets, taskLogs, selectedDate } = useApp();
  const [selectedTaskId, setSelectedTaskId] = useState<string>(tasks[0]?.id || '');

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || tasks[0];
  const owner = friends.find((f) => f.id === selectedTask?.owner_id);
  const isCurrentUserOwner = selectedTask?.owner_id === currentUser.id;

  // Prepare line chart history for the past 14 days for both friends
  const historyData = [];
  const refDate = new Date();

  for (let i = 13; i >= 0; i--) {
    const d = new Date(refDate);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    const tF1 = resolveEffectiveTarget(targets, selectedTask.id, friends[0].id, dateStr);
    const logF1 = taskLogs.find((l) => l.task_id === selectedTask.id && l.user_id === friends[0].id && l.date === dateStr);
    const actualF1 = logF1?.actual_value ?? null;
    const scoreF1 = calculateAchievementScore(selectedTask, tF1, actualF1).score;

    const tF2 = resolveEffectiveTarget(targets, selectedTask.id, friends[1].id, dateStr);
    const logF2 = taskLogs.find((l) => l.task_id === selectedTask.id && l.user_id === friends[1].id && l.date === dateStr);
    const actualF2 = logF2?.actual_value ?? null;
    const scoreF2 = calculateAchievementScore(selectedTask, tF2, actualF2).score;

    historyData.push({
      date: dateStr.slice(5),
      [friends[0].full_name.split(' ')[0]]: scoreF1,
      [friends[1].full_name.split(' ')[0]]: scoreF2
    });
  }

  // Summary statistics for Friend 1
  const streakF1 = calculateStreak(taskLogs, selectedTask.id, friends[0].id, selectedDate);
  const streakF2 = calculateStreak(taskLogs, selectedTask.id, friends[1].id, selectedDate);

  const calculateUserSummary = (userId: string) => {
    let totalActual = 0;
    let completedDays = 0;
    let totalLoggedDays = 0;

    taskLogs
      .filter((l) => l.task_id === selectedTask.id && l.user_id === userId)
      .forEach((log) => {
        if (log.actual_value !== null) {
          totalActual += log.actual_value;
          totalLoggedDays++;
        }
        if (log.is_completed) completedDays++;
      });

    const avgActual = totalLoggedDays > 0 ? (totalActual / totalLoggedDays).toFixed(1) : '0';
    return { totalActual: totalActual.toFixed(1), avgActual, completedDays };
  };

  const sumF1 = calculateUserSummary(friends[0].id);
  const sumF2 = calculateUserSummary(friends[1].id);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header and Task Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Task Owner Oversight & Accountability Dashboard</span>
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <span>{selectedTask?.title}</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-normal">
              Owner: {owner?.full_name} {isCurrentUserOwner ? '(You)' : ''}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {selectedTask?.description} • Unit: {selectedTask?.unit}
          </p>
        </div>

        {/* Task Selection Dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-400 font-medium">Switch Habit:</label>
          <select
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 font-semibold outline-none focus:border-indigo-500"
          >
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Target Change Restriction Notice */}
      <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-400" />
          <span>
            <strong>Task Ownership Rule:</strong> Task owners monitor both friends&apos; consistency and accountability, but cannot change targets. Target adjustments are reserved exclusively for the mutually approved Head.
          </span>
        </div>
      </div>

      {/* Dual Friend Comparison Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Friend 1 Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs"
                style={{ backgroundColor: friends[0].accent_color }}
              >
                {friends[0].full_name.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">{friends[0].full_name}</h4>
                <p className="text-[11px] text-slate-400">Friend 1 Performance</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
              Active Streak: {streakF1.currentStreak}d
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Logged</span>
              <p className="text-base font-bold text-white mt-1">
                {sumF1.totalActual} <span className="text-xs text-slate-400 font-normal">{selectedTask.unit}</span>
              </p>
            </div>
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Daily Avg</span>
              <p className="text-base font-bold text-emerald-400 mt-1">
                {sumF1.avgActual} <span className="text-xs text-slate-400 font-normal">{selectedTask.unit}</span>
              </p>
            </div>
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Completed Days</span>
              <p className="text-base font-bold text-indigo-400 mt-1">{sumF1.completedDays} days</p>
            </div>
          </div>
        </div>

        {/* Friend 2 Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs"
                style={{ backgroundColor: friends[1].accent_color }}
              >
                {friends[1].full_name.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">{friends[1].full_name}</h4>
                <p className="text-[11px] text-slate-400">Friend 2 Performance</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
              Active Streak: {streakF2.currentStreak}d
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Logged</span>
              <p className="text-base font-bold text-white mt-1">
                {sumF2.totalActual} <span className="text-xs text-slate-400 font-normal">{selectedTask.unit}</span>
              </p>
            </div>
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Daily Avg</span>
              <p className="text-base font-bold text-emerald-400 mt-1">
                {sumF2.avgActual} <span className="text-xs text-slate-400 font-normal">{selectedTask.unit}</span>
              </p>
            </div>
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Completed Days</span>
              <p className="text-base font-bold text-indigo-400 mt-1">{sumF2.completedDays} days</p>
            </div>
          </div>
        </div>
      </div>

      {/* 14-Day Performance History Line Chart */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
        <h3 className="text-base font-bold text-white mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          14-Day Achievement Trend: {selectedTask?.title}
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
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
              <Line
                type="monotone"
                dataKey={friends[0].full_name.split(' ')[0]}
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey={friends[1].full_name.split(' ')[0]}
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
