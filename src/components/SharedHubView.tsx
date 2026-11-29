'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, evaluateFrequencyProgress } from '@/lib/frequencyScoring';
import {
  Users,
  TrendingUp,
  Calendar,
  Sparkles,
  Inbox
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

export const SharedHubView: React.FC = () => {
  const { friends, tasks, targets, taskLogs, exceptions, selectedDate, setSelectedDate } = useApp();

  const nitish = friends[0];
  const abyuday = friends[1];
  const activeTasks = tasks.filter((t) => t.is_active);

  const chartData = activeTasks.map((task) => {
    const tNitish = resolveEffectiveTarget(targets, task.id, nitish.id, selectedDate);
    const pNitish = tNitish ? evaluateFrequencyProgress(task, tNitish, taskLogs, exceptions, selectedDate).completionPercentage : 0;

    const tAbyuday = resolveEffectiveTarget(targets, task.id, abyuday.id, selectedDate);
    const pAbyuday = tAbyuday ? evaluateFrequencyProgress(task, tAbyuday, taskLogs, exceptions, selectedDate).completionPercentage : 0;

    return {
      habit: task.title,
      Nitish: pNitish,
      Abyuday: pAbyuday
    };
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Overview Card */}
      <div className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <Users className="w-4 h-4" />
              <span>Two Friends. One Mission.</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521] ">
              Nitish &amp; Abyuday Shared Companion
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C]  mt-1">
              Mutual consistency, accountability monitoring, and shared growth across real daily habits.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#EFEAE1]  p-2 rounded-xl border border-[#DFD7C7] ">
            <Calendar className="w-4 h-4 text-[#78716C]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#2B2521]  outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Earthy Gold & Sage Chart */}
      <div className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-3xl p-6 shadow-xs">
        <h2 className="text-sm font-serif font-bold text-[#2B2521]  mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#C2820C]" />
          Head-to-Head Habit Consistency ({selectedDate})
        </h2>

        {activeTasks.length === 0 ? (
          <div className="py-12 text-center text-[#78716C] text-xs">
            <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
            No active habits created yet. Mutual Head can add habits in the Personal Dashboard.
          </div>
        ) : (
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D5" opacity={0.6} />
                <XAxis dataKey="habit" stroke="#78716C" fontSize={11} tickLine={false} />
                <YAxis stroke="#78716C" fontSize={11} domain={[0, 100]} unit="%" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF8F5',
                    borderColor: '#DFD7C7',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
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
