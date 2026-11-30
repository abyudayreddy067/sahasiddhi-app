'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { MutualChallenge, LifePillar } from '@/types/database';
import {
  Trophy,
  Zap,
  Target,
  Calendar,
  CheckCircle2,
  Plus,
  Flame,
  Award,
  Sparkles,
  Users,
  Clock,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

const PRESET_CHALLENGES = [
  {
    title: '5 AM Club — Sunrise Awakening',
    pillar: 'physical' as LifePillar,
    duration_days: 7 as const,
    description: 'Wake up at 5:00 AM daily, drink 500ml water, and complete 10 mins of stretching or meditation before touching any screen.',
    rules: ['Wake up strictly by 5:00 AM', 'No phone for first 30 mins', 'Log check-in by 8:00 AM'],
    reward_notes: 'Celebration dinner sponsored by the mutual team or shared tea walk.'
  },
  {
    title: '21-Day DSA Mastery Sprint',
    pillar: 'career' as LifePillar,
    duration_days: 21 as const,
    description: 'Solve at least 2 LeetCode / GFG problems daily with time complexity analysis and code review.',
    rules: ['Minimum 2 problems daily', 'Write comments explaining logic', 'Discuss hard edge cases together'],
    reward_notes: 'Both earn the Algorithm Architect Badge & shared weekend project demo.'
  },
  {
    title: 'Zero Junk Food & Clean Fuel',
    pillar: 'physical' as LifePillar,
    duration_days: 14 as const,
    description: '14 consecutive days without processed sugar, deep-fried snacks, or fizzy drinks. Home-cooked meals and fruit only.',
    rules: ['No deep-fried items', 'Zero packaged sugary drinks', 'Minimum 3L clean water daily'],
    reward_notes: 'Renewed vitality, mental clarity, and mutual vitality milestone.'
  },
  {
    title: 'Deep Work 3-Hour Morning Block',
    pillar: 'mental' as LifePillar,
    duration_days: 7 as const,
    description: 'Complete 3 uninterrupted hours of high-focus deep work (studying, coding, writing) prior to 1:00 PM with zero phone checks.',
    rules: ['Phone in another room or on DND', 'Timers tracked strictly', 'Log exact accomplishments'],
    reward_notes: 'Complete breakthrough on major academic / placement projects.'
  }
];

export const MutualChallengesView: React.FC = () => {
  const {
    currentUser,
    friends,
    mutualChallenges,
    saveMutualChallenge,
    toggleChallengeCheckin,
    selectedDate
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pillar, setPillar] = useState<LifePillar>('physical');
  const [durationDays, setDurationDays] = useState<7 | 14 | 21 | 30>(7);
  const [startDate, setStartDate] = useState(selectedDate || new Date().toISOString().split('T')[0]);
  const [rulesInput, setRulesInput] = useState('');
  const [rewardNotes, setRewardNotes] = useState('');

  const nitishUser = friends.find((f) => f.id === 'usr_nitish') || { full_name: 'Nitish' };
  const abyudayUser = friends.find((f) => f.id === 'usr_abyuday') || { full_name: 'Abyuday' };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(start.getDate() + durationDays - 1);

    const rules = rulesInput
      .split('\n')
      .map((r) => r.trim())
      .filter((r) => r.length > 0);

    await saveMutualChallenge({
      title,
      description,
      pillar,
      duration_days: durationDays,
      start_date: startDate,
      end_date: end.toISOString().split('T')[0],
      created_by: currentUser.id,
      rules: rules.length > 0 ? rules : ['Daily check-in required', 'Accountability check between both friends'],
      nitish_completed_dates: [],
      abyuday_completed_dates: [],
      status: 'active',
      reward_notes: rewardNotes || 'Mutual victory and shared discipline milestone'
    });

    confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    setShowCreateModal(false);
    resetForm();
  };

  const applyPreset = (preset: typeof PRESET_CHALLENGES[0]) => {
    setTitle(preset.title);
    setPillar(preset.pillar);
    setDurationDays(preset.duration_days);
    setDescription(preset.description);
    setRulesInput(preset.rules.join('\n'));
    setRewardNotes(preset.reward_notes);
    setShowCreateModal(true);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPillar('physical');
    setDurationDays(7);
    setRulesInput('');
    setRewardNotes('');
  };

  // Helper to generate dates array for a challenge
  const getChallengeDates = (challenge: MutualChallenge) => {
    const dates: string[] = [];
    const current = new Date(challenge.start_date);
    for (let i = 0; i < challenge.duration_days; i++) {
      dates.push(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <Zap className="w-4 h-4 text-[#C2820C]" />
              <span>Mutual 7-Day &amp; 21-Day Sprints</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Shared Micro-Challenges &amp; Sprints
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              High-intensity joint commitments for Nitish and Abyuday. Build rock-solid momentum through mutual accountability, dual-grid check-ins, and shared milestones.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2B2521] text-white hover:bg-[#3E352F] text-xs font-bold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Launch New Challenge</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preset Sprint Recommendations */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-[#C2820C]" />
          <h2 className="text-sm font-bold text-[#2B2521] uppercase tracking-wide">
            Recommended Sprint Templates
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRESET_CHALLENGES.map((preset, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E8E2D5] rounded-2xl p-4 hover:border-[#C2820C] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FAF8F5] border border-[#E8E2D5] text-[#78716C] uppercase">
                    {preset.duration_days} Days
                  </span>
                  <span className="text-[10px] font-semibold text-[#A16207] capitalize">
                    {preset.pillar}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#2B2521] line-clamp-1">{preset.title}</h3>
                <p className="text-xs text-[#78716C] mt-1 line-clamp-2">{preset.description}</p>
              </div>

              <button
                onClick={() => applyPreset(preset)}
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#FAF8F5] hover:bg-[#F3DE9A]/30 border border-[#E8E2D5] text-xs font-bold text-[#2B2521] transition-colors"
              >
                <span>Adopt Sprint</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C2820C]" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Active Challenges List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#C2820C]" />
            <h2 className="text-base font-serif font-bold text-[#2B2521]">
              Active &amp; Ongoing Challenges ({mutualChallenges.length})
            </h2>
          </div>
          <span className="text-xs text-[#78716C]">
            Today: <span className="font-semibold text-[#2B2521]">{selectedDate}</span>
          </span>
        </div>

        {mutualChallenges.length === 0 ? (
          <div className="bg-white border border-[#E8E2D5] rounded-3xl p-12 text-center shadow-sm">
            <Target className="w-12 h-12 text-[#C2820C]/40 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#2B2521]">No micro-challenges launched yet</h3>
            <p className="text-xs text-[#78716C] max-w-md mx-auto mt-1 mb-6">
              Pick one of the recommended templates above or create a custom 7-day, 14-day, or 21-day sprint to push each other to the next level.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2B2521] text-white hover:bg-[#3E352F] text-xs font-bold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Launch First Challenge</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {mutualChallenges.map((challenge) => {
              const allDates = getChallengeDates(challenge);
              const nitishCount = challenge.nitish_completed_dates.length;
              const abyudayCount = challenge.abyuday_completed_dates.length;
              const nitishPct = Math.round((nitishCount / challenge.duration_days) * 100);
              const abyudayPct = Math.round((abyudayCount / challenge.duration_days) * 100);

              const isUserNitish = currentUser.id === 'usr_nitish';
              const userCompletedToday = isUserNitish
                ? challenge.nitish_completed_dates.includes(selectedDate)
                : challenge.abyuday_completed_dates.includes(selectedDate);

              return (
                <div
                  key={challenge.id}
                  className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm hover:border-[#D1C7B7] transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-[#F0EAE1]">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#FAF8F5] border border-[#E8E2D5] text-[#78716C] uppercase">
                          {challenge.duration_days} Days Sprint
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#FDF7E7] border border-[#F3DE9A] text-[#9A6700] uppercase">
                          Pillar: {challenge.pillar}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#78716C]">
                          <Calendar className="w-3 h-3 text-[#A16207]" />
                          {challenge.start_date} to {challenge.end_date}
                        </span>
                      </div>
                      <h3 className="text-lg font-serif font-bold text-[#2B2521]">
                        {challenge.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#78716C]">{challenge.description}</p>

                      {challenge.rules && challenge.rules.length > 0 && (
                        <div className="pt-2">
                          <span className="text-[11px] font-bold text-[#2B2521] uppercase tracking-wider block mb-1">
                            Sprint Rules:
                          </span>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#78716C]">
                            {challenge.rules.map((rule, rIdx) => (
                              <li key={rIdx} className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#C2820C]" />
                                <span>{rule}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Today's Quick Check-in Button */}
                    <div className="flex flex-col sm:items-end justify-center gap-2 bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E2D5]">
                      <span className="text-xs font-semibold text-[#78716C]">
                        Your Status for {selectedDate}:
                      </span>
                      <button
                        onClick={async () => {
                          await toggleChallengeCheckin(challenge.id, currentUser.id, selectedDate);
                          if (!userCompletedToday) {
                            confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
                          }
                        }}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                          userCompletedToday
                            ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                            : 'bg-white border border-[#E8E2D5] text-[#2B2521] hover:border-[#15803D] hover:text-[#15803D]'
                        }`}
                      >
                        <CheckCircle2 className={`w-4 h-4 ${userCompletedToday ? 'text-white' : 'text-[#78716C]'}`} />
                        <span>{userCompletedToday ? 'Completed Today!' : 'Mark Completed Today'}</span>
                      </button>
                      {challenge.reward_notes && (
                        <span className="text-[10px] text-[#A16207] italic max-w-xs text-right mt-1">
                          Reward: {challenge.reward_notes}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Dual Mutual Accountability Progress Bars */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                    {/* Nitish Progress */}
                    <div className="space-y-2 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#2B2521] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#C2820C]" />
                          {nitishUser.full_name}
                        </span>
                        <span className="font-semibold text-[#78716C]">
                          {nitishCount} / {challenge.duration_days} Days ({nitishPct}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E8E2D5] rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-[#C2820C] h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, nitishPct)}%` }}
                        />
                      </div>
                    </div>

                    {/* Abyuday Progress */}
                    <div className="space-y-2 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#2B2521] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#15803D]" />
                          {abyudayUser.full_name}
                        </span>
                        <span className="font-semibold text-[#78716C]">
                          {abyudayCount} / {challenge.duration_days} Days ({abyudayPct}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E8E2D5] rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-[#15803D] h-2.5 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, abyudayPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dual Day-by-Day Matrix Grid */}
                  <div className="mt-6 pt-6 border-t border-[#F0EAE1]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-[#2B2521] uppercase tracking-wider">
                        Dual Check-in Matrix (Day 1 to {challenge.duration_days})
                      </span>
                      <div className="flex items-center gap-4 text-[11px] text-[#78716C]">
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#C2820C]" /> Nitish Done
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#15803D]" /> Abyuday Done
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-r from-[#C2820C] to-[#15803D]" /> Both Done
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 sm:grid-cols-10 md:grid-cols-14 lg:grid-cols-21 gap-2">
                      {allDates.map((dStr, idx) => {
                        const nDone = challenge.nitish_completed_dates.includes(dStr);
                        const aDone = challenge.abyuday_completed_dates.includes(dStr);
                        const isCurrentDate = dStr === selectedDate;

                        return (
                          <div
                            key={dStr}
                            className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                              isCurrentDate
                                ? 'ring-2 ring-[#C2820C] bg-[#FFFBF0] border-[#F3DE9A]'
                                : 'bg-[#FAF8F5] border-[#E8E2D5]'
                            }`}
                          >
                            <span className="text-[10px] font-bold text-[#78716C] mb-1">
                              D{idx + 1}
                            </span>
                            <div className="flex items-center gap-1">
                              <span
                                className={`w-2.5 h-2.5 rounded-full ${
                                  nDone ? 'bg-[#C2820C]' : 'bg-[#E8E2D5]'
                                }`}
                                title={`Nitish: ${nDone ? 'Done' : 'Pending'}`}
                              />
                              <span
                                className={`w-2.5 h-2.5 rounded-full ${
                                  aDone ? 'bg-[#15803D]' : 'bg-[#E8E2D5]'
                                }`}
                                title={`Abyuday: ${aDone ? 'Done' : 'Pending'}`}
                              />
                            </div>
                            <span className="text-[9px] text-[#A8A29E] mt-1">
                              {dStr.slice(5)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Challenge Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white border border-[#E8E2D5] rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8E2D5]">
              <div>
                <h3 className="text-lg font-serif font-bold text-[#2B2521]">
                  Launch Mutual Sprint
                </h3>
                <p className="text-xs text-[#78716C]">
                  Configure duration, rules, and celebration rewards for Nitish &amp; Abyuday
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-xl hover:bg-[#FAF8F5] text-[#78716C]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateChallenge} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-[#2B2521] uppercase mb-1">
                  Challenge Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 5 AM Club or 21-Day DSA Marathon"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F5] text-xs text-[#2B2521] focus:bg-white focus:outline-none focus:border-[#C2820C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2B2521] uppercase mb-1">
                    Life Pillar
                  </label>
                  <select
                    value={pillar}
                    onChange={(e) => setPillar(e.target.value as LifePillar)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F5] text-xs text-[#2B2521] focus:bg-white focus:outline-none focus:border-[#C2820C]"
                  >
                    <option value="physical">Physical Health</option>
                    <option value="mental">Mental &amp; Emotional</option>
                    <option value="career">Career &amp; Intellectual</option>
                    <option value="financial">Financial Discipline</option>
                    <option value="social">Social &amp; Family</option>
                    <option value="spiritual">Spiritual Growth</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2B2521] uppercase mb-1">
                    Duration (Days)
                  </label>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value) as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F5] text-xs text-[#2B2521] focus:bg-white focus:outline-none focus:border-[#C2820C]"
                  >
                    <option value={7}>7 Days Sprint</option>
                    <option value={14}>14 Days Fortnight</option>
                    <option value={21}>21 Days Habit Former</option>
                    <option value={30}>30 Days Master Challenge</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2B2521] uppercase mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F5] text-xs text-[#2B2521] focus:bg-white focus:outline-none focus:border-[#C2820C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2B2521] uppercase mb-1">
                  Description / Purpose
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Why are you taking on this sprint together? What is the core standard?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F5] text-xs text-[#2B2521] focus:bg-white focus:outline-none focus:border-[#C2820C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2B2521] uppercase mb-1">
                  Sprint Rules (One per line)
                </label>
                <textarea
                  rows={3}
                  value={rulesInput}
                  onChange={(e) => setRulesInput(e.target.value)}
                  placeholder="e.g. Wake up strictly at 5:00 AM&#10;No social media before 12 PM&#10;Solve at least 2 DSA problems"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F5] text-xs text-[#2B2521] focus:bg-white focus:outline-none focus:border-[#C2820C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2B2521] uppercase mb-1">
                  Mutual Reward / Celebration Note
                </label>
                <input
                  type="text"
                  value={rewardNotes}
                  onChange={(e) => setRewardNotes(e.target.value)}
                  placeholder="e.g. Weekend dinner, trip, or specialized tech gear purchase"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E2D5] bg-[#FAF8F5] text-xs text-[#2B2521] focus:bg-white focus:outline-none focus:border-[#C2820C]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E2D5]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#78716C] hover:bg-[#FAF8F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2B2521] hover:bg-[#3E352F] text-white text-xs font-bold shadow-sm transition-colors"
                >
                  Start Sprint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
