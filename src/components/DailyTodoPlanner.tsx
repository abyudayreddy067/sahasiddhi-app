'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Priority } from '@/types/database';
import {
  ListTodo,
  Plus,
  CheckCircle2,
  Users,
  CheckSquare2,
  Square,
  Repeat,
  Calendar,
  Sparkles,
  UserCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DailyTodoPlanner: React.FC = () => {
  const { currentUser, friends, todos, addTodo, toggleTodoStatus, selectedDate } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string>(selectedDate || new Date().toISOString().split('T')[0]);
  const [assignTarget, setAssignTarget] = useState<'usr_nitish' | 'usr_abyuday' | 'both'>('usr_nitish');
  const [recurrence, setRecurrence] = useState<'today_only' | 'daily_recurring'>('today_only');

  const handleCreateTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const assignedArray =
      assignTarget === 'both'
        ? ['usr_nitish', 'usr_abyuday']
        : [assignTarget];

    addTodo({
      group_id: 'grp_sahasiddhi_core',
      title,
      description,
      priority,
      due_date: dueDate,
      status: 'not_started',
      is_shared: assignTarget === 'both',
      created_by: currentUser.id,
      assigned_to: assignedArray,
      recurrence,
      completed_dates: []
    });

    setTitle('');
    setDescription('');
    confetti({ particleCount: 25, spread: 50, origin: { y: 0.8 } });
  };

  const isAssignedToUser = (todo: any, userId: string) => {
    return todo.assigned_to?.includes(userId) || todo.created_by === userId;
  };

  // Check if a task is marked complete for selected date
  const isTodoCompleteOnDate = (todo: any, dateStr: string) => {
    if (todo.recurrence === 'daily_recurring') {
      return todo.completed_dates?.includes(dateStr) || false;
    }
    return todo.status === 'completed';
  };

  // Filters
  const myTodos = todos.filter((t) => isAssignedToUser(t, currentUser.id));
  const sharedBothTodos = todos.filter(
    (t) => t.assigned_to?.includes('usr_nitish') && t.assigned_to?.includes('usr_abyuday')
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Banner */}
      <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#A16207] uppercase tracking-wider mb-1">
              <ListTodo className="w-4 h-4 text-[#15803D]" />
              <span>Smart Task Assignment &amp; Continuity</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Daily To-Do &amp; Recurring Responsibilities
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              Assign tasks to Nitish, Abyuday, or Both. Choose whether a task is for today only or continues daily automatically.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2D5] text-xs font-medium text-[#78716C]">
            <Calendar className="w-4 h-4 text-[#C2820C]" />
            <span>Viewing Date: {selectedDate}</span>
          </div>
        </div>
      </div>

      {/* Add To-Do Card with Assignment & Recurrence */}
      <form onSubmit={handleCreateTodo} className="bg-white border border-[#E8E2D5] rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#C2820C]" /> Add Task or Responsibility
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <input
              type="text"
              required
              placeholder="e.g. Solve 3 LeetCode problems, Review OS notes, Grocery errand"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-2.5 text-sm text-[#2B2521] outline-none focus:border-[#C2820C]"
            />
          </div>

          <div>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-4 py-2.5 text-sm text-[#2B2521] outline-none focus:border-[#C2820C]"
            />
          </div>
        </div>

        {/* Dynamic Assignment: Nitish, Abyuday, or Both & Recurrence Choice */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {/* Assignment Selection */}
          <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2">
            <label className="text-xs font-bold text-[#2B2521] uppercase tracking-wider block">
              Assign To:
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setAssignTarget('usr_nitish')}
                className={`py-2 px-2.5 rounded-xl border text-center font-semibold transition-all ${
                  assignTarget === 'usr_nitish'
                    ? 'bg-[#C2820C] text-white border-[#C2820C] shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5] hover:text-[#2B2521]'
                }`}
              >
                Nitish
              </button>
              <button
                type="button"
                onClick={() => setAssignTarget('usr_abyuday')}
                className={`py-2 px-2.5 rounded-xl border text-center font-semibold transition-all ${
                  assignTarget === 'usr_abyuday'
                    ? 'bg-[#15803D] text-white border-[#15803D] shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5] hover:text-[#2B2521]'
                }`}
              >
                Abyuday
              </button>
              <button
                type="button"
                onClick={() => setAssignTarget('both')}
                className={`py-2 px-2.5 rounded-xl border text-center font-semibold transition-all ${
                  assignTarget === 'both'
                    ? 'bg-[#2B2521] text-white border-[#2B2521] shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5] hover:text-[#2B2521]'
                }`}
              >
                Both Friends
              </button>
            </div>
          </div>

          {/* Recurrence Selection */}
          <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2">
            <label className="text-xs font-bold text-[#2B2521] uppercase tracking-wider block flex items-center gap-1.5">
              <Repeat className="w-3.5 h-3.5 text-[#C2820C]" /> Task Duration / Continuity:
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setRecurrence('today_only')}
                className={`py-2 px-3 rounded-xl border text-center font-semibold transition-all ${
                  recurrence === 'today_only'
                    ? 'bg-white text-[#2B2521] border-[#C2820C] ring-1 ring-[#C2820C] shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5]'
                }`}
              >
                Today Only
              </button>
              <button
                type="button"
                onClick={() => setRecurrence('daily_recurring')}
                className={`py-2 px-3 rounded-xl border text-center font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  recurrence === 'daily_recurring'
                    ? 'bg-[#FAF5EC] text-[#A16207] border-[#C2820C] ring-1 ring-[#C2820C] font-bold shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5]'
                }`}
              >
                <Repeat className="w-3 h-3 text-[#C2820C]" />
                Continue Daily
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#78716C] font-semibold">Priority:</span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-2.5 py-1 text-[#2B2521] font-semibold outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-[#C2820C] hover:bg-[#A16207] text-white font-semibold text-xs rounded-xl shadow-xs transition-all"
          >
            Create Task
          </button>
        </div>
      </form>

      {/* Task Lists Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Your Tasks Card */}
        <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
            <span>Your Assigned Tasks ({currentUser.full_name})</span>
            <span className="text-xs text-[#A16207] font-semibold">
              {myTodos.filter((t) => isTodoCompleteOnDate(t, selectedDate)).length}/{myTodos.length} done on {selectedDate}
            </span>
          </h3>

          <div className="space-y-2.5">
            {myTodos.length === 0 ? (
              <p className="text-xs text-[#78716C] py-8 text-center italic">No tasks assigned to you.</p>
            ) : (
              myTodos.map((todo) => {
                const isCompleted = isTodoCompleteOnDate(todo, selectedDate);
                const isRecurring = todo.recurrence === 'daily_recurring';
                const isBoth = todo.assigned_to?.length === 2;

                return (
                  <div
                    key={todo.id}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                      isCompleted
                        ? 'bg-[#FAFDFB] border-[#B7E4BE] text-[#78716C]'
                        : 'bg-[#FAF8F5] border-[#E8E2D5] text-[#2B2521]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleTodoStatus(todo.id)}
                        className="mt-0.5 text-[#78716C] hover:text-[#15803D] transition-colors"
                        title="Click to toggle checkoff for today"
                      >
                        {isCompleted ? (
                          <CheckSquare2 className="w-5 h-5 text-[#15803D]" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold ${isCompleted ? 'line-through text-[#78716C]' : 'text-[#2B2521]'}`}>
                            {todo.title}
                          </span>
                          {isRecurring && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md bg-[#FAF5EC] text-[#A16207] border border-[#DFD7C7] text-[10px] font-bold">
                              <Repeat className="w-2.5 h-2.5" /> Daily
                            </span>
                          )}
                          {isBoth && (
                            <span className="px-1.5 py-0.2 rounded-md bg-[#FAF8F5] text-[#2B2521] border border-[#E8E2D5] text-[10px] font-bold">
                              Both
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#78716C]">
                          {todo.due_date && <span>Due: {todo.due_date}</span>}
                          <span>•</span>
                          <span className="uppercase font-medium">{todo.priority}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Both Friends Shared Tasks Card */}
        <div className="bg-white border border-[#E8E2D5] rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-serif font-bold text-[#2B2521] flex items-center justify-between">
            <span>Joint Shared Tasks (Nitish &amp; Abyuday Both)</span>
            <Users className="w-4 h-4 text-[#15803D]" />
          </h3>

          <div className="space-y-2.5">
            {sharedBothTodos.length === 0 ? (
              <p className="text-xs text-[#78716C] py-8 text-center italic">No dual-assigned tasks yet.</p>
            ) : (
              sharedBothTodos.map((todo) => {
                const isCompleted = isTodoCompleteOnDate(todo, selectedDate);
                const isRecurring = todo.recurrence === 'daily_recurring';

                return (
                  <div
                    key={todo.id}
                    className="p-3.5 rounded-2xl border border-[#E8E2D5] bg-[#FAF8F5] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleTodoStatus(todo.id)}
                        className="mt-0.5 text-[#78716C] hover:text-[#15803D] transition-colors"
                      >
                        {isCompleted ? (
                          <CheckSquare2 className="w-5 h-5 text-[#15803D]" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold ${isCompleted ? 'line-through text-[#78716C]' : 'text-[#2B2521]'}`}>
                            {todo.title}
                          </span>
                          {isRecurring && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md bg-[#FAF5EC] text-[#A16207] border border-[#DFD7C7] text-[10px] font-bold">
                              <Repeat className="w-2.5 h-2.5" /> Daily
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#78716C]">
                          <span>Assigned to: Both Friends</span>
                          {todo.due_date && <span>• Due: {todo.due_date}</span>}
                        </div>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      isCompleted ? 'bg-[#EBF5ED] text-[#15803D] border border-[#B7E4BE]' : 'bg-[#EFEAE1] text-[#78716C] border border-[#E8E2D5]'
                    }`}>
                      {isCompleted ? 'Done Today' : 'Pending'}
                    </span>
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
