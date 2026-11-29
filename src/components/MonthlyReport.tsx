'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, calculateAchievementScore } from '@/lib/scoring';
import {
  TrendingUp,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Award,
  CheckCircle2,
  Clock,
  Layers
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

export const MonthlyReport: React.FC = () => {
  const { friends, tasks, targets, taskLogs } = useApp();
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth()); // 0-indexed

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Dynamic days in selected month with leap year logic
  const isLeapYear = (selectedYear % 4 === 0 && selectedYear % 100 !== 0) || selectedYear % 400 === 0;
  const daysInMonths = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const numDays = daysInMonths[selectedMonth];

  // Group into weeks (Week 1, Week 2, Week 3, Week 4, Week 5)
  const weeksData: { week: string; f1Score: number; f2Score: number }[] = [];
  const todayStr = new Date().toISOString().split('T')[0];

  let currentWeek = 1;
  for (let d = 1; d <= numDays; d += 7) {
    const endDay = Math.min(d + 6, numDays);
    let f1ScoreSum = 0;
    let f2ScoreSum = 0;
    let validSlots = 0;

    for (let day = d; day <= endDay; day++) {
      const mStr = String(selectedMonth + 1).padStart(2, '0');
      const dStr = String(day).padStart(2, '0');
      const dateStr = `${selectedYear}-${mStr}-${dStr}`;

      if (dateStr > todayStr) continue; // Future dates ignored

      tasks.forEach((task) => {
        if (!task.is_active) return;
        validSlots++;

        const tF1 = resolveEffectiveTarget(targets, task.id, friends[0].id, dateStr);
        const lF1 = taskLogs.find((l) => l.task_id === task.id && l.user_id === friends[0].id && l.date === dateStr);
        const sF1 = calculateAchievementScore(task, tF1, lF1?.actual_value ?? null).score;

        const tF2 = resolveEffectiveTarget(targets, task.id, friends[1].id, dateStr);
        const lF2 = taskLogs.find((l) => l.task_id === task.id && l.user_id === friends[1].id && l.date === dateStr);
        const sF2 = calculateAchievementScore(task, tF2, lF2?.actual_value ?? null).score;

        f1ScoreSum += sF1;
        f2ScoreSum += sF2;
      });
    }

    weeksData.push({
      week: `Week ${currentWeek} (${d}-${endDay})`,
      f1Score: validSlots > 0 ? Math.round(f1ScoreSum / validSlots) : 0,
      f2Score: validSlots > 0 ? Math.round(f2ScoreSum / validSlots) : 0
    });
    currentWeek++;
  }

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header & Month Navigator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Monthly Performance Analysis</span>
          </div>
          <h2 className="text-xl font-bold text-white">
            {monthNames[selectedMonth]} {selectedYear} Report
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Comprehensive breakdown of weekly consistency and habit trends across both friends.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 font-semibold outline-none"
          >
            {monthNames.map((m, idx) => (
              <option key={m} value={idx}>{m}</option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 font-semibold outline-none"
          >
            {[2025, 2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Weekly Breakdown Chart */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-400" />
          Weekly Consistency Progression ({monthNames[selectedMonth]})
        </h3>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeksData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} tickLine={false} />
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
              <Bar name={friends[0].full_name} dataKey="f1Score" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar name={friends[1].full_name} dataKey="f2Score" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
