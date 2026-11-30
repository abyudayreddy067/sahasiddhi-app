'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  HeartPulse,
  Brain,
  GraduationCap,
  Wallet,
  Users,
  Flame,
  Activity,
  Sparkles,
  TrendingUp,
  Compass,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const LifeBalanceDashboardView: React.FC = () => {
  const {
    currentUser,
    friends,
    tasks,
    targets,
    taskLogs,
    physicalLogs,
    mentalLogs,
    careerMilestones,
    financialRecords,
    socialLogs,
    spiritualLogs,
    visionGoals,
    setActiveTab
  } = useApp();

  // Metrics across the 6 Pillars for viewing user
  const userPhys = physicalLogs.filter((p) => p.user_id === currentUser.id);
  const userMental = mentalLogs.filter((m) => m.user_id === currentUser.id);
  const userCareer = careerMilestones.filter((c) => c.user_id === currentUser.id);
  const userFin = financialRecords.filter((f) => f.user_id === currentUser.id);
  const userSoc = socialLogs.filter((s) => s.user_id === currentUser.id);
  const userSpi = spiritualLogs.filter((sp) => sp.user_id === currentUser.id);

  // Pillar Health Calculations (normalized 0-100 without misleading reduction)
  const physScore = userPhys.length > 0 ? Math.min(100, userPhys.length * 20) : 0;
  const mentalScore = userMental.length > 0 ? Math.min(100, userMental.length * 20) : 0;
  const careerScore = userCareer.length > 0 ? Math.min(100, userCareer.length * 25) : 0;
  const finScore = userFin.length > 0 ? Math.min(100, userFin.length * 20) : 0;
  const socScore = userSoc.length > 0 ? Math.min(100, userSoc.length * 25) : 0;
  const spiScore = userSpi.length > 0 ? Math.min(100, userSpi.length * 20) : 0;

  const pillars = [
    {
      title: 'Physical Health',
      subtitle: 'Vitality, Steps & Sleep',
      score: physScore,
      icon: HeartPulse,
      color: '#15803D',
      bg: 'bg-[#EBF5ED]',
      border: 'border-[#B7E4BE]',
      detail: `${userPhys.length} logged sessions`
    },
    {
      title: 'Mental & Emotional',
      subtitle: 'Clarity, Gratitude & Peace',
      score: mentalScore,
      icon: Brain,
      color: '#6B21A8',
      bg: 'bg-[#F3EEFA]',
      border: 'border-[#D8C7EB]',
      detail: `${userMental.length} check-ins recorded`
    },
    {
      title: 'Career & Knowledge',
      subtitle: 'DSA, System Design & Projects',
      score: careerScore,
      icon: GraduationCap,
      color: '#1D4ED8',
      bg: 'bg-[#EFF6FF]',
      border: 'border-[#BFDBFE]',
      detail: `${userCareer.length} milestones active`
    },
    {
      title: 'Financial Independence',
      subtitle: 'Savings, Budgets & Assets',
      score: finScore,
      icon: Wallet,
      color: '#A16207',
      bg: 'bg-[#FEFCE8]',
      border: 'border-[#FEF08A]',
      detail: `${userFin.length} transactions recorded`
    },
    {
      title: 'Social & Kindness',
      subtitle: 'Family, Mentorship & Service',
      score: socScore,
      icon: Users,
      color: '#BE185D',
      bg: 'bg-[#FDF2F8]',
      border: 'border-[#FBCFE8]',
      detail: `${userSoc.length} moments of connection`
    },
    {
      title: 'Spiritual Growth',
      subtitle: 'Sadhana, Meditation & Japa',
      score: spiScore,
      icon: Flame,
      color: '#C2820C',
      bg: 'bg-[#FDF7E7]',
      border: 'border-[#F3DE9A]',
      detail: `${userSpi.length} sadhana sessions`
    }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <Activity className="w-4 h-4 text-[#C2820C]" />
              <span>Multi-Dimensional Life Balance Wheel</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Life Balance Dashboard ({currentUser.full_name})
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              SahaSiddhi monitors all six dimensions independently without collapsing human complexity into a single false metric.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('six-pillars')}
              className="px-4 py-2 bg-[#C2820C] hover:bg-[#A16207] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <span>Manage Pillars</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Six Pillars Balance Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-2xl ${pillar.bg} border ${pillar.border} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" style={{ color: pillar.color }} />
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${pillar.bg} ${pillar.border}`} style={{ color: pillar.color }}>
                    {pillar.score}% Activity
                  </span>
                </div>

                <h3 className="text-sm font-serif font-bold text-[#2B2521] mt-3">{pillar.title}</h3>
                <p className="text-xs text-[#78716C] mt-0.5">{pillar.subtitle}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E8E2D5]">
                <div className="w-full h-2 bg-[#FAF8F5] border border-[#E8E2D5] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pillar.score}%`, backgroundColor: pillar.color }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                  <span>Status: {pillar.detail}</span>
                  <span className="font-semibold">{pillar.score > 50 ? 'Strong Focus' : 'Needs Nurturing'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trajectory & Weekly Sync Link */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm space-y-3">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#C2820C]" /> Long-Term Vision Milestones
          </h3>
          <p className="text-xs text-[#78716C]">
            You have {visionGoals.filter((g) => g.user_id === currentUser.id).length} long-term goals anchored across 1-year, 3-year, and 5-year horizons.
          </p>
          <button
            onClick={() => setActiveTab('life-vision')}
            className="text-xs font-semibold text-[#C2820C] hover:underline flex items-center gap-1 pt-1"
          >
            <span>Open Life Vision Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm space-y-3">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" /> Sunday Review &amp; Monthly Audit
          </h3>
          <p className="text-xs text-[#78716C]">
            Review your weekly balance every Sunday evening with 9 core reflective questions to recalibrate focus.
          </p>
          <button
            onClick={() => setActiveTab('sunday-audit')}
            className="text-xs font-semibold text-[#15803D] hover:underline flex items-center gap-1 pt-1"
          >
            <span>Open Sunday Life Review</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
