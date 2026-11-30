'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Smartphone,
  Plus,
  Moon,
  Sun,
  ShieldAlert,
  Clock,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export const DigitalDisciplineView: React.FC = () => {
  const { currentUser, selectedDate, digitalLogs, saveDigitalLog } = useApp();

  const [screenTimeMins, setScreenTimeMins] = useState<number>(120);
  const [deepWorkMins, setDeepWorkMins] = useState<number>(180);
  const [noPhoneMorning, setNoPhoneMorning] = useState<boolean>(true);
  const [noPhoneBedtime, setNoPhoneBedtime] = useState<boolean>(true);
  const [distractionCount, setDistractionCount] = useState<number>(2);
  const [distractionNotes, setDistractionNotes] = useState<string>('');

  const userLogs = digitalLogs.filter((l) => l.user_id === currentUser.id);

  const handleSaveDigital = (e: React.FormEvent) => {
    e.preventDefault();
    saveDigitalLog({
      user_id: currentUser.id,
      date: selectedDate,
      screen_time_mins: screenTimeMins,
      deep_work_mins: deepWorkMins,
      no_phone_morning: noPhoneMorning,
      no_phone_bedtime: noPhoneBedtime,
      distraction_count: distractionCount,
      distraction_notes: distractionNotes
    });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <Smartphone className="w-4 h-4 text-[#C2820C]" />
              <span>Digital Wellness &amp; Deep Focus Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Discipline &amp; Digital Wellness
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              Guarding your attention is guarding your destiny. Track non-essential screen time, deep work hours, morning/bedtime phone boundaries, and distraction triggers.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2D5] text-xs font-medium text-[#78716C]">
            <Clock className="w-4 h-4 text-[#C2820C]" />
            <span>Viewing: {selectedDate}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Discipline Entry */}
        <form onSubmit={handleSaveDigital} className="lg:col-span-1 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#C2820C]" /> Record Attention Discipline
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Screen Time (Mins)</label>
              <input
                type="number"
                value={screenTimeMins}
                onChange={(e) => setScreenTimeMins(parseInt(e.target.value) || 0)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Deep Work (Mins)</label>
              <input
                type="number"
                value={deepWorkMins}
                onChange={(e) => setDeepWorkMins(parseInt(e.target.value) || 0)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>
          </div>

          {/* Routine Toggles */}
          <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2.5 text-xs">
            <span className="text-[11px] font-bold text-[#2B2521] block uppercase tracking-wider">
              Sacred Attention Routines
            </span>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="flex items-center gap-2 text-[#2B2521]">
                <Sun className="w-4 h-4 text-[#C2820C]" /> No-Phone Morning (First 60 mins)
              </span>
              <input
                type="checkbox"
                checked={noPhoneMorning}
                onChange={(e) => setNoPhoneMorning(e.target.checked)}
                className="accent-[#15803D] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="flex items-center gap-2 text-[#2B2521]">
                <Moon className="w-4 h-4 text-[#6B21A8]" /> No-Phone Bedtime (Last 45 mins)
              </span>
              <input
                type="checkbox"
                checked={noPhoneBedtime}
                onChange={(e) => setNoPhoneBedtime(e.target.checked)}
                className="accent-[#15803D] w-4 h-4"
              />
            </label>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Distraction Interruptions</label>
            <input
              type="number"
              value={distractionCount}
              onChange={(e) => setDistractionCount(parseInt(e.target.value) || 0)}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#78716C] block mb-1">Distraction Triggers / Observations</label>
            <textarea
              value={distractionNotes}
              onChange={(e) => setDistractionNotes(e.target.value)}
              placeholder="e.g. YouTube rabbit hole during compile time, checked phone when bored"
              rows={2}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#C2820C] hover:bg-[#A16207] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            Save Discipline Metrics
          </button>
        </form>

        {/* History & Analysis */}
        <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 space-y-4 shadow-sm">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
            <span>Logged Attention History ({currentUser.full_name})</span>
            <span className="text-xs text-[#C2820C] font-semibold">{userLogs.length} logs</span>
          </h3>

          {userLogs.length === 0 ? (
            <p className="text-xs text-[#78716C] py-16 text-center italic">
              No digital logs recorded yet. Start monitoring your deep focus hours!
            </p>
          ) : (
            <div className="space-y-3">
              {userLogs.map((log) => {
                const ratio = log.screen_time_mins > 0 ? (log.deep_work_mins / log.screen_time_mins).toFixed(1) : '∞';
                return (
                  <div key={log.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-[#2B2521]">{log.date}</span>
                      <div className="flex items-center gap-2">
                        {log.no_phone_morning && (
                          <span className="px-2 py-0.5 rounded-md bg-[#FAF5EC] text-[#A16207] text-[10px] font-bold">
                            ☀️ Clean Morning
                          </span>
                        )}
                        {log.no_phone_bedtime && (
                          <span className="px-2 py-0.5 rounded-md bg-[#F3EEFA] text-[#6B21A8] text-[10px] font-bold">
                            🌙 Clean Bedtime
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                      <div className="p-2.5 rounded-xl bg-white border border-[#E8E2D5]">
                        <span className="text-[10px] font-bold text-[#78716C] block">Deep Work</span>
                        <span className="text-sm font-serif font-bold text-[#15803D]">
                          {Math.floor(log.deep_work_mins / 60)}h {log.deep_work_mins % 60}m
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white border border-[#E8E2D5]">
                        <span className="text-[10px] font-bold text-[#78716C] block">Screen Time</span>
                        <span className="text-sm font-serif font-bold text-[#C2410C]">
                          {Math.floor(log.screen_time_mins / 60)}h {log.screen_time_mins % 60}m
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white border border-[#E8E2D5]">
                        <span className="text-[10px] font-bold text-[#78716C] block">Focus / Distraction</span>
                        <span className="text-sm font-serif font-bold text-[#2B2521]">
                          {ratio}x Ratio
                        </span>
                      </div>
                    </div>

                    {log.distraction_notes && (
                      <p className="text-[11px] text-[#78716C] italic pt-1">
                        &ldquo;{log.distraction_notes}&rdquo;
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
