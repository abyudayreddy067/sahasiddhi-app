'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  HeartPulse,
  Brain,
  GraduationCap,
  Wallet,
  Users,
  Flame,
  Plus,
  CheckCircle2,
  Lock,
  Smile,
  Activity,
  Award,
  Sparkles,
  BookOpen,
  Calendar,
  Clock,
  ArrowRight
} from 'lucide-react';

export const SixPillarsView: React.FC = () => {
  const {
    currentUser,
    friends,
    selectedDate,
    physicalLogs,
    mentalLogs,
    careerMilestones,
    financialRecords,
    socialLogs,
    spiritualLogs,
    savePhysicalLog,
    saveMentalLog,
    saveCareerMilestone,
    updateCareerMilestoneProgress,
    saveFinancialRecord,
    saveSocialLog,
    saveSpiritualLog
  } = useApp();

  const [activePillar, setActivePillar] = useState<'physical' | 'mental' | 'career' | 'finance' | 'social' | 'spiritual'>('physical');

  // Physical Form State
  const [steps, setSteps] = useState<number>(0);
  const [water, setWater] = useState<number>(2.5);
  const [sleep, setSleep] = useState<number>(7.5);
  const [workoutMins, setWorkoutMins] = useState<number>(30);
  const [workoutType, setWorkoutType] = useState<string>('Strength Training');
  const [physNotes, setPhysNotes] = useState<string>('');

  // Mental Form State
  const [mood, setMood] = useState<number>(4);
  const [stress, setStress] = useState<number>(2);
  const [gratitude, setGratitude] = useState<string>('');
  const [reflection, setReflection] = useState<string>('');

  // Career Form State
  const [careerTitle, setCareerTitle] = useState<string>('');
  const [careerTrack, setCareerTrack] = useState<'DSA' | 'Development' | 'Interview Prep' | 'Certifications' | 'System Design' | 'Aptitude'>('DSA');
  const [careerTargetCount, setCareerTargetCount] = useState<number>(50);
  const [careerTargetDate, setCareerTargetDate] = useState<string>('2026-12-31');

  // Finance Form State
  const [finType, setFinType] = useState<'income' | 'expense' | 'savings_deposit'>('expense');
  const [finCategory, setFinCategory] = useState<'Food' | 'Learning' | 'Rent' | 'Tech' | 'Health' | 'Investment' | 'Misc'>('Learning');
  const [finAmount, setFinAmount] = useState<number>(500);
  const [finDesc, setFinDesc] = useState<string>('');

  // Social Form State
  const [socType, setSocType] = useState<'family_time' | 'friend_connect' | 'act_of_kindness' | 'volunteering' | 'mentorship'>('act_of_kindness');
  const [socTitle, setSocTitle] = useState<string>('');
  const [socDuration, setSocDuration] = useState<number>(30);
  const [socReflection, setSocReflection] = useState<string>('');

  // Spiritual Form State
  const [spiType, setSpiType] = useState<'meditation' | 'prayer' | 'scripture_reading' | 'chanting' | 'seva' | 'reflection'>('meditation');
  const [spiTitle, setSpiTitle] = useState<string>('Morning Mindfulness & Breathwork');
  const [spiDuration, setSpiDuration] = useState<number>(20);
  const [spiCountPages, setSpiCountPages] = useState<number>(108);
  const [spiNotes, setSpiNotes] = useState<string>('');

  // Current day records for viewing user
  const userPhysLogs = physicalLogs.filter((l) => l.user_id === currentUser.id);
  const todayPhys = userPhysLogs.find((l) => l.date === selectedDate);

  const userMentalLogs = mentalLogs.filter((l) => l.user_id === currentUser.id);
  const todayMental = userMentalLogs.find((l) => l.date === selectedDate);

  const userCareerMilestones = careerMilestones.filter((m) => m.user_id === currentUser.id);
  const userFinances = financialRecords.filter((r) => r.user_id === currentUser.id);
  const userSocial = socialLogs.filter((s) => s.user_id === currentUser.id);
  const userSpiritual = spiritualLogs.filter((s) => s.user_id === currentUser.id);

  // Submissions
  const handleSavePhysical = (e: React.FormEvent) => {
    e.preventDefault();
    savePhysicalLog({
      user_id: currentUser.id,
      date: selectedDate,
      steps,
      water_liters: water,
      sleep_hours: sleep,
      workout_mins: workoutMins,
      workout_type: workoutType,
      notes: physNotes
    });
  };

  const handleSaveMental = (e: React.FormEvent) => {
    e.preventDefault();
    saveMentalLog({
      user_id: currentUser.id,
      date: selectedDate,
      mood_score: mood,
      stress_level: stress,
      gratitude_text: gratitude,
      reflection_notes: reflection,
      is_private: true
    });
  };

  const handleSaveCareer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerTitle.trim()) return;
    saveCareerMilestone({
      user_id: currentUser.id,
      title: careerTitle,
      track: careerTrack,
      target_count: careerTargetCount,
      completed_count: 0,
      target_date: careerTargetDate,
      status: 'in_progress',
      is_shared: true
    });
    setCareerTitle('');
  };

  const handleSaveFinance = (e: React.FormEvent) => {
    e.preventDefault();
    if (finAmount <= 0) return;
    saveFinancialRecord({
      user_id: currentUser.id,
      type: finType,
      category: finCategory,
      amount: finAmount,
      date: selectedDate,
      description: finDesc,
      is_private: true
    });
    setFinDesc('');
  };

  const handleSaveSocial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!socTitle.trim()) return;
    saveSocialLog({
      user_id: currentUser.id,
      date: selectedDate,
      activity_type: socType,
      title: socTitle,
      duration_mins: socDuration,
      reflection: socReflection,
      is_shared: false
    });
    setSocTitle('');
    setSocReflection('');
  };

  const handleSaveSpiritual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spiTitle.trim()) return;
    saveSpiritualLog({
      user_id: currentUser.id,
      date: selectedDate,
      practice_type: spiType,
      title: spiTitle,
      duration_mins: spiDuration,
      count_or_pages: spiCountPages,
      notes: spiNotes,
      is_private: true
    });
    setSpiNotes('');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-[#C2820C]" />
              <span>Comprehensive Holistic Growth Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              The Six Pillars of Life Development
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              Cultivate balance across Physical, Mental, Career, Financial, Social, and Spiritual dimensions with private reflections and dedicated trackers.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2D5] text-xs font-medium text-[#78716C]">
            <Calendar className="w-4 h-4 text-[#C2820C]" />
            <span>Date: {selectedDate}</span>
          </div>
        </div>

        {/* Pillar Switcher Navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 mt-6 pt-6 border-t border-[#E8E2D5]">
          <button
            onClick={() => setActivePillar('physical')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              activePillar === 'physical'
                ? 'bg-[#EBF5ED] border-[#B7E4BE] text-[#15803D] shadow-2xs font-bold'
                : 'bg-white border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <HeartPulse className="w-4 h-4 text-[#15803D]" />
              <span className="text-xs">Physical</span>
            </div>
            <p className="text-[10px] opacity-80">Fitness &amp; Vitality</p>
          </button>

          <button
            onClick={() => setActivePillar('mental')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              activePillar === 'mental'
                ? 'bg-[#F3EEFA] border-[#D8C7EB] text-[#6B21A8] shadow-2xs font-bold'
                : 'bg-white border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Brain className="w-4 h-4 text-[#6B21A8]" />
              <span className="text-xs">Mental</span>
            </div>
            <p className="text-[10px] opacity-80">Mood &amp; Mindfulness</p>
          </button>

          <button
            onClick={() => setActivePillar('career')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              activePillar === 'career'
                ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8] shadow-2xs font-bold'
                : 'bg-white border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <GraduationCap className="w-4 h-4 text-[#1D4ED8]" />
              <span className="text-xs">Career</span>
            </div>
            <p className="text-[10px] opacity-80">DSA &amp; Knowledge</p>
          </button>

          <button
            onClick={() => setActivePillar('finance')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              activePillar === 'finance'
                ? 'bg-[#FEFCE8] border-[#FEF08A] text-[#A16207] shadow-2xs font-bold'
                : 'bg-white border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-4 h-4 text-[#A16207]" />
              <span className="text-xs">Finance</span>
            </div>
            <p className="text-[10px] opacity-80">Savings &amp; Budgets</p>
          </button>

          <button
            onClick={() => setActivePillar('social')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              activePillar === 'social'
                ? 'bg-[#FDF2F8] border-[#FBCFE8] text-[#BE185D] shadow-2xs font-bold'
                : 'bg-white border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-[#BE185D]" />
              <span className="text-xs">Social</span>
            </div>
            <p className="text-[10px] opacity-80">Kindness &amp; Family</p>
          </button>

          <button
            onClick={() => setActivePillar('spiritual')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              activePillar === 'spiritual'
                ? 'bg-[#FDF7E7] border-[#F3DE9A] text-[#9A6700] shadow-2xs font-bold'
                : 'bg-white border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521]'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Flame className="w-4 h-4 text-[#C2820C]" />
              <span className="text-xs">Spiritual</span>
            </div>
            <p className="text-[10px] opacity-80">Sadhana &amp; Seva</p>
          </button>
        </div>
      </div>

      {/* PILLAR 1: PHYSICAL DEVELOPMENT */}
      {activePillar === 'physical' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSavePhysical} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-[#15803D]" /> Record Today&apos;s Vitality ({currentUser.full_name})
            </h3>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Daily Steps</label>
              <input
                type="number"
                value={steps}
                onChange={(e) => setSteps(parseInt(e.target.value) || 0)}
                placeholder="e.g. 8500"
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Water (Liters)</label>
                <input
                  type="number"
                  step="0.1"
                  value={water}
                  onChange={(e) => setWater(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Sleep (Hours)</label>
                <input
                  type="number"
                  step="0.5"
                  value={sleep}
                  onChange={(e) => setSleep(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Workout (Mins)</label>
                <input
                  type="number"
                  value={workoutMins}
                  onChange={(e) => setWorkoutMins(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Workout Type</label>
                <input
                  type="text"
                  value={workoutType}
                  onChange={(e) => setWorkoutType(e.target.value)}
                  placeholder="e.g. Strength, Jogging"
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Nutrition &amp; Fitness Notes</label>
              <textarea
                value={physNotes}
                onChange={(e) => setPhysNotes(e.target.value)}
                placeholder="High protein diet, felt energized during stretching..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Save Physical Metrics
            </button>
          </form>

          {/* History & Stats Card */}
          <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
              <span>Logged Physical Development History</span>
              <span className="text-xs text-[#15803D] font-semibold">{userPhysLogs.length} entries</span>
            </h3>

            {userPhysLogs.length === 0 ? (
              <p className="text-xs text-[#78716C] py-12 text-center italic">No physical records logged yet. Add your daily steps and workout to start tracking!</p>
            ) : (
              <div className="space-y-3">
                {userPhysLogs.map((log) => (
                  <div key={log.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-[#2B2521]">{log.date}</span>
                        {log.workout_type && (
                          <span className="px-2 py-0.5 rounded-md bg-[#EBF5ED] text-[#15803D] text-[10px] font-bold">
                            {log.workout_type} ({log.workout_mins}m)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-[#78716C]">
                        <span>👟 {log.steps.toLocaleString()} steps</span>
                        <span>💧 {log.water_liters}L water</span>
                        <span>🌙 {log.sleep_hours}h sleep</span>
                      </div>
                      {log.notes && <p className="text-[11px] text-[#2B2521] mt-1.5 italic">&ldquo;{log.notes}&rdquo;</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PILLAR 2: MENTAL & EMOTIONAL DEVELOPMENT */}
      {activePillar === 'mental' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveMental} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
                <Brain className="w-4 h-4 text-[#6B21A8]" /> Daily Emotional Check-In
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#FAF8F5] text-[#78716C] border border-[#E8E2D5]">
                <Lock className="w-2.5 h-2.5 text-[#C2820C]" /> Private
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">
                Mood Score: {mood}/5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={mood}
                onChange={(e) => setMood(parseInt(e.target.value))}
                className="w-full accent-[#6B21A8]"
              />
              <div className="flex justify-between text-[10px] text-[#78716C] mt-0.5">
                <span>1 - Challenging</span>
                <span>3 - Balanced</span>
                <span>5 - Peak Energy</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">
                Stress Level: {stress}/5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={stress}
                onChange={(e) => setStress(parseInt(e.target.value))}
                className="w-full accent-[#C2410C]"
              />
              <div className="flex justify-between text-[10px] text-[#78716C] mt-0.5">
                <span>1 - Serene</span>
                <span>3 - Moderate</span>
                <span>5 - Overwhelmed</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Gratitude Journal</label>
              <textarea
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                placeholder="Three things I am grateful for today..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Private Mental Reflection</label>
              <textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Thoughts on what triggered emotional reactions or clarity..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#6B21A8] hover:bg-[#581C87] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Save Mental Check-In
            </button>
          </form>

          {/* Mental History */}
          <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
              <span>Private Mental Wellness Journal ({currentUser.full_name})</span>
              <span className="text-xs text-[#6B21A8] font-semibold">{userMentalLogs.length} entries</span>
            </h3>

            {userMentalLogs.length === 0 ? (
              <p className="text-xs text-[#78716C] py-12 text-center italic">No mental check-in recorded yet. Log your daily mood and gratitude.</p>
            ) : (
              <div className="space-y-3">
                {userMentalLogs.map((log) => (
                  <div key={log.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-[#2B2521]">{log.date}</span>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#F3EEFA] text-[#6B21A8] text-[10px] font-bold">
                          Mood: {log.mood_score}/5
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#FDF2F0] text-[#C2410C] text-[10px] font-bold">
                          Stress: {log.stress_level}/5
                        </span>
                      </div>
                    </div>
                    {log.gratitude_text && (
                      <p className="text-xs text-[#2B2521]"><strong className="text-[#6B21A8]">Gratitude:</strong> {log.gratitude_text}</p>
                    )}
                    {log.reflection_notes && (
                      <p className="text-xs text-[#78716C] italic"><strong className="text-[#2B2521]">Reflection:</strong> {log.reflection_notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PILLAR 3: INTELLECTUAL & CAREER DEVELOPMENT */}
      {activePillar === 'career' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveCareer} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#1D4ED8]" /> Add Career Milestone
            </h3>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Track</label>
              <select
                value={careerTrack}
                onChange={(e) => setCareerTrack(e.target.value as any)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              >
                <option value="DSA">DSA (LeetCode / Striver Sheet)</option>
                <option value="Development">Full-Stack / Next.js Projects</option>
                <option value="System Design">System Design &amp; Architecture</option>
                <option value="Interview Prep">Behavioral &amp; Technical Mock</option>
                <option value="Certifications">Certifications &amp; Courses</option>
                <option value="Aptitude">Quantitative &amp; Logical Aptitude</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Milestone Goal</label>
              <input
                type="text"
                required
                value={careerTitle}
                onChange={(e) => setCareerTitle(e.target.value)}
                placeholder="e.g. Complete 75 LeetCode DSA Problems"
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Target Count</label>
                <input
                  type="number"
                  value={careerTargetCount}
                  onChange={(e) => setCareerTargetCount(parseInt(e.target.value) || 1)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Target Date</label>
                <input
                  type="date"
                  value={careerTargetDate}
                  onChange={(e) => setCareerTargetDate(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Add Milestone
            </button>
          </form>

          {/* Career Milestones Progress */}
          <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
              <span>Active Placement &amp; Technical Roadmaps</span>
              <span className="text-xs text-[#1D4ED8] font-semibold">{userCareerMilestones.length} milestones</span>
            </h3>

            {userCareerMilestones.length === 0 ? (
              <p className="text-xs text-[#78716C] py-12 text-center italic">No career milestones created yet. Set a DSA or project target!</p>
            ) : (
              <div className="space-y-3">
                {userCareerMilestones.map((milestone) => {
                  const pct = Math.min(100, Math.round((milestone.completed_count / milestone.target_count) * 100));
                  return (
                    <div key={milestone.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1D4ED8] text-[10px] font-bold uppercase">
                            {milestone.track}
                          </span>
                          <h4 className="text-xs font-bold text-[#2B2521] mt-1">{milestone.title}</h4>
                        </div>
                        <span className="text-xs font-bold text-[#1D4ED8]">{pct}% Done</span>
                      </div>

                      <div className="w-full h-2 bg-[#E8E2D5] rounded-full overflow-hidden">
                        <div className="h-full bg-[#1D4ED8] rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#78716C]">
                        <span>Progress: {milestone.completed_count} / {milestone.target_count}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateCareerMilestoneProgress(milestone.id, Math.max(0, milestone.completed_count - 1))}
                            className="px-2 py-0.5 rounded border border-[#E8E2D5] hover:bg-white text-[11px]"
                          >
                            -1
                          </button>
                          <button
                            onClick={() => updateCareerMilestoneProgress(milestone.id, milestone.completed_count + 1)}
                            className="px-2.5 py-0.5 rounded bg-[#1D4ED8] text-white text-[11px] font-bold"
                          >
                            +1
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PILLAR 4: FINANCIAL DEVELOPMENT */}
      {activePillar === 'finance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveFinance} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#A16207]" /> Record Transaction
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#FAF8F5] text-[#78716C] border border-[#E8E2D5]">
                <Lock className="w-2.5 h-2.5 text-[#C2820C]" /> Private
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Type</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setFinType('expense')}
                  className={`py-1.5 rounded-lg border font-semibold ${
                    finType === 'expense' ? 'bg-[#FDF2F0] text-[#C2410C] border-[#F5C2BC]' : 'bg-[#FAF8F5] border-[#E8E2D5]'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setFinType('income')}
                  className={`py-1.5 rounded-lg border font-semibold ${
                    finType === 'income' ? 'bg-[#EBF5ED] text-[#15803D] border-[#B7E4BE]' : 'bg-[#FAF8F5] border-[#E8E2D5]'
                  }`}
                >
                  Income
                </button>
                <button
                  type="button"
                  onClick={() => setFinType('savings_deposit')}
                  className={`py-1.5 rounded-lg border font-semibold ${
                    finType === 'savings_deposit' ? 'bg-[#FEFCE8] text-[#A16207] border-[#FEF08A]' : 'bg-[#FAF8F5] border-[#E8E2D5]'
                  }`}
                >
                  Savings
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={finAmount}
                  onChange={(e) => setFinAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Category</label>
                <select
                  value={finCategory}
                  onChange={(e) => setFinCategory(e.target.value as any)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
                >
                  <option value="Learning">Learning / Books</option>
                  <option value="Food">Food / Groceries</option>
                  <option value="Tech">Tech / Tools</option>
                  <option value="Health">Health &amp; Gym</option>
                  <option value="Investment">Investment</option>
                  <option value="Misc">Miscellaneous</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Description</label>
              <input
                type="text"
                value={finDesc}
                onChange={(e) => setFinDesc(e.target.value)}
                placeholder="e.g. AWS Cloud subscription, Coding textbook"
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#A16207] hover:bg-[#854D0E] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Record Entry
            </button>
          </form>

          {/* Financial Overview */}
          <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
              <span>Private Financial Records ({currentUser.full_name})</span>
              <span className="text-xs text-[#A16207] font-semibold">{userFinances.length} records</span>
            </h3>

            {userFinances.length === 0 ? (
              <p className="text-xs text-[#78716C] py-12 text-center italic">No financial records logged. Track your savings and expenses securely.</p>
            ) : (
              <div className="space-y-3">
                {userFinances.map((rec) => (
                  <div key={rec.id} className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-[#2B2521]">{rec.category}</span>
                        <span className="text-[11px] text-[#78716C]">• {rec.date}</span>
                      </div>
                      {rec.description && <p className="text-[11px] text-[#78716C] mt-0.5">{rec.description}</p>}
                    </div>

                    <span className={`text-xs font-bold ${
                      rec.type === 'income' ? 'text-[#15803D]' : rec.type === 'savings_deposit' ? 'text-[#C2820C]' : 'text-[#C2410C]'
                    }`}>
                      {rec.type === 'income' ? '+' : '-'}₹{rec.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PILLAR 5: SOCIAL DEVELOPMENT */}
      {activePillar === 'social' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveSocial} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#BE185D]" /> Record Kindness &amp; Social Time
            </h3>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Activity Type</label>
              <select
                value={socType}
                onChange={(e) => setSocType(e.target.value as any)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              >
                <option value="act_of_kindness">Act of Kindness</option>
                <option value="family_time">Family Time</option>
                <option value="friend_connect">Quality Time with Friends</option>
                <option value="volunteering">Volunteering &amp; Community Service</option>
                <option value="mentorship">Helping a Peer / Mentorship</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Title</label>
              <input
                type="text"
                required
                value={socTitle}
                onChange={(e) => setSocTitle(e.target.value)}
                placeholder="e.g. Helped junior with debugging, Dinner with family"
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Duration (Mins)</label>
              <input
                type="number"
                value={socDuration}
                onChange={(e) => setSocDuration(parseInt(e.target.value) || 0)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Personal Reflection</label>
              <textarea
                value={socReflection}
                onChange={(e) => setSocReflection(e.target.value)}
                placeholder="How did this connection foster empathy or gratitude?"
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#BE185D] hover:bg-[#9D174D] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Save Social Activity
            </button>
          </form>

          {/* Social History */}
          <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
              <span>Acts of Kindness &amp; Relationships ({currentUser.full_name})</span>
              <span className="text-xs text-[#BE185D] font-semibold">{userSocial.length} logs</span>
            </h3>

            {userSocial.length === 0 ? (
              <p className="text-xs text-[#78716C] py-12 text-center italic">No social or kindness activities logged yet. Record meaningful moments of connection!</p>
            ) : (
              <div className="space-y-3">
                {userSocial.map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-[#FDF2F8] text-[#BE185D] text-[10px] font-bold capitalize">
                        {item.activity_type.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[11px] text-[#78716C]">{item.date}</span>
                    </div>
                    <h4 className="text-xs font-bold text-[#2B2521]">{item.title}</h4>
                    {item.reflection && <p className="text-xs text-[#78716C] italic">&ldquo;{item.reflection}&rdquo;</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PILLAR 6: SPIRITUAL DEVELOPMENT */}
      {activePillar === 'spiritual' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveSpiritual} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#C2820C]" /> Daily Sadhana &amp; Spiritual Practice
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#FAF8F5] text-[#78716C] border border-[#E8E2D5]">
                <Lock className="w-2.5 h-2.5 text-[#C2820C]" /> Private
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Practice Type</label>
              <select
                value={spiType}
                onChange={(e) => setSpiType(e.target.value as any)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              >
                <option value="meditation">Meditation &amp; Breathwork</option>
                <option value="scripture_reading">Spiritual Reading (Gita / Texts)</option>
                <option value="chanting">Mantra Chanting &amp; Japa</option>
                <option value="prayer">Prayer &amp; Worship</option>
                <option value="seva">Selfless Service (Seva)</option>
                <option value="reflection">Spiritual Journal &amp; Gratitude</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Practice Title</label>
              <input
                type="text"
                required
                value={spiTitle}
                onChange={(e) => setSpiTitle(e.target.value)}
                placeholder="e.g. Gita Chapter 2, Gayatri Japa"
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Duration (Mins)</label>
                <input
                  type="number"
                  value={spiDuration}
                  onChange={(e) => setSpiDuration(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Count / Pages</label>
                <input
                  type="number"
                  value={spiCountPages}
                  onChange={(e) => setSpiCountPages(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Private Reflection Notes</label>
              <textarea
                value={spiNotes}
                onChange={(e) => setSpiNotes(e.target.value)}
                placeholder="Insights, calm state achieved, or contemplation on equanimity..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#C2820C] hover:bg-[#A16207] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Record Sadhana
            </button>
          </form>

          {/* Spiritual History */}
          <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
              <span>Personal Spiritual Journal ({currentUser.full_name})</span>
              <span className="text-xs text-[#C2820C] font-semibold">{userSpiritual.length} sessions</span>
            </h3>

            {userSpiritual.length === 0 ? (
              <p className="text-xs text-[#78716C] py-12 text-center italic">No spiritual practices recorded yet. Track your meditation or reading routines.</p>
            ) : (
              <div className="space-y-3">
                {userSpiritual.map((item) => (
                  <div key={item.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md bg-[#FDF7E7] text-[#9A6700] text-[10px] font-bold capitalize">
                        {item.practice_type.replace(/_/g, ' ')} ({item.duration_mins}m)
                      </span>
                      <span className="text-[11px] text-[#78716C]">{item.date}</span>
                    </div>
                    <h4 className="text-xs font-bold text-[#2B2521]">{item.title}</h4>
                    {item.count_or_pages > 0 && (
                      <p className="text-[11px] text-[#78716C]">Count/Pages: {item.count_or_pages}</p>
                    )}
                    {item.notes && <p className="text-xs text-[#2B2521] italic">&ldquo;{item.notes}&rdquo;</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
