'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  FileText,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  HelpCircle,
  Award,
  Lock
} from 'lucide-react';

export const SundayLifeAuditView: React.FC = () => {
  const { currentUser, selectedDate, lifeAudits, saveLifeAudit } = useApp();

  const [auditType, setAuditType] = useState<'sunday_review' | 'monthly_audit'>('sunday_review');
  const [periodLabel, setPeriodLabel] = useState('2026-W48');

  // 9 Core Sunday Reflection Questions
  const [qAccomplishments, setQAccomplishments] = useState('');
  const [qLearnings, setQLearnings] = useState('');
  const [qTimeWasters, setQTimeWasters] = useState('');
  const [qHealth, setQHealth] = useState('');
  const [qCareer, setQCareer] = useState('');
  const [qSpiritual, setQSpiritual] = useState('');
  const [qRelationships, setQRelationships] = useState('');
  const [qMistakes, setQMistakes] = useState('');
  const [qPriorities, setQPriorities] = useState('');

  const userAudits = lifeAudits.filter((a) => a.user_id === currentUser.id);

  const handleSaveAudit = (e: React.FormEvent) => {
    e.preventDefault();
    saveLifeAudit({
      user_id: currentUser.id,
      audit_type: auditType,
      period_label: periodLabel,
      q_accomplishments: qAccomplishments,
      q_learnings: qLearnings,
      q_time_wasters: qTimeWasters,
      q_health_review: qHealth,
      q_career_review: qCareer,
      q_spiritual_review: qSpiritual,
      q_relationship_review: qRelationships,
      q_mistakes_avoid: qMistakes,
      q_top_priorities: qPriorities,
      pillar_scores: {
        physical: 80,
        mental: 75,
        career: 85,
        finance: 70,
        social: 80,
        spiritual: 90
      },
      is_private: true
    });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <FileText className="w-4 h-4 text-[#C2820C]" />
              <span>Dedicated Reflection Ritual</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Sunday Life Review &amp; Monthly Audit
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              End every week with intentional stillness. Synthesize actual accomplishments, identify wasted hours, calibrate physical and spiritual states, and declare top 3 priorities for next week.
            </p>
          </div>

          <div className="flex items-center p-1 bg-[#EFEAE1] rounded-xl border border-[#DFD7C7]">
            <button
              onClick={() => {
                setAuditType('sunday_review');
                setPeriodLabel('2026-W48');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                auditType === 'sunday_review' ? 'bg-white text-[#2B2521] shadow-xs' : 'text-[#78716C]'
              }`}
            >
              Sunday Review
            </button>
            <button
              onClick={() => {
                setAuditType('monthly_audit');
                setPeriodLabel('2026-11');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                auditType === 'monthly_audit' ? 'bg-white text-[#2B2521] shadow-xs' : 'text-[#78716C]'
              }`}
            >
              Monthly Audit
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Review Form with 9 Reflection Questions */}
        <form onSubmit={handleSaveAudit} className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E8E2D5] pb-3">
            <h3 className="text-base font-serif font-bold text-[#2B2521] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C2820C]" />
              {auditType === 'sunday_review' ? 'Sunday Life Review' : 'Monthly Comprehensive Audit'} ({periodLabel})
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#FAF8F5] text-[#78716C] border border-[#E8E2D5]">
              <Lock className="w-2.5 h-2.5 text-[#C2820C]" /> Private Reflections
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#2B2521] block mb-1">
                1. What did I accomplish this period?
              </label>
              <textarea
                value={qAccomplishments}
                onChange={(e) => setQAccomplishments(e.target.value)}
                placeholder="Key goals completed, milestones reached..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2B2521] block mb-1">
                2. What did I learn?
              </label>
              <textarea
                value={qLearnings}
                onChange={(e) => setQLearnings(e.target.value)}
                placeholder="New technical concepts, books or mindset insights..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2B2521] block mb-1">
                3. Where did I waste time?
              </label>
              <textarea
                value={qTimeWasters}
                onChange={(e) => setQTimeWasters(e.target.value)}
                placeholder="Unconscious scrolling, hesitation, disorganized schedule..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2B2521] block mb-1">
                4. Did I take care of my physical health?
              </label>
              <textarea
                value={qHealth}
                onChange={(e) => setQHealth(e.target.value)}
                placeholder="Workouts, step consistency, sleep schedule, hydration..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2B2521] block mb-1">
                5. Did I make progress in my career &amp; studies?
              </label>
              <textarea
                value={qCareer}
                onChange={(e) => setQCareer(e.target.value)}
                placeholder="DSA problems solved, projects built, interview preparation..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2B2521] block mb-1">
                6. Did I spend time on spiritual development?
              </label>
              <textarea
                value={qSpiritual}
                onChange={(e) => setQSpiritual(e.target.value)}
                placeholder="Daily sadhana, Gita reflection, mindfulness, breathwork..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2B2521] block mb-1">
                7. Did I nurture my relationships &amp; family?
              </label>
              <textarea
                value={qRelationships}
                onChange={(e) => setQRelationships(e.target.value)}
                placeholder="Time with loved ones, acts of kindness, patience..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#2B2521] block mb-1">
                8. What mistake should I avoid repeating?
              </label>
              <textarea
                value={qMistakes}
                onChange={(e) => setQMistakes(e.target.value)}
                placeholder="Anticipate pitfalls and build guardrails..."
                rows={2}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#E8E2D5]">
            <label className="text-xs font-bold text-[#15803D] block mb-1">
              9. What are my top 3 non-negotiable priorities for next week?
            </label>
            <textarea
              required
              value={qPriorities}
              onChange={(e) => setQPriorities(e.target.value)}
              placeholder="1. Complete DSA Binary Trees module&#10;2. 5 days of 8,000 steps&#10;3. Morning meditation without phone"
              rows={3}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none font-semibold"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#C2820C] hover:bg-[#A16207] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            Save Sunday Life Review
          </button>
        </form>

        {/* Saved Reviews History */}
        <div className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
            <span>Past Reviews ({currentUser.full_name})</span>
            <span className="text-xs text-[#C2820C] font-semibold">{userAudits.length} reviews</span>
          </h3>

          {userAudits.length === 0 ? (
            <p className="text-xs text-[#78716C] py-16 text-center italic">
              No reviews stored yet. Fill out your Sunday reflection to establish a permanent record of personal evolution.
            </p>
          ) : (
            <div className="space-y-3">
              {userAudits.map((audit) => (
                <div key={audit.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2B2521] font-serif capitalize">
                      {audit.audit_type.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E8E2D5] text-[#78716C]">
                      {audit.period_label}
                    </span>
                  </div>

                  {audit.q_top_priorities && (
                    <div className="text-[11px] text-[#15803D] pt-1">
                      <strong>Priorities:</strong>
                      <p className="whitespace-pre-line text-[#2B2521] mt-0.5">{audit.q_top_priorities}</p>
                    </div>
                  )}

                  {audit.q_accomplishments && (
                    <div className="text-[11px] text-[#78716C] pt-1 border-t border-[#E8E2D5]/60">
                      <strong>Accomplished:</strong> {audit.q_accomplishments}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
