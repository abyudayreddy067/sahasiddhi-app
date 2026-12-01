'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { resolveEffectiveTarget, evaluateFrequencyProgress } from '@/lib/frequencyScoring';
import { FrequencyType } from '@/types/database';
import {
  CheckCircle2,
  Calendar,
  Plus,
  Crown,
  Lock,
  ArrowRight,
  TrendingUp,
  Inbox,
  Target,
  PauseCircle,
  Square,
  CheckSquare2,
  Clock,
  Layers,
  Sparkles,
  Zap,
  Edit2,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface FriendPersonalDashboardProps {
  friendId: 'usr_nitish' | 'usr_abyuday';
}

export const FriendPersonalDashboard: React.FC<FriendPersonalDashboardProps> = ({ friendId }) => {
  const {
    currentUser,
    friends,
    group,
    tasks,
    targets,
    taskLogs,
    exceptions,
    selectedDate,
    setSelectedDate,
    setActiveTab,
    createTaskWithFrequency,
    updateTaskLog,
    addHabitException,
    addGradualTargetChange,
    updateTaskDetails,
    isUserHeadForTask,
    todos,
    toggleTodoStatus
  } = useApp();

  const plannerTodosForDate = todos.filter((t) => {
    const isAssigned = t.assigned_to?.includes(friendId) || t.created_by === friendId;
    const isForDate = t.recurrence === 'daily_recurring' || t.due_date === selectedDate || !t.due_date;
    return isAssigned && isForDate;
  });

  const profile = friends.find((f) => f.id === friendId) || friends[0];
  const isViewingSelf = currentUser.id === friendId;
  const isHead = group.current_head_id === currentUser.id;
  const currentHead = friends.find((f) => f.id === group.current_head_id);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [measurementType, setMeasurementType] = useState<'duration' | 'numeric' | 'boolean' | 'max_limit'>('duration');
  const [taskUnit, setTaskUnit] = useState('min');

  // Independent Frequency Configuration
  const [nitishFreqType, setNitishFreqType] = useState<FrequencyType>('daily');
  const [nitishTargetVal, setNitishTargetVal] = useState<number>(30);
  const [nitishSessions, setNitishSessions] = useState<number>(3);

  const [abyudayFreqType, setAbyudayFreqType] = useState<FrequencyType>('n_times_per_week');
  const [abyudayTargetVal, setAbyudayTargetVal] = useState<number>(4);
  const [abyudaySessions, setAbyudaySessions] = useState<number>(4);

  const [appointedTaskHead, setAppointedTaskHead] = useState<string>('none');
  
  // Edit Task Modal State (Head Only)
  const [editingTask, setEditingTask] = useState<any>(null);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editAppointedHead, setEditAppointedHead] = useState<string>('none');

  // Exception modal
  const [excTaskId, setExcTaskId] = useState<string | null>(null);
  const [excType, setExcType] = useState<'pause' | 'vacation' | 'sick_day' | 'skip_excused'>('vacation');
  const [excStartDate, setExcStartDate] = useState(selectedDate);
  const [excEndDate, setExcEndDate] = useState(selectedDate);
  const [excReason, setExcReason] = useState('');

  // Target Progression
  const [progTaskId, setProgTaskId] = useState<string | null>(null);
  const [progNewTarget, setProgNewTarget] = useState<number>(40);
  const [progEffectiveDate, setProgEffectiveDate] = useState<string>('2026-12-07');
  const [progReason, setProgReason] = useState<string>('Gradual progression step');

  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const activeTasks = tasks.filter((t) => t.is_active);

  // FEATURE 1: TASK COMPLETION CHECKBOX TOGGLE (WITH UNDO & IMMUTABLE PERSISTENCE)
  const handleToggleTaskCheckbox = async (taskId: string, currentLog: any, defaultTargetVal: number) => {
    if (!isViewingSelf) {
      alert('Only the authorized user can update their own task completion status.');
      return;
    }

    const wasCompleted = currentLog?.is_completed ?? false;
    const nextCompleted = !wasCompleted;

    // If marking completed: value is target value or 1; if undoing: null or 0
    const nextActualVal = nextCompleted ? (currentLog?.actual_value && currentLog.actual_value > 0 ? currentLog.actual_value : defaultTargetVal || 1) : null;

    await updateTaskLog(taskId, selectedDate, nextActualVal);

    if (nextCompleted) {
      confetti({ particleCount: 35, spread: 65, origin: { y: 0.7 } });
    }

    setSaveSuccess(taskId);
    setTimeout(() => setSaveSuccess(null), 1200);
  };

  const handleNumericInput = async (taskId: string, valStr: string) => {
    if (!isViewingSelf) return;
    let actual: number | null = null;
    if (valStr.trim() !== '') {
      actual = parseFloat(valStr);
      if (isNaN(actual)) actual = null;
    }
    await updateTaskLog(taskId, selectedDate, actual);
    setSaveSuccess(taskId);
    setTimeout(() => setSaveSuccess(null), 1200);
  };

  // Group active tasks into Pending and Completed for this date
  const pendingTasksList: { task: any; target: any; log: any; progress: any }[] = [];
  const completedTasksList: { task: any; target: any; log: any; progress: any }[] = [];

  activeTasks.forEach((task) => {
    const target = resolveEffectiveTarget(targets, task.id, friendId, selectedDate);
    if (!target) return;

    const progress = evaluateFrequencyProgress(task, target, taskLogs, exceptions, selectedDate);
    const log = taskLogs.find((l) => l.task_id === task.id && l.user_id === friendId && l.date === selectedDate);
    const isDone = log?.is_completed ?? false;

    if (isDone) {
      completedTasksList.push({ task, target, log, progress });
    } else {
      pendingTasksList.push({ task, target, log, progress });
    }
  });

  const totalScheduled = pendingTasksList.length + completedTasksList.length;
  const isPlannerTodoDoneForFriend = (t: any) => {
    const assignees = t.assigned_to && t.assigned_to.length > 0 ? t.assigned_to : [t.created_by];
    if (t.recurrence === 'daily_recurring') {
      if (t.completed_dates_by_user) {
        return (t.completed_dates_by_user[friendId] || []).includes(selectedDate);
      }
      return assignees.length === 1 && (t.completed_dates?.includes(selectedDate) || false);
    }
    if (t.completed_by) {
      return t.completed_by[friendId] === true;
    }
    return assignees.length === 1 && t.status === 'completed';
  };

  const completedPlannerCount = plannerTodosForDate.filter(isPlannerTodoDoneForFriend).length;
  const pendingPlannerCount = plannerTodosForDate.length - completedPlannerCount;
  const totalAllScheduled = totalScheduled + plannerTodosForDate.length;
  const totalAllCompleted = completedTasksList.length + completedPlannerCount;
  const totalAllPending = pendingTasksList.length + pendingPlannerCount;
  const completionRate = totalAllScheduled > 0 ? Math.round((totalAllCompleted / totalAllScheduled) * 100) : 0;

  const handleCreateTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isHead) return;

    await createTaskWithFrequency(
      {
        group_id: group.id,
        category_id: 'cat_health',
        title: taskTitle,
        measurement_type: measurementType,
        unit: taskUnit,
        scoring_direction: measurementType === 'max_limit' ? 'lower_is_better' : 'higher_is_better',
        priority: 'high',
        is_active: true,
        created_by: currentUser.id,
        owner_id: friendId,
        appointed_head_id: appointedTaskHead === 'none' ? null : appointedTaskHead
      },
      {
        targetValue: nitishFreqType === 'n_times_per_week' ? nitishSessions : nitishTargetVal,
        freqType: nitishFreqType,
        config: { target_count: nitishSessions }
      },
      {
        targetValue: abyudayFreqType === 'n_times_per_week' ? abyudaySessions : abyudayTargetVal,
        freqType: abyudayFreqType,
        config: { target_count: abyudaySessions }
      }
    );

    setShowCreateModal(false);
    setTaskTitle('');
    setAppointedTaskHead('none');
  };

  const openEditTaskModal = (task: any) => {
    if (!isUserHeadForTask(task)) {
      const headName = task.appointed_head_id
        ? friends.find((f) => f.id === task.appointed_head_id)?.full_name
        : friends.find((f) => f.id === group.current_head_id)?.full_name || 'the Head';
      alert(`Only the designated Head (${headName}) is authorized to change this task!`);
      return;
    }
    setEditingTask(task);
    setEditTaskTitle(task.title);
    setEditAppointedHead(task.appointed_head_id || 'none');
  };

  const handleSaveTaskEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;

    await updateTaskDetails(editingTask.id, {
      title: editTaskTitle,
      appointed_head_id: editAppointedHead === 'none' ? null : editAppointedHead
    });

    setEditingTask(null);
  };

  const handleSaveException = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!excTaskId) return;
    await addHabitException(excTaskId, excType, excStartDate, excEndDate, excReason);
    setExcTaskId(null);
    setExcReason('');
  };

  const handleSaveProgression = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progTaskId) return;
    const currentTarget = resolveEffectiveTarget(targets, progTaskId, friendId, selectedDate);
    await addGradualTargetChange(
      progTaskId,
      friendId,
      progNewTarget,
      currentTarget?.frequency_type || 'daily',
      progEffectiveDate,
      progReason
    );
    setProgTaskId(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Banner */}
      <div className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-serif font-black shadow-sm"
              style={{ backgroundColor: friendId === 'usr_nitish' ? '#C2820C' : '#15803D' }}
            >
              {profile.full_name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2B2521] ">
                  {profile.full_name}&apos;s Station
                </h1>
                {group.current_head_id === friendId ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F5EEDC]  text-[#9A6700]  border border-[#DFD3BA] ">
                    <Crown className="w-3 h-3 fill-[#C2820C] text-[#C2820C]" /> Mutually Approved Head
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFEAE1]  text-[#78716C] ">
                    Circle Companion
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#78716C]  mt-1 font-sans">
                {isViewingSelf
                  ? 'Check off your assigned daily tasks, log measurements, and monitor frequency targets.'
                  : `Observing ${profile.full_name}'s live daily progress and checkoffs.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#EFEAE1]  p-2.5 rounded-xl border border-[#DFD7C7] ">
            <Calendar className="w-4 h-4 text-[#A16207] " />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-[#2B2521]  outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-2xl p-5 shadow-xs">
          <span className="text-xs font-bold text-[#A16207]  uppercase tracking-wider block">
            Daily Completion Rate
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-serif font-black text-[#2B2521] ">
              {completionRate}%
            </span>
            <span className="text-xs text-[#78716C]">for {selectedDate}</span>
          </div>
          <div className="w-full bg-[#E8E2D5]  rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-[#C2820C] h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        <div className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-2xl p-5 shadow-xs">
          <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider block">
            Completed Tasks
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-serif font-black text-[#15803D]">
              {totalAllCompleted}
            </span>
            <span className="text-xs text-[#78716C]">/ {totalAllScheduled} total</span>
          </div>
          <p className="text-xs text-[#78716C] mt-2">
            {totalAllPending} tasks pending checkoff
          </p>
        </div>

        <div className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-2xl p-5 shadow-xs">
          <span className="text-xs font-bold text-[#78716C] uppercase tracking-wider block">
            Excused Exceptions
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-serif font-black text-[#C2410C]">
              {exceptions.filter((e) => e.user_id === friendId && e.start_date <= selectedDate && e.end_date >= selectedDate).length}
            </span>
            <span className="text-xs text-[#78716C]">vacation / sick days</span>
          </div>
          <p className="text-xs text-[#78716C] mt-2">
            Excused days are not marked as missed.
          </p>
        </div>
      </div>

      {/* FEATURE 1: TASK CHECKBOXES & SEPARATE PENDING / COMPLETED LISTS */}
      <div className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-3xl overflow-hidden shadow-xs space-y-6 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E2D5]  pb-4">
          <div>
            <h2 className="text-base font-serif font-bold text-[#2B2521]  flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#C2820C]" />
              Daily Task Checkbox Completion ({selectedDate})
            </h2>
            <p className="text-xs text-[#78716C]  mt-0.5">
              Click the checkbox to mark tasks completed or undo. Changes persist immediately in the database.
            </p>
          </div>

          {isHead ? (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C2820C] hover:bg-[#A16207] text-white font-semibold text-xs shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add Task
            </button>
          ) : (
            <span className="text-xs text-[#78716C] flex items-center gap-1.5 bg-[#EFEAE1]  px-3 py-1.5 rounded-lg border border-[#DFD7C7] ">
              <Lock className="w-3.5 h-3.5 text-[#C2820C]" />
              {currentHead ? `Head (${currentHead.full_name}) controls habit creation` : 'Elect Head in Mutual Approval'}
            </span>
          )}
        </div>

        {totalScheduled === 0 && plannerTodosForDate.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#EFEAE1]  text-[#78716C] flex items-center justify-center mx-auto mb-3">
              <Inbox className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-serif font-bold text-[#2B2521] ">No Tasks Scheduled Yet</h3>
            <p className="text-xs text-[#78716C] max-w-sm mx-auto mt-1">
              Add your habits with the Head account or head to Mutual Head Approval.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* PENDING TASKS SECTION */}
            {plannerTodosForDate.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-[#78716C] uppercase tracking-wider flex items-center gap-2">
                  <span>Planner Tasks ({plannerTodosForDate.length})</span>
                </h3>
                <div className="space-y-2">
                  {plannerTodosForDate.map((todo) => {
                    const isDone = isPlannerTodoDoneForFriend(todo);

                    return (
                      <div
                        key={todo.id}
                        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                          isDone
                            ? 'border-[#B7E4BE] bg-[#EBF5ED]/50'
                            : 'border-[#E8E2D5] bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => {
                              toggleTodoStatus(todo.id, friendId);
                              if (!isDone) {
                                confetti({ particleCount: 25, spread: 50, origin: { y: 0.7 } });
                              }
                            }}
                            disabled={!isViewingSelf}
                            className={`mt-0.5 p-1 rounded-lg transition-colors ${
                              isViewingSelf
                                ? isDone
                                  ? 'text-[#15803D] hover:bg-[#EBF5ED]'
                                  : 'hover:bg-[#F5EEDC] text-[#78716C] hover:text-[#C2820C]'
                                : 'opacity-40 cursor-not-allowed'
                            }`}
                            title={isViewingSelf ? (isDone ? 'Undo completion' : 'Click to mark completed') : 'Only task owner can check off'}
                          >
                            {isDone ? <CheckSquare2 className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                          </button>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`font-serif font-semibold text-sm ${
                                  isDone ? 'line-through text-[#78716C]' : 'text-[#2B2521]'
                                }`}
                              >
                                {todo.title}
                              </span>
                              <span className="px-1.5 py-0.5 rounded-md bg-[#FAF8F5] text-[#78716C] border border-[#E8E2D5] text-[10px] font-bold">
                                Planner
                              </span>
                              {todo.recurrence === 'daily_recurring' && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[#EBF5ED] text-[#15803D] border border-[#B7E4BE] text-[10px] font-bold">
                                  Daily
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-[#78716C]">
                              <span className="capitalize">Priority: {todo.priority}</span>
                              {todo.due_date && (
                                <>
                                  <span>•</span>
                                  <span>Due: {todo.due_date}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PENDING TASKS SECTION */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#78716C] uppercase tracking-wider flex items-center gap-2">
                <span>Pending Tasks ({totalAllPending})</span>
              </h3>

              {totalAllPending === 0 ? (
                totalAllScheduled > 0 ? (
                  <div className="p-4 rounded-2xl bg-[#EBF5ED]  border border-[#B7E4BE]  text-xs font-semibold text-[#15803D] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> All tasks completed for {selectedDate}!
                  </div>
                ) : (
                  <p className="text-xs text-[#78716C] italic">No pending tasks for {selectedDate}.</p>
                )
              ) : (
                <div className="space-y-2">
                  {pendingTasksList.map(({ task, target, log, progress }) => {
                    return (
                      <div
                        key={task.id}
                        className="p-4 rounded-2xl border border-[#E8E2D5]  bg-white  flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => handleToggleTaskCheckbox(task.id, log, target.target_value)}
                            disabled={!isViewingSelf}
                            className={`mt-0.5 p-1 rounded-lg transition-colors ${
                              isViewingSelf ? 'hover:bg-[#F5EEDC] text-[#78716C] hover:text-[#C2820C]' : 'opacity-40 cursor-not-allowed'
                            }`}
                            title={isViewingSelf ? 'Click to mark completed' : 'Only task owner can check off'}
                          >
                            <Square className="w-5 h-5" />
                          </button>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-serif font-semibold text-sm text-[#2B2521] ">
                                {task.title}
                              </span>
                              {task.appointed_head_id && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#FDF7E7] text-[#9A6700] border border-[#F3DE9A] text-[10px] font-bold">
                                  <Crown className="w-2.5 h-2.5 text-[#C2820C]" />
                                  Head: {friends.find((f) => f.id === task.appointed_head_id)?.full_name.split(' ')[0]}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-[#78716C]">
                              <span>Target: {target.target_value} {task.unit}</span>
                              <span>•</span>
                              <span className="capitalize">{target.frequency_type.replace(/_/g, ' ')}</span>
                            </div>
                          </div>
                        </div>

                        {/* Numeric input, Edit (Head only), & Exception trigger */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditTaskModal(task)}
                            className={`p-1.5 rounded-lg border text-xs transition-colors ${
                              isUserHeadForTask(task)
                                ? 'bg-white hover:bg-[#EFEAE1] border-[#E8E2D5] text-[#C2820C]'
                                : 'bg-white/50 border-[#E8E2D5] text-[#A8A29E] cursor-not-allowed opacity-60'
                            }`}
                            title={isUserHeadForTask(task) ? 'Edit Task (Head Action)' : 'Only appointed Head can change this task'}
                          >
                            {isUserHeadForTask(task) ? <Edit2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          </button>
                          {isViewingSelf && task.measurement_type !== 'boolean' && (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="any"
                                placeholder="Log value"
                                value={log?.actual_value !== null ? log?.actual_value : ''}
                                onChange={(e) => handleNumericInput(task.id, e.target.value)}
                                className="w-24 bg-[#FAF8F5]  border border-[#DFD7C7]  rounded-lg px-2 py-1 text-xs outline-none"
                              />
                              <span className="text-xs text-[#78716C]">{task.unit}</span>
                            </div>
                          )}

                          <button
                            onClick={() => {
                              setExcTaskId(task.id);
                              setExcStartDate(selectedDate);
                              setExcEndDate(selectedDate);
                            }}
                            className="p-1.5 rounded-lg text-[#78716C] hover:text-[#C2410C]"
                            title="Excused Skip / Vacation"
                          >
                            <PauseCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* COMPLETED TASKS SECTION (WITH TIMESTAMP & UNDO) */}
            <div className="space-y-3 pt-4 border-t border-[#E8E2D5] ">
              <h3 className="text-xs font-bold text-[#15803D] uppercase tracking-wider flex items-center gap-2">
                <span>Completed Tasks ({totalAllCompleted})</span>
              </h3>

              {totalAllCompleted === 0 ? (
                <p className="text-xs text-[#78716C] italic">No completed tasks yet today.</p>
              ) : (
                <div className="space-y-2">
                  {completedTasksList.map(({ task, target, log }) => {
                    const completionTime = log?.updated_at
                      ? new Date(log.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : null;

                    return (
                      <div
                        key={task.id}
                        className="p-4 rounded-2xl border border-[#B7E4BE]  bg-[#FAFDFB]  flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => handleToggleTaskCheckbox(task.id, log, target.target_value)}
                            disabled={!isViewingSelf}
                            className={`mt-0.5 p-1 rounded-lg transition-colors ${
                              isViewingSelf ? 'text-[#15803D] hover:text-[#C2410C]' : 'opacity-40 cursor-not-allowed'
                            }`}
                            title={isViewingSelf ? 'Click to undo completion' : 'Only task owner can edit'}
                          >
                            <CheckSquare2 className="w-5 h-5 text-[#15803D]" />
                          </button>
                          <div>
                            <span className="font-serif font-semibold text-sm line-through text-[#78716C]">
                              {task.title}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-[#78716C]">
                              <span>Logged: {log?.actual_value} {task.unit}</span>
                              {completionTime && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-1 text-[11px] text-[#15803D]">
                                    <Clock className="w-3 h-3" /> Done at {completionTime}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EBF5ED] text-[#15803D] border border-[#B7E4BE]">
                          Completed
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* CREATE TASK MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTaskSubmit}
            className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-serif font-bold text-[#2B2521]  flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#C2820C]" /> Add Shared Habit (Head Action)
            </h3>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Habit Title</label>
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g. Meditation, Coding, Reading"
                className="w-full bg-white  border border-[#DFD7C7]  rounded-xl px-3 py-2 text-sm text-[#2B2521]  outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Measurement Type</label>
                <select
                  value={measurementType}
                  onChange={(e) => setMeasurementType(e.target.value as any)}
                  className="w-full bg-white  border border-[#DFD7C7]  rounded-xl px-3 py-2 text-xs text-[#2B2521]  outline-none"
                >
                  <option value="duration">Duration (mins, hours)</option>
                  <option value="numeric">Numeric (Liters, pages)</option>
                  <option value="boolean">Boolean (Done/Not Done)</option>
                  <option value="max_limit">Max Limit (Screen time)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Unit</label>
                <input
                  type="text"
                  required
                  value={taskUnit}
                  onChange={(e) => setTaskUnit(e.target.value)}
                  placeholder="e.g. min, pages, L"
                  className="w-full bg-white  border border-[#DFD7C7]  rounded-xl px-3 py-2 text-sm text-[#2B2521]  outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">
                Appoint Task Head (Optional)
              </label>
              <select
                value={appointedTaskHead}
                onChange={(e) => setAppointedTaskHead(e.target.value)}
                className="w-full bg-white border border-[#DFD7C7] rounded-xl px-3 py-2 text-xs text-[#2B2521] outline-none"
              >
                <option value="none">Use Group Head (Default)</option>
                <option value="usr_nitish">Nitish</option>
                <option value="usr_abyuday">Abyuday</option>
              </select>
              <p className="text-[11px] text-[#78716C] mt-1">
                Designate a specific head who alone has authority to edit this task and its targets.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-[#F5EEDC]  border border-[#DFD3BA] ">
                <span className="text-[11px] font-bold text-[#A16207] block mb-1">Nitish Target</span>
                <input
                  type="number"
                  required
                  value={nitishTargetVal}
                  onChange={(e) => setNitishTargetVal(parseFloat(e.target.value))}
                  className="w-full bg-white  border border-[#DFD7C7]  rounded-lg px-2.5 py-1 text-sm outline-none"
                />
              </div>
              <div className="p-3 rounded-xl bg-[#EBF5ED]  border border-[#B7E4BE] ">
                <span className="text-[11px] font-bold text-[#15803D] block mb-1">Abyuday Target</span>
                <input
                  type="number"
                  required
                  value={abyudayTargetVal}
                  onChange={(e) => setAbyudayTargetVal(parseFloat(e.target.value))}
                  className="w-full bg-white  border border-[#DFD7C7]  rounded-lg px-2.5 py-1 text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8E2D5] ">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-xs text-[#78716C]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C2820C] hover:bg-[#A16207] text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                Create Habit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT TASK MODAL (HEAD RESTRICTED) */}
      {editingTask && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveTaskEdit}
            className="bg-white border border-[#E8E2D5] rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8E2D5] pb-3">
              <h3 className="text-base font-serif font-bold text-[#2B2521] flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#C2820C]" /> Edit Habit (Head Action)
              </h3>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="text-[#78716C] hover:text-[#2B2521]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#78716C] block mb-1">Habit Title</label>
              <input
                type="text"
                required
                value={editTaskTitle}
                onChange={(e) => setEditTaskTitle(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D5] rounded-xl px-3 py-2 text-sm text-[#2B2521] outline-none"
              />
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

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E2D5]">
              <button
                type="button"
                onClick={() => setEditingTask(null)}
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

      {/* EXCEPTION MODAL */}
      {excTaskId && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveException}
            className="bg-[#FAF8F5]  border border-[#E8E2D5]  rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-serif font-bold text-[#2B2521]  flex items-center gap-2">
              <PauseCircle className="w-4 h-4 text-[#C2410C]" />
              Excused Habit Exception
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Exception Type</label>
                <select
                  value={excType}
                  onChange={(e) => setExcType(e.target.value as any)}
                  className="w-full bg-white  border border-[#DFD7C7]  rounded-xl px-3 py-2 text-xs outline-none"
                >
                  <option value="vacation">Vacation / Travel</option>
                  <option value="sick_day">Sick Day / Recovery</option>
                  <option value="pause">Temporary Pause</option>
                  <option value="skip_excused">Excused Skip with Reason</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#78716C] block mb-1">Reason</label>
                <input
                  type="text"
                  required
                  value={excReason}
                  onChange={(e) => setExcReason(e.target.value)}
                  placeholder="e.g. Family trip, exams, fever"
                  className="w-full bg-white  border border-[#DFD7C7]  rounded-xl px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8E2D5] ">
              <button
                type="button"
                onClick={() => setExcTaskId(null)}
                className="px-4 py-2 text-xs text-[#78716C]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#C2410C] text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                Apply Exception
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
