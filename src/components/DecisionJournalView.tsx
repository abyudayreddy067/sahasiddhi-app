'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Scale,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

export const DecisionJournalView: React.FC = () => {
  const { currentUser, decisionLogs, saveDecisionLog } = useApp();

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [situation, setSituation] = useState('');
  const [optionsConsidered, setOptionsConsidered] = useState('');
  const [finalChoice, setFinalChoice] = useState('');
  const [reasoning, setReasoning] = useState('');
  const [expectedOutcome, setExpectedOutcome] = useState('');
  const [reviewDate, setReviewDate] = useState('2026-12-30');

  // Retrospective editing
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
  const [actualOutcome, setActualOutcome] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');

  const userDecisions = decisionLogs.filter((d) => d.user_id === currentUser.id);

  const handleSaveDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !finalChoice.trim()) return;

    saveDecisionLog({
      user_id: currentUser.id,
      title,
      date,
      situation,
      options_considered: optionsConsidered,
      final_choice: finalChoice,
      reasoning,
      expected_outcome: expectedOutcome,
      review_date: reviewDate,
      is_reviewed: false
    });

    setTitle('');
    setSituation('');
    setOptionsConsidered('');
    setFinalChoice('');
    setReasoning('');
    setExpectedOutcome('');
  };

  const handleSaveRetrospective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReviewId) return;

    const existing = userDecisions.find((d) => d.id === activeReviewId);
    if (!existing) return;

    saveDecisionLog({
      ...existing,
      actual_outcome: actualOutcome,
      lessons_learned: lessonsLearned,
      is_reviewed: true
    });

    setActiveReviewId(null);
    setActualOutcome('');
    setLessonsLearned('');
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <Scale className="w-4 h-4 text-[#C2820C]" />
              <span>Cognitive Clarity &amp; Retrospectives</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Decision Journal
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              Document critical choices at the moment of decision. Revisit after 30-90 days to evaluate mental models versus actual outcomes.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2D5] text-xs font-medium text-[#78716C]">
            <Clock className="w-4 h-4 text-[#C2820C]" />
            <span>Decisions Logged: {userDecisions.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* New Decision Form */}
        <form onSubmit={handleSaveDecision} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#C2820C]" /> Log Significant Decision
          </h3>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Decision Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Choose between 2 internship offers, DSA vs Fullstack focus"
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Revisit Review Date</label>
              <input
                type="date"
                value={reviewDate}
                onChange={(e) => setReviewDate(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Context &amp; Situation</label>
            <textarea
              required
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="What problem or opportunity are you navigating right now?"
              rows={2}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Options Considered</label>
            <textarea
              required
              value={optionsConsidered}
              onChange={(e) => setOptionsConsidered(e.target.value)}
              placeholder="Option A vs Option B..."
              rows={2}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Final Choice &amp; Core Reasoning</label>
            <input
              type="text"
              required
              value={finalChoice}
              onChange={(e) => setFinalChoice(e.target.value)}
              placeholder="The path selected and why"
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Expected Outcome</label>
            <textarea
              value={expectedOutcome}
              onChange={(e) => setExpectedOutcome(e.target.value)}
              placeholder="What do you predict will happen in 30-60 days?"
              rows={2}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#C2820C] hover:bg-[#A16207] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            Record Decision
          </button>
        </form>

        {/* Decisions History & Retrospective Review */}
        <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
            <span>Decision Log &amp; Retrospectives ({currentUser.full_name})</span>
            <span className="text-xs text-[#C2820C] font-semibold">{userDecisions.length} entries</span>
          </h3>

          {userDecisions.length === 0 ? (
            <p className="text-xs text-[#78716C] py-16 text-center italic">
              No decisions recorded yet. Document your significant educational, project or life decisions!
            </p>
          ) : (
            <div className="space-y-4">
              {userDecisions.map((dec) => (
                <div key={dec.id} className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#78716C] font-semibold block">{dec.date}</span>
                      <h4 className="text-sm font-serif font-bold text-[#2B2521]">{dec.title}</h4>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      dec.is_reviewed
                        ? 'bg-[#EBF5ED] text-[#15803D] border-[#B7E4BE]'
                        : 'bg-[#FDF7E7] text-[#9A6700] border-[#F3DE9A]'
                    }`}>
                      {dec.is_reviewed ? 'Retrospective Complete' : 'Pending Revisit'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white border border-[#E8E2D5]">
                      <span className="text-[10px] font-bold text-[#78716C] uppercase block mb-0.5">Choice Made</span>
                      <p className="text-[#2B2521] font-semibold">{dec.final_choice}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-[#E8E2D5]">
                      <span className="text-[10px] font-bold text-[#78716C] uppercase block mb-0.5">Expected Outcome</span>
                      <p className="text-[#78716C]">{dec.expected_outcome || 'None recorded'}</p>
                    </div>
                  </div>

                  {dec.is_reviewed ? (
                    <div className="p-3.5 rounded-xl bg-[#EBF5ED]/60 border border-[#B7E4BE] text-xs space-y-1">
                      <span className="text-[10px] font-bold text-[#15803D] uppercase block">Actual Outcome &amp; Lessons</span>
                      <p className="text-[#2B2521]"><strong>Result:</strong> {dec.actual_outcome}</p>
                      {dec.lessons_learned && <p className="text-[#78716C] italic"><strong>Insight:</strong> {dec.lessons_learned}</p>}
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-[#E8E2D5] flex items-center justify-between text-xs">
                      <span className="text-[#78716C]">Review scheduled: {dec.review_date || 'Upcoming'}</span>
                      <button
                        onClick={() => setActiveReviewId(dec.id)}
                        className="px-3 py-1 bg-white border border-[#C2820C] text-[#C2820C] hover:bg-[#FAF5EC] rounded-lg font-semibold transition-colors"
                      >
                        Complete Retrospective
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Retrospective Modal */}
      {activeReviewId && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveRetrospective}
            className="bg-white border border-[#E8E2D5] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-serif font-bold text-[#2B2521] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#C2820C]" /> Complete Decision Retrospective
            </h3>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">What was the actual outcome?</label>
              <textarea
                required
                value={actualOutcome}
                onChange={(e) => setActualOutcome(e.target.value)}
                placeholder="How did this choice unfold in reality?"
                rows={3}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Lessons Learned &amp; Mental Models</label>
              <textarea
                value={lessonsLearned}
                onChange={(e) => setLessonsLearned(e.target.value)}
                placeholder="What principle will guide similar future decisions?"
                rows={3}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8E2D5]">
              <button
                type="button"
                onClick={() => setActiveReviewId(null)}
                className="px-4 py-2 text-xs text-[#78716C]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#C2820C] text-white text-xs font-semibold rounded-xl shadow-xs"
              >
                Save Retrospective
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
