'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Priority, DailyTodo } from '@/types/database';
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
  UserCheck,
  Crown,
  Edit2,
  Lock,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DailyTodoPlanner: React.FC = () => {
  const {
    currentUser,
    friends,
    group,
    todos,
    addTodo,
    toggleTodoStatus,
    updateTodoDetails,
    isUserHeadForTask,
    selectedDate
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string>(selectedDate || new Date().toISOString().split('T')[0]);
  const [assignTarget, setAssignTarget] = useState<'usr_nitish' | 'usr_abyuday' | 'both'>('usr_nitish');
  const [recurrence, setRecurrence] = useState<'today_only' | 'daily_recurring'>('today_only');
  const [appointedHead, setAppointedHead] = useState<string>('none'); // 'none' or 'usr_nitish' or 'usr_abyuday'

  // Edit Modal State
  const [editingTodo, setEditingTodo] = useState<DailyTodo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('medium');
  const [editDueDate, setEditDueDate] = useState('');
  const [editRecurrence, setEditRecurrence] = useState<'today_only' | 'daily_recurring'>('today_only');
  const [editAppointedHead, setEditAppointedHead] = useState<string>('none');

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
      completed_dates: [],
      appointed_head_id: appointedHead === 'none' ? null : appointedHead
    });

    setTitle('');
    setDescription('');
    setAppointedHead('none');
    confetti({ particleCount: 25, spread: 50, origin: { y: 0.8 } });
  };

  const openEditModal = (todo: DailyTodo) => {
    if (!isUserHeadForTask(todo)) {
      const headName = todo.appointed_head_id
        ? friends.find((f) => f.id === todo.appointed_head_id)?.full_name
        : friends.find((f) => f.id === group.current_head_id)?.full_name || 'the Head';
      alert(`Only the appointed Head (${headName}) is authorized to change this task!`);
      return;
    }
    setEditingTodo(todo);
    setEditTitle(todo.title);
    setEditPriority(todo.priority);
    setEditDueDate(todo.due_date || '');
    setEditRecurrence(todo.recurrence || 'today_only');
    setEditAppointedHead(todo.appointed_head_id || 'none');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTodo) return;

    await updateTodoDetails(editingTodo.id, {
      title: editTitle,
      priority: editPriority,
      due_date: editDueDate || null,
      recurrence: editRecurrence,
      appointed_head_id: editAppointedHead === 'none' ? null : editAppointedHead
    });

    setEditingTodo(null);
  };

  const isAssignedToUser = (todo: any, userId: string) => {
    return todo.assigned_to?.includes(userId) || todo.created_by === userId;
  };

  // Check if a task is marked complete for selected date for currentUser
  const isTodoCompleteOnDate = (todo: any, dateStr: string, userId: string = currentUser.id) => {
    const assignees = todo.assigned_to && todo.assigned_to.length > 0 ? todo.assigned_to : [todo.created_by];
    if (todo.recurrence === 'daily_recurring') {
      if (todo.completed_dates_by_user) {
        return (todo.completed_dates_by_user[userId] || []).includes(dateStr);
      }
      return assignees.length === 1 && (todo.completed_dates?.includes(dateStr) || false);
    }
    if (todo.completed_by) {
      return todo.completed_by[userId] === true;
    }
    return assignees.length === 1 && todo.status === 'completed';
  };

  // Helper to format Head badge
  const renderHeadBadge = (todo: DailyTodo) => {
    const headId = todo.appointed_head_id || group.current_head_id;
    if (!headId) return null;
    const headUser = friends.find((f) => f.id === headId);
    if (!headUser) return null;
    const isAppointed = !!todo.appointed_head_id;

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
          isAppointed
            ? 'bg-[#FDF7E7] text-[#9A6700] border-[#F3DE9A]'
            : 'bg-[#FAF8F5] text-[#78716C] border-[#E8E2D5]'
        }`}
        title={isAppointed ? `Task Head: ${headUser.full_name}` : `Group Head: ${headUser.full_name}`}
      >
        <Crown className="w-2.5 h-2.5 text-[#C2820C]" />
        <span>Head: {headUser.full_name.split(' ')[0]}</span>
      </span>
    );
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
              <span>Smart Task Assignment, Head Appointment &amp; Continuity</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521]">
              Daily To-Do &amp; Recurring Responsibilities
            </h1>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              Assign tasks to Nitish, Abyuday, or Both. Appoint an optional task Head to oversee changes. Choose whether a task is for today only or continues daily.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2D5] text-xs font-medium text-[#78716C]">
            <Calendar className="w-4 h-4 text-[#C2820C]" />
            <span>Viewing Date: {selectedDate}</span>
          </div>
        </div>
      </div>

      {/* Add To-Do Card with Assignment, Recurrence & Appointed Head */}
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          {/* Assignment Selection */}
          <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2">
            <label className="text-xs font-bold text-[#2B2521] uppercase tracking-wider block">
              Assign To:
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setAssignTarget('usr_nitish')}
                className={`py-2 px-2 rounded-xl border text-center font-semibold transition-all ${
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
                className={`py-2 px-2 rounded-xl border text-center font-semibold transition-all ${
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
                className={`py-2 px-2 rounded-xl border text-center font-semibold transition-all flex items-center justify-center gap-1 ${
                  assignTarget === 'both'
                    ? 'bg-[#2B2521] text-white border-[#2B2521] shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5] hover:text-[#2B2521]'
                }`}
              >
                <Users className="w-3 h-3" />
                Both
              </button>
            </div>
          </div>

          {/* Appoint Task Head (Optional) */}
          <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2">
            <label className="text-xs font-bold text-[#2B2521] uppercase tracking-wider flex items-center justify-between">
              <span>Appoint Task Head:</span>
              <span className="text-[10px] text-[#A16207] font-semibold">(Optional)</span>
            </label>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setAppointedHead('none')}
                className={`py-2 px-1.5 rounded-xl border text-center font-semibold transition-all ${
                  appointedHead === 'none'
                    ? 'bg-[#2B2521] text-white border-[#2B2521] shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5] hover:text-[#2B2521]'
                }`}
              >
                Default Head
              </button>
              <button
                type="button"
                onClick={() => setAppointedHead('usr_nitish')}
                className={`py-2 px-1.5 rounded-xl border text-center font-semibold transition-all flex items-center justify-center gap-1 ${
                  appointedHead === 'usr_nitish'
                    ? 'bg-[#C2820C] text-white border-[#C2820C] shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5] hover:text-[#2B2521]'
                }`}
              >
                <Crown className="w-3 h-3" /> Nitish
              </button>
              <button
                type="button"
                onClick={() => setAppointedHead('usr_abyuday')}
                className={`py-2 px-1.5 rounded-xl border text-center font-semibold transition-all flex items-center justify-center gap-1 ${
                  appointedHead === 'usr_abyuday'
                    ? 'bg-[#15803D] text-white border-[#15803D] shadow-2xs'
                    : 'bg-white text-[#78716C] border-[#E8E2D5] hover:text-[#2B2521]'
                }`}
              >
                <Crown className="w-3 h-3" /> Abyuday
              </button>
            </div>
          </div>

          {/* Continuity: Today Only vs Continue Daily */}
          <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D5] space-y-2">
            <label className="text-xs font-bold text-[#2B2521] uppercase tracking-wider block">
              Continuity:
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setRecurrence('today_only')}
                className={`py-2 px-3 rounded-xl border text-center font-semibold transition-all ${
                  recurrence === 'today_only'
                    ? 'bg-[#2B2521] text-white border-[#2B2521] shadow-2xs'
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
                const canEdit = isUserHeadForTask(todo);

                return (
                  <div
                    key={todo.id}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                      isCompleted
                        ? 'bg-[#FAFDFB] border-[#B7E4BE] text-[#78716C]'
                        : 'bg-[#FAF8F5] border-[#E8E2D5] text-[#2B2521]'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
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
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-xs font-semibold ${isCompleted ? 'line-through text-[#78716C]' : 'text-[#2B2521]'}`}>
                            {todo.title}
                          </span>
                          {renderHeadBadge(todo)}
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

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(todo)}
                        className={`p-1.5 rounded-lg border text-xs transition-colors ${
                          canEdit
                            ? 'bg-white hover:bg-[#EFEAE1] border-[#E8E2D5] text-[#C2820C]'
                            : 'bg-white/50 border-[#E8E2D5] text-[#A8A29E] cursor-not-allowed opacity-60'
                        }`}
                        title={canEdit ? 'Edit Task (Head Action)' : 'Only appointed Head can change this task'}
                      >
                        {canEdit ? <Edit2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      </button>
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
                const canEdit = isUserHeadForTask(todo);

                return (
                  <div
                    key={todo.id}
                    className="p-3.5 rounded-2xl border border-[#E8E2D5] bg-[#FAF8F5] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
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
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-xs font-semibold ${isCompleted ? 'line-through text-[#78716C]' : 'text-[#2B2521]'}`}>
                            {todo.title}
                          </span>
                          {renderHeadBadge(todo)}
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

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(todo)}
                        className={`p-1.5 rounded-lg border text-xs transition-colors ${
                          canEdit
                            ? 'bg-white hover:bg-[#EFEAE1] border-[#E8E2D5] text-[#C2820C]'
                            : 'bg-white/50 border-[#E8E2D5] text-[#A8A29E] cursor-not-allowed opacity-60'
                        }`}
                        title={canEdit ? 'Edit Task (Head Action)' : 'Only appointed Head can change this task'}
                      >
                        {canEdit ? <Edit2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      </button>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        isCompleted ? 'bg-[#EBF5ED] text-[#15803D] border border-[#B7E4BE]' : 'bg-[#EFEAE1] text-[#78716C] border border-[#E8E2D5]'
                      }`}>
                        {isCompleted ? 'Done Today' : 'Pending'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* EDIT TASK MODAL (HEAD RESTRICTED) */}
      {editingTodo && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white border border-[#E8E2D5] rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8E2D5] pb-3">
              <h3 className="text-base font-serif font-bold text-[#2B2521] flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#C2820C]" /> Edit Task (Head Action)
              </h3>
              <button
                type="button"
                onClick={() => setEditingTodo(null)}
                className="text-[#78716C] hover:text-[#2B2521]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Task Title</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Due Date</label>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Priority</label>
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as Priority)}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">
                Appoint Task Head (Optional)
              </label>
              <select
                value={editAppointedHead}
                onChange={(e) => setEditAppointedHead(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              >
                <option value="none">No Specific Head (Use Group Head)</option>
                <option value="usr_nitish">Nitish</option>
                <option value="usr_abyuday">Abyuday</option>
              </select>
              <p className="text-[11px] text-[#78716C] mt-1">
                Only the designated Head for this task can make modifications or adjust settings.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Continuity</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setEditRecurrence('today_only')}
                  className={`py-2 px-3 rounded-xl border text-center font-semibold transition-all ${
                    editRecurrence === 'today_only'
                      ? 'bg-[#2B2521] text-white border-[#2B2521]'
                      : 'bg-[#FAF8F5] text-[#78716C] border-[#E8E2D5]'
                  }`}
                >
                  Today Only
                </button>
                <button
                  type="button"
                  onClick={() => setEditRecurrence('daily_recurring')}
                  className={`py-2 px-3 rounded-xl border text-center font-semibold transition-all flex items-center justify-center gap-1 ${
                    editRecurrence === 'daily_recurring'
                      ? 'bg-[#FAF5EC] text-[#A16207] border-[#C2820C] font-bold'
                      : 'bg-[#FAF8F5] text-[#78716C] border-[#E8E2D5]'
                  }`}
                >
                  <Repeat className="w-3 h-3" /> Continue Daily
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E2D5]">
              <button
                type="button"
                onClick={() => setEditingTodo(null)}
                className="px-4 py-2 border border-[#E8E2D5] text-[#78716C] hover:text-[#2B2521] text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#C2820C] hover:bg-[#A16207] text-white text-xs font-semibold rounded-xl shadow-xs"
              >
                Save Changes (Head Only)
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
