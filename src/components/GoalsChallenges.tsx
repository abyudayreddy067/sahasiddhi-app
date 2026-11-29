'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Target,
  Plus,
  Trophy,
  CheckCircle2,
  Calendar,
  Sparkles,
  Award
} from 'lucide-react';

export const GoalsChallenges: React.FC = () => {
  const { currentUser, friends, goals, addGoal } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetValue, setTargetValue] = useState<number>(100);
  const [unit, setUnit] = useState('DSA Problems');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [targetDate, setTargetDate] = useState('2026-12-31');

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addGoal({
      group_id: 'grp_sahasiddhi_core',
      user_id: currentUser.id,
      title,
      description,
      target_value: targetValue,
      unit,
      start_date: startDate,
      target_date: targetDate,
      status: 'in_progress'
    });

    setTitle('');
    setDescription('');
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
          <Target className="w-4 h-4 text-emerald-400" />
          <span>Long-Term Aspirations & Milestone Challenges</span>
        </div>
        <h2 className="text-xl font-bold text-white">North Star Goals & Milestone Challenges</h2>
        <p className="text-xs text-slate-400 mt-1">
          Setting ambitious targets for campus placements, technical skill mastery, reading volume, and fitness challenges.
        </p>
      </div>

      {/* Add Goal Form */}
      <form onSubmit={handleAddGoal} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-400" /> Add Long-term Goal
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Goal Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Solve 300 LeetCode Problems, Read 12 Hardcovers"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Target Metric & Unit</label>
            <div className="flex gap-2">
              <input
                type="number"
                required
                value={targetValue}
                onChange={(e) => setTargetValue(parseFloat(e.target.value))}
                className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
              />
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Unit (e.g. Problems, Books, Hours)"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Target Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
        >
          Create Goal
        </button>
      </form>

      {/* Pre-populated sample challenges & goals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Placement Preparation</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <h4 className="font-bold text-white text-base">Solve 300 DSA Problems</h4>
          <p className="text-xs text-slate-400">Target completion before final campus interview drives in Q4.</p>
          <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
            <div className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-2 rounded-full w-[42%]" />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Progress: 126 / 300 problems</span>
            <span>42% achieved</span>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Shared Challenge</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <h4 className="font-bold text-white text-base">30-Day Digital Detox & Focus Sprint</h4>
          <p className="text-xs text-slate-400">Keep daily social media screen-time below 30 minutes for 30 consecutive days.</p>
          <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full w-[60%]" />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Day 18 of 30</span>
            <span>Both Friends Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
