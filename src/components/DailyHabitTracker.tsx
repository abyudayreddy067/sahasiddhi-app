'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, calculateAchievementScore } from '@/lib/scoring';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Save,
  Check,
  Lock,
  MessageSquare,
  Sparkles,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DailyHabitTracker: React.FC = () => {
  const {
    currentUser,
    friends,
    tasks,
    targets,
    taskLogs,
    selectedDate,
    setSelectedDate,
    updateTaskLog
  } = useApp();

  const otherFriend = friends.find((f) => f.id !== currentUser.id) || friends[1];
  const [activeNotesTaskId, setActiveNotesTaskId] = useState<string | null>(null);
  const [noteContent, setNoteContent] = useState<string>('');
  const [isPrivateNote, setIsPrivateNote] = useState<boolean>(false);
  const [saveIndicator, setSaveIndicator] = useState<string | null>(null);

  // Navigate dates dynamically across all months & leap years
  const handleDateShift = (days: number) => {
    const cur = new Date(selectedDate);
    cur.setDate(cur.getDate() + days);
    setSelectedDate(cur.toISOString().split('T')[0]);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];
  const isFuture = new Date(selectedDate) > new Date();

  const handleValueChange = (taskId: string, valStr: string) => {
    let actualVal: number | null = null;
    if (valStr.trim() !== '') {
      actualVal = parseFloat(valStr);
      if (isNaN(actualVal)) actualVal = null;
    }
    updateTaskLog(taskId, selectedDate, actualVal);
    setSaveIndicator(taskId);
    setTimeout(() => setSaveIndicator(null), 1500);
  };

  const handleBooleanToggle = (taskId: string, currentVal: number | null) => {
    const nextVal = currentVal && currentVal >= 1 ? 0 : 1;
    updateTaskLog(taskId, selectedDate, nextVal);
    if (nextVal === 1) {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
    }
    setSaveIndicator(taskId);
    setTimeout(() => setSaveIndicator(null), 1500);
  };

  const openNotesModal = (taskId: string) => {
    const log = taskLogs.find((l) => l.task_id === taskId && l.user_id === currentUser.id && l.date === selectedDate);
    setActiveNotesTaskId(taskId);
    setNoteContent(log?.notes || '');
    setIsPrivateNote(log?.is_private_notes || false);
  };

  const saveNote = () => {
    if (!activeNotesTaskId) return;
    const log = taskLogs.find((l) => l.task_id === activeNotesTaskId && l.user_id === currentUser.id && l.date === selectedDate);
    updateTaskLog(activeNotesTaskId, selectedDate, log?.actual_value ?? null, noteContent, isPrivateNote);
    setActiveNotesTaskId(null);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Date Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleDateShift(-1)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-950/80 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-semibold text-white outline-none cursor-pointer focus:border-indigo-500"
            />
          </div>

          <button
            onClick={() => handleDateShift(1)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              isToday
                ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/50'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
          >
            Jump to Today
          </button>
        </div>

        {isFuture && (
          <span className="text-xs px-3 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/20 rounded-full font-medium flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Future Date — records will not penalize missed statistics
          </span>
        )}
      </div>

      {/* Daily Tracker Master Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-xl shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              Shared Habit Tracker ({selectedDate})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Instant auto-save & realtime sync for both {currentUser.full_name.split(' ')[0]} and {otherFriend.full_name.split(' ')[0]}
            </p>
          </div>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" /> All inputs save automatically
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-6">Habit & Category</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Your Target</th>
                <th className="py-3 px-6 bg-indigo-950/20 border-l border-r border-indigo-900/40">Your Actual Entry</th>
                <th className="py-3 px-4">{otherFriend.full_name.split(' ')[0]}&apos;s Target</th>
                <th className="py-3 px-6 bg-slate-950/40">{otherFriend.full_name.split(' ')[0]}&apos;s Actual</th>
                <th className="py-3 px-4 text-center">Notes</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80">
              {tasks.map((task) => {
                const targetCurrentUser = resolveEffectiveTarget(targets, task.id, currentUser.id, selectedDate);
                const targetOther = resolveEffectiveTarget(targets, task.id, otherFriend.id, selectedDate);

                const logCurrent = taskLogs.find(
                  (l) => l.task_id === task.id && l.user_id === currentUser.id && l.date === selectedDate
                );
                const actualCurrent = logCurrent?.actual_value ?? null;
                const scoreCurrent = calculateAchievementScore(task, targetCurrentUser, actualCurrent);

                const logOther = taskLogs.find(
                  (l) => l.task_id === task.id && l.user_id === otherFriend.id && l.date === selectedDate
                );
                const actualOther = logOther?.actual_value ?? null;
                const scoreOther = calculateAchievementScore(task, targetOther, actualOther);

                const isOwner = task.owner_id === currentUser.id;
                const ownerFriend = friends.find((f) => f.id === task.owner_id);

                return (
                  <tr key={task.id} className="hover:bg-slate-800/30 transition-colors">
                    {/* Habit Info */}
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="font-semibold text-white text-sm">{task.title}</span>
                        <span className="text-xs text-slate-400 mt-0.5">{task.description}</span>
                        <span className="text-[10px] text-indigo-400 mt-1 font-mono uppercase">
                          {task.measurement_type} • {task.scoring_direction.replace('_', ' ')}
                        </span>
                      </div>
                    </td>

                    {/* Owner Badge */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
                        isOwner ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                        {ownerFriend?.full_name.split(' ')[0] || 'Friend'} {isOwner ? '(You)' : ''}
                      </span>
                    </td>

                    {/* Current User Target */}
                    <td className="py-4 px-4 whitespace-nowrap text-slate-300 font-medium">
                      {task.measurement_type === 'max_limit' ? 'Max ' : ''}
                      {targetCurrentUser} {task.unit}
                    </td>

                    {/* Current User Actual Input (INLINE EDITING) */}
                    <td className="py-4 px-6 bg-indigo-950/10 border-l border-r border-indigo-900/30">
                      <div className="flex items-center gap-3">
                        {task.measurement_type === 'boolean' ? (
                          <button
                            onClick={() => handleBooleanToggle(task.id, actualCurrent)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              actualCurrent && actualCurrent >= 1
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
                                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                            }`}
                          >
                            <Check className={`w-3.5 h-3.5 ${actualCurrent && actualCurrent >= 1 ? 'text-emerald-400' : 'text-slate-500'}`} />
                            {actualCurrent && actualCurrent >= 1 ? 'Completed' : 'Pending'}
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              step="any"
                              value={actualCurrent !== null ? actualCurrent : ''}
                              placeholder="Blank"
                              onChange={(e) => handleValueChange(task.id, e.target.value)}
                              className="w-24 bg-slate-950 border border-slate-700 focus:border-indigo-500 rounded-lg px-2.5 py-1 text-sm font-semibold text-white outline-none"
                            />
                            <span className="text-xs text-slate-400 font-medium">{task.unit}</span>
                          </div>
                        )}

                        {saveIndicator === task.id && (
                          <span className="text-[10px] text-emerald-400 animate-pulse font-medium">Saved</span>
                        )}

                        {scoreCurrent.isCompleted && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                            100%
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Friend Target */}
                    <td className="py-4 px-4 whitespace-nowrap text-slate-400">
                      {task.measurement_type === 'max_limit' ? 'Max ' : ''}
                      {targetOther} {task.unit}
                    </td>

                    {/* Friend Actual (Read-only for other friend) */}
                    <td className="py-4 px-6 bg-slate-950/20 whitespace-nowrap">
                      {task.measurement_type === 'boolean' ? (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                          actualOther && actualOther >= 1 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800/80 text-slate-400'
                        }`}>
                          {actualOther && actualOther >= 1 ? 'Completed' : 'Pending'}
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-200">
                            {actualOther !== null ? actualOther : '—'}
                          </span>
                          <span className="text-xs text-slate-500">{task.unit}</span>
                          {scoreOther.isCompleted && (
                            <span className="text-[10px] text-emerald-400 font-bold">✓</span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Notes & Privacy button */}
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => openNotesModal(task.id)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          logCurrent?.notes
                            ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                        title="Add/View Daily Notes"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes Modal Dialog */}
      {activeNotesTaskId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              Daily Reflection Note
            </h4>
            <textarea
              rows={4}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="What went well? Any obstacles, lessons or thoughts today..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 outline-none focus:border-indigo-500"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPrivateNote}
                  onChange={(e) => setIsPrivateNote(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-0"
                />
                <Lock className="w-3.5 h-3.5 text-amber-400" /> Keep Private (Hidden from Friend)
              </label>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveNotesTaskId(null)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={saveNote}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-md"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
