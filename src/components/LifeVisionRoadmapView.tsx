'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { LifePillar } from '@/types/database';
import {
  Compass,
  Plus,
  Target,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Layers,
  Clock,
  ArrowRight
} from 'lucide-react';

export const LifeVisionRoadmapView: React.FC = () => {
  const { currentUser, visionGoals, saveVisionGoal, updateVisionGoalProgress } = useApp();

  const [horizon, setHorizon] = useState<'1_year' | '3_year' | '5_year'>('1_year');
  const [pillar, setPillar] = useState<LifePillar>('career');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('2027-12-31');

  // Breakdown actions
  const [q1Action, setQ1Action] = useState('');
  const [q2Action, setQ2Action] = useState('');
  const [q3Action, setQ3Action] = useState('');
  const [q4Action, setQ4Action] = useState('');

  const userGoals = visionGoals.filter((g) => g.user_id === currentUser.id);
  const filteredGoals = userGoals.filter((g) => g.horizon === horizon);

  const handleCreateVisionGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const breakdown = [
      { quarter: 'Q1 Milestone', action: q1Action || 'Foundational execution', completed: false },
      { quarter: 'Q2 Milestone', action: q2Action || 'Deep-dive build phase', completed: false },
      { quarter: 'Q3 Milestone', action: q3Action || 'Refinement and testing', completed: false },
      { quarter: 'Q4 Milestone', action: q4Action || 'Final target achievement', completed: false }
    ].filter((b) => b.action.trim());

    saveVisionGoal({
      user_id: currentUser.id,
      horizon,
      pillar,
      title,
      description,
      target_date: targetDate,
      progress_percentage: 0,
      quarterly_breakdown: breakdown,
      is_shared: true
    });

    setTitle('');
    setDescription('');
    setQ1Action('');
    setQ2Action('');
    setQ3Action('');
    setQ4Action('');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <Compass className="w-4 h-4 text-[#C2820C]" />
              <span>Multi-Horizon Trajectory Planning</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Life Vision &amp; Long-Term Roadmap
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              Structure your 1-Year, 3-Year, and 5-Year aspirations into tangible quarterly milestones and monthly actions.
            </p>
          </div>

          {/* Horizon Switcher */}
          <div className="flex items-center p-1 bg-[#EFEAE1] rounded-xl border border-[#DFD7C7]">
            <button
              onClick={() => setHorizon('1_year')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                horizon === '1_year' ? 'bg-white text-[#2B2521] shadow-xs' : 'text-[#78716C]'
              }`}
            >
              1-Year Horizon
            </button>
            <button
              onClick={() => setHorizon('3_year')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                horizon === '3_year' ? 'bg-white text-[#2B2521] shadow-xs' : 'text-[#78716C]'
              }`}
            >
              3-Year Horizon
            </button>
            <button
              onClick={() => setHorizon('5_year')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                horizon === '5_year' ? 'bg-white text-[#2B2521] shadow-xs' : 'text-[#78716C]'
              }`}
            >
              5-Year Vision
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Add Vision Form */}
        <form onSubmit={handleCreateVisionGoal} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#C2820C]" /> Anchor New {horizon.replace('_', ' ')} Goal
          </h3>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Life Pillar</label>
            <select
              value={pillar}
              onChange={(e) => setPillar(e.target.value as LifePillar)}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
            >
              <option value="career">Career &amp; Knowledge</option>
              <option value="physical">Physical Health &amp; Fitness</option>
              <option value="mental">Mental &amp; Emotional Wellness</option>
              <option value="finance">Financial Independence</option>
              <option value="social">Relationships &amp; Kindness</option>
              <option value="spiritual">Spiritual Growth &amp; Sadhana</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Goal Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master System Design &amp; Secure Tier-1 Role"
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Target Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Detailed Vision / Why It Matters</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What would achieving this unlock for my life and discipline?"
              rows={2}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
            />
          </div>

          <div className="pt-2 border-t border-[#E8E2D5] space-y-2">
            <span className="text-[11px] font-bold text-[#A16207] block uppercase tracking-wider">
              Quarterly Milestones (Optional)
            </span>
            <input
              type="text"
              value={q1Action}
              onChange={(e) => setQ1Action(e.target.value)}
              placeholder="Q1: e.g. Finish Core DSA &amp; Trees"
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-1.5 text-xs text-[#2B2521] outline-none"
            />
            <input
              type="text"
              value={q2Action}
              onChange={(e) => setQ2Action(e.target.value)}
              placeholder="Q2: e.g. Build Full-Stack Production App"
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-1.5 text-xs text-[#2B2521] outline-none"
            />
            <input
              type="text"
              value={q3Action}
              onChange={(e) => setQ3Action(e.target.value)}
              placeholder="Q3: e.g. 20 Full System Mock Interviews"
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-1.5 text-xs text-[#2B2521] outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#C2820C] hover:bg-[#A16207] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            Add to Roadmap
          </button>
        </form>

        {/* Roadmap Display */}
        <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
            <span className="capitalize">{horizon.replace('_', ' ')} Trajectory Roadmap</span>
            <span className="text-xs text-[#C2820C] font-semibold">{filteredGoals.length} goals</span>
          </h3>

          {filteredGoals.length === 0 ? (
            <p className="text-xs text-[#78716C] py-16 text-center italic">
              No vision goals anchored for this horizon yet. Define your ambitious long-term aspirations!
            </p>
          ) : (
            <div className="space-y-4">
              {filteredGoals.map((goal) => (
                <div key={goal.id} className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded-md bg-[#FAF5EC] text-[#A16207] border border-[#DFD7C7] text-[10px] font-bold uppercase">
                        {goal.pillar}
                      </span>
                      <h4 className="text-sm font-serif font-bold text-[#2B2521] mt-1">{goal.title}</h4>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-[#C2820C]">{goal.progress_percentage}% Completed</span>
                      {goal.target_date && <p className="text-[10px] text-[#78716C]">Target: {goal.target_date}</p>}
                    </div>
                  </div>

                  {goal.description && (
                    <p className="text-xs text-[#78716C]">&ldquo;{goal.description}&rdquo;</p>
                  )}

                  <div className="w-full h-2 bg-[#E8E2D5] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C2820C] rounded-full transition-all"
                      style={{ width: `${goal.progress_percentage}%` }}
                    />
                  </div>

                  {/* Milestones Breakdown */}
                  {goal.quarterly_breakdown && goal.quarterly_breakdown.length > 0 && (
                    <div className="pt-2 border-t border-[#E8E2D5]/70 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {goal.quarterly_breakdown.map((m, idx) => (
                        <div key={idx} className="p-2.5 rounded-xl bg-white border border-[#E8E2D5] flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-[#A16207] block">{m.quarter}</span>
                            <span className="text-[11px] text-[#2B2521]">{m.action}</span>
                          </div>
                          <CheckCircle2 className={`w-4 h-4 ${m.completed ? 'text-[#15803D]' : 'text-[#DFD7C7]'}`} />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-[#78716C]">Update Progress:</span>
                    <div className="flex items-center gap-1.5">
                      {[0, 25, 50, 75, 100].map((pct) => (
                        <button
                          key={pct}
                          onClick={() => updateVisionGoalProgress(goal.id, pct)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                            goal.progress_percentage === pct
                              ? 'bg-[#C2820C] text-white'
                              : 'bg-white border border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521]'
                          }`}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
