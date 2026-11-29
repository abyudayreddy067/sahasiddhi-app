'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, evaluateFrequencyProgress, getMonthBoundaries } from '@/lib/frequencyScoring';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const InteractiveCalendarView: React.FC = () => {
  const { friends, tasks, targets, taskLogs, exceptions, selectedDate, setSelectedDate } = useApp();

  const [currentDateObj, setCurrentDateObj] = useState(new Date(selectedDate || '2026-11-29'));
  const [selectedFriendId, setSelectedFriendId] = useState<string>(friends[0].id);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('all');

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const year = currentDateObj.getFullYear();
  const month = currentDateObj.getMonth();

  const handleMonthShift = (delta: number) => {
    const next = new Date(currentDateObj);
    next.setMonth(next.getMonth() + delta);
    setCurrentDateObj(next);
  };

  const { monthDates } = getMonthBoundaries(currentDateObj.toISOString().split('T')[0]);
  const firstDayWeekday = new Date(year, month, 1).getDay(); // 0 = Sun

  const todayStr = new Date().toISOString().split('T')[0];
  const activeTasks = tasks.filter((t) => {
    if (!t.is_active) return false;
    if (selectedTaskId !== 'all' && t.id !== selectedTaskId) return false;
    return true;
  });

  const getDayStatus = (dStr: string) => {
    if (activeTasks.length === 0) return 'no_tasks';

    let scheduledCount = 0;
    let completedCount = 0;

    activeTasks.forEach((task) => {
      const target = resolveEffectiveTarget(targets, task.id, selectedFriendId, dStr);
      if (!target) return;

      const progress = evaluateFrequencyProgress(task, target, taskLogs, exceptions, dStr);
      if (progress.status !== 'not_scheduled') {
        scheduledCount++;
        const log = taskLogs.find((l) => l.task_id === task.id && l.user_id === selectedFriendId && l.date === dStr);
        if (log?.is_completed || progress.status === 'target_achieved' || progress.status === 'target_exceeded') {
          completedCount++;
        }
      }
    });

    if (scheduledCount === 0) return 'not_scheduled';
    if (completedCount === scheduledCount) return 'completed';
    if (dStr < todayStr) return 'missed';
    return 'pending';
  };

  const selectedDayTasks = activeTasks.map((task) => {
    const target = resolveEffectiveTarget(targets, task.id, selectedFriendId, selectedDate);
    const progress = target ? evaluateFrequencyProgress(task, target, taskLogs, exceptions, selectedDate) : null;
    const log = taskLogs.find((l) => l.task_id === task.id && l.user_id === selectedFriendId && l.date === selectedDate);
    return { task, target, progress, log };
  });

  const scheduledToday = selectedDayTasks.filter((t) => t.progress && t.progress.status !== 'not_scheduled');
  const completedToday = scheduledToday.filter((t) => t.log?.is_completed);
  const dailyPct = scheduledToday.length > 0 ? Math.round((completedToday.length / scheduledToday.length) * 100) : 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Month Navigator Card */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <CalendarIcon className="w-4 h-4" />
              <span>Interactive Calendar</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              {monthNames[month]} {year}
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-0.5">
              Green for completed targets, neutral for pending, red for missed scheduled targets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleMonthShift(-1)}
              className="p-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#EFEAE1] border border-[#E8E2D5] text-[#2B2521] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-serif font-bold text-[#2B2521] px-2">
              {monthNames[month]}
            </span>
            <button
              onClick={() => handleMonthShift(1)}
              className="p-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#EFEAE1] border border-[#E8E2D5] text-[#2B2521] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-[#E8E2D5] text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#78716C]">Friend:</span>
            <select
              value={selectedFriendId}
              onChange={(e) => setSelectedFriendId(e.target.value)}
              className="bg-white border border-[#E8E2D5] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#2B2521] outline-none shadow-2xs"
            >
              {friends.map((f) => (
                <option key={f.id} value={f.id}>{f.full_name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#78716C]">Task:</span>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="bg-white border border-[#E8E2D5] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#2B2521] outline-none shadow-2xs"
            >
              <option value="all">All Shared Tasks</option>
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>

          {/* Legend */}
          <div className="sm:ml-auto flex items-center gap-4 text-xs font-medium text-[#78716C]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" /> Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C2410C]" /> Missed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E5A93C]" /> Pending
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E8E2D5]" /> Rest Day
            </span>
          </div>
        </div>
      </div>

      {/* Grid Calendar & Side Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm">
          <div className="grid grid-cols-7 gap-2 mb-3 text-center text-xs font-bold text-[#78716C] uppercase tracking-wider">
            <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
          </div>

          <div className="grid grid-cols-7 gap-2.5">
            {Array.from({ length: firstDayWeekday }).map((_, idx) => (
              <div key={`offset_${idx}`} className="h-16 rounded-2xl bg-transparent" />
            ))}

            {monthDates.map((dStr) => {
              const dayNum = parseInt(dStr.split('-')[2]);
              const status = getDayStatus(dStr);
              const isSelected = selectedDate === dStr;
              const isToday = todayStr === dStr;

              let statusBg = 'bg-[#FAF8F5] border-[#E8E2D5] text-[#2B2521]';
              if (status === 'completed') statusBg = 'bg-[#EBF5ED] border-[#B7E4BE] text-[#15803D]';
              else if (status === 'missed') statusBg = 'bg-[#FDF2F0] border-[#F5C2BC] text-[#C2410C]';
              else if (status === 'pending') statusBg = 'bg-[#FDF7E7] border-[#F3DE9A] text-[#9A6700]';

              return (
                <button
                  key={dStr}
                  onClick={() => setSelectedDate(dStr)}
                  className={`h-16 rounded-2xl border p-2 flex flex-col justify-between text-left transition-all ${statusBg} ${
                    isSelected ? 'ring-2 ring-[#C2820C] scale-102 shadow-sm font-bold' : 'hover:border-[#C2820C]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${isToday ? 'px-1.5 py-0.2 rounded-md bg-[#C2820C] text-white font-bold' : 'font-semibold'}`}>
                      {dayNum}
                    </span>
                    {status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />}
                    {status === 'missed' && <AlertCircle className="w-3.5 h-3.5 text-[#C2410C]" />}
                  </div>

                  <span className="text-[10px] capitalize font-medium opacity-80 truncate">
                    {status === 'no_tasks' ? '—' : status.replace(/_/g, ' ')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Details Sidebar */}
        <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="border-b border-[#E8E2D5] pb-3">
            <h3 className="text-sm font-serif font-bold text-[#2B2521]">
              Tasks on {selectedDate}
            </h3>
            <p className="text-xs text-[#78716C] mt-0.5">
              Daily Completion Rate: <strong className="text-[#C2820C]">{dailyPct}%</strong> ({completedToday.length}/{scheduledToday.length})
            </p>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-[#78716C] py-12 text-center">No tasks found for this date.</p>
            ) : (
              selectedDayTasks.map(({ task, target, log }) => {
                const isDone = log?.is_completed ?? false;
                return (
                  <div
                    key={task.id}
                    className="p-3.5 rounded-2xl border border-[#E8E2D5] bg-[#FAF8F5] space-y-1.5 text-xs shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif font-semibold text-[#2B2521]">{task.title}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isDone ? 'bg-[#EBF5ED] text-[#15803D] border border-[#B7E4BE]' : 'bg-[#EFEAE1] text-[#78716C] border border-[#E8E2D5]'
                      }`}>
                        {isDone ? 'Done' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#78716C] text-[11px]">
                      <span>Target: {target?.target_value} {task.unit}</span>
                      <span>Actual: {log?.actual_value !== null ? `${log?.actual_value} ${task.unit}` : 'Blank'}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
