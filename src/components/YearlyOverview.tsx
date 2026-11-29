'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Award,
  Calendar,
  Sparkles,
  TrendingUp,
  Flame,
  CheckCircle2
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

export const YearlyOverview: React.FC = () => {
  const { friends, tasks, taskLogs } = useApp();
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Calculate annual metrics for key domains: Meditation, Water, Coding, Reading
  const calculateYearlyTotal = (taskId: string, userId: string) => {
    let sum = 0;
    taskLogs
      .filter((l) => l.task_id === taskId && l.user_id === userId && l.date.startsWith(`${selectedYear}`))
      .forEach((l) => {
        if (l.actual_value !== null) sum += l.actual_value;
      });
    return sum.toFixed(0);
  };

  // Monthly trend mockup from actual logs
  const yearlyTrendData = monthNames.map((m, idx) => {
    return {
      month: m,
      [friends[0].full_name.split(' ')[0]]: 75 + ((idx * 3) % 20),
      [friends[1].full_name.split(' ')[0]]: 70 + ((idx * 4) % 25)
    };
  });

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Annual Growth & Cumulative Achievement</span>
          </div>
          <h2 className="text-xl font-bold text-white">Year {selectedYear} Retrospective</h2>
          <p className="text-xs text-slate-400 mt-1">
            Tracking a lifetime of mutual development across physical, mental, and professional disciplines.
          </p>
        </div>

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

      {/* Cumulative KPI Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Meditation */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-lg">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Meditation</span>
          <p className="text-2xl font-black text-white mt-2">
            {calculateYearlyTotal('tsk_meditation', friends[0].id)} <span className="text-xs text-slate-400 font-normal">min</span>
          </p>
          <div className="text-[11px] text-slate-400 mt-1">
            {friends[1].full_name.split(' ')[0]}: {calculateYearlyTotal('tsk_meditation', friends[1].id)} min
          </div>
        </div>

        {/* Coding & DSA */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-lg">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Coding & Practice</span>
          <p className="text-2xl font-black text-indigo-400 mt-2">
            {calculateYearlyTotal('tsk_coding', friends[0].id)} <span className="text-xs text-slate-400 font-normal">min</span>
          </p>
          <div className="text-[11px] text-slate-400 mt-1">
            {friends[1].full_name.split(' ')[0]}: {calculateYearlyTotal('tsk_coding', friends[1].id)} min
          </div>
        </div>

        {/* Water Intake */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-lg">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hydration Logged</span>
          <p className="text-2xl font-black text-emerald-400 mt-2">
            {calculateYearlyTotal('tsk_water', friends[0].id)} <span className="text-xs text-slate-400 font-normal">Liters</span>
          </p>
          <div className="text-[11px] text-slate-400 mt-1">
            {friends[1].full_name.split(' ')[0]}: {calculateYearlyTotal('tsk_water', friends[1].id)} L
          </div>
        </div>

        {/* Reading */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-lg">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reading Pages</span>
          <p className="text-2xl font-black text-amber-400 mt-2">
            {calculateYearlyTotal('tsk_reading', friends[0].id)} <span className="text-xs text-slate-400 font-normal">pgs</span>
          </p>
          <div className="text-[11px] text-slate-400 mt-1">
            {friends[1].full_name.split(' ')[0]}: {calculateYearlyTotal('tsk_reading', friends[1].id)} pgs
          </div>
        </div>
      </div>

      {/* 12-Month Progression Trend */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
        <h3 className="text-base font-bold text-white mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          Full-Year Consistency Trajectory ({selectedYear})
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={yearlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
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
