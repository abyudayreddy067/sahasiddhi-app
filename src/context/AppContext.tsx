'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Profile,
  Group,
  Task,
  TaskCategory,
  TaskTarget,
  TaskLog,
  HabitException,
  WeeklyReview,
  ActivityEvent,
  DailyTodo,
  Goal,
  NotificationItem,
  HeadAppointmentProposal,
  HeadAppointmentApproval,
  FrequencyType,
  ScheduleConfig
} from '@/types/database';
import { FRIEND_NITISH, FRIEND_ABYUDAY, INITIAL_GROUP } from '@/lib/initialData';
import { evaluateFrequencyProgress } from '@/lib/frequencyScoring';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface AppContextType {
  currentUser: Profile;
  setCurrentUser: (user: Profile) => void;
  friends: Profile[];
  group: Group;
  categories: TaskCategory[];
  tasks: Task[];
  targets: TaskTarget[];
  taskLogs: TaskLog[];
  exceptions: HabitException[];
  weeklyReviews: WeeklyReview[];
  activityEvents: ActivityEvent[];
  notifications: NotificationItem[];
  todos: DailyTodo[];
  goals: Goal[];
  headProposals: HeadAppointmentProposal[];
  headApprovals: HeadAppointmentApproval[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  // Dynamic Actions
  createTask: (taskData: any, nTarget: number, aTarget: number) => Promise<void>;
  createTaskWithFrequency: (
    taskData: Omit<Task, 'id' | 'created_at' | 'updated_at'>,
    nitishConfig: { targetValue: number; freqType: FrequencyType; config: ScheduleConfig },
    abyudayConfig: { targetValue: number; freqType: FrequencyType; config: ScheduleConfig }
  ) => Promise<void>;
  updateTaskTarget: (taskId: string, userId: string, newTarget: number, effectiveDate: string, reason: string) => Promise<void>;
  updateTaskDetails: (taskId: string, updates: Partial<Task>) => Promise<void>;
  updateTodoDetails: (todoId: string, updates: Partial<DailyTodo>) => Promise<void>;
  isUserHeadForTask: (taskOrTodo: Task | DailyTodo) => boolean;
  updateTaskLog: (taskId: string, date: string, actualValue: number | null, notes?: string, isPrivate?: boolean) => Promise<void>;
  addHabitException: (taskId: string, exceptionType: any, startDate: string, endDate: string, reason: string) => Promise<void>;
  proposeHead: (candidateId: string, reason: string) => Promise<void>;
  voteHeadProposal: (proposalId: string, decision: 'approved' | 'rejected', remarks?: string) => Promise<void>;
  addGradualTargetChange: (taskId: string, userId: string, newTarget: number, freqType: FrequencyType, effectiveFrom: string, reason: string) => Promise<void>;
  addTodo: (todo: Omit<DailyTodo, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  toggleTodoStatus: (todoId: string) => Promise<void>;
  addGoal: (goal: Omit<Goal, 'id' | 'current_value'>) => Promise<void>;
  markNotificationRead: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const friends = [FRIEND_NITISH, FRIEND_ABYUDAY];
  const [currentUser, setCurrentUser] = useState<Profile>(FRIEND_NITISH);
  const [group, setGroup] = useState<Group>(INITIAL_GROUP);

  // START WITH STRICT ZERO HABITS / ZERO MOCKS
  const [tasks, setTasks] = useState<Task[]>([]);
  const [targets, setTargets] = useState<TaskTarget[]>([]);
  const [taskLogs, setTaskLogs] = useState<TaskLog[]>([]);
  const [exceptions, setExceptions] = useState<HabitException[]>([]);
  const [weeklyReviews, setWeeklyReviews] = useState<WeeklyReview[]>([]);
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [todos, setTodos] = useState<DailyTodo[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [headProposals, setHeadProposals] = useState<HeadAppointmentProposal[]>([]);
  const [headApprovals, setHeadApprovals] = useState<HeadAppointmentApproval[]>([]);
  const [categories, setCategories] = useState<TaskCategory[]>([
    { id: 'cat_health', name: 'Health & Fitness', slug: 'health-fitness', icon: 'HeartPulse', color: '#10b981' },
    { id: 'cat_digital', name: 'Digital Discipline', slug: 'digital-discipline', icon: 'Smartphone', color: '#f59e0b' },
    { id: 'cat_career', name: 'Learning & Career', slug: 'learning-career', icon: 'Code2', color: '#3b82f6' }
  ]);

  const [activeTab, setActiveTab] = useState<string>('nitish-tab');
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-29');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    setSelectedDate(new Date().toISOString().split('T')[0]);

    // Restore locally or from Supabase
    const storedTasks = localStorage.getItem('sahasiddhi_tasks');
    if (storedTasks) setTasks(JSON.parse(storedTasks));

    const storedTargets = localStorage.getItem('sahasiddhi_targets');
    if (storedTargets) setTargets(JSON.parse(storedTargets));

    const storedLogs = localStorage.getItem('sahasiddhi_logs');
    if (storedLogs) setTaskLogs(JSON.parse(storedLogs));

    const storedExceptions = localStorage.getItem('sahasiddhi_exceptions');
    if (storedExceptions) setExceptions(JSON.parse(storedExceptions));

    const storedActivity = localStorage.getItem('sahasiddhi_activity');
    if (storedActivity) setActivityEvents(JSON.parse(storedActivity));

    const storedGroup = localStorage.getItem('sahasiddhi_group');
    if (storedGroup) setGroup(JSON.parse(storedGroup));

    const storedProposals = localStorage.getItem('sahasiddhi_proposals');
    if (storedProposals) setHeadProposals(JSON.parse(storedProposals));

    const storedApprovals = localStorage.getItem('sahasiddhi_approvals');
    if (storedApprovals) setHeadApprovals(JSON.parse(storedApprovals));

    const storedUser = localStorage.getItem('sahasiddhi_auth_user');
    if (storedUser) setCurrentUser(JSON.parse(storedUser));
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  // 1. Create Habit with Independent Frequency Configurations for Nitish & Abyuday
  const createTaskWithFrequency = async (
    taskData: Omit<Task, 'id' | 'created_at' | 'updated_at'>,
    nitishConfig: { targetValue: number; freqType: FrequencyType; config: ScheduleConfig },
    abyudayConfig: { targetValue: number; freqType: FrequencyType; config: ScheduleConfig }
  ) => {
    if (group.current_head_id !== currentUser.id) {
      alert('Only the mutually approved Head has permission to add habits!');
      return;
    }

    const newTaskId = `tsk_${Date.now()}`;
    const newTask: Task = {
      ...taskData,
      id: newTaskId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const targetNitish: TaskTarget = {
      id: `tgt_${Date.now()}_nitish`,
      task_id: newTaskId,
      user_id: FRIEND_NITISH.id,
      target_value: nitishConfig.targetValue,
      frequency_type: nitishConfig.freqType,
      schedule_config: nitishConfig.config,
      effective_from: new Date().toISOString().split('T')[0],
      effective_to: null,
      set_by_head_id: currentUser.id,
      change_reason: 'Initial frequency & target setup',
      created_at: new Date().toISOString()
    };

    const targetAbyuday: TaskTarget = {
      id: `tgt_${Date.now()}_abyuday`,
      task_id: newTaskId,
      user_id: FRIEND_ABYUDAY.id,
      target_value: abyudayConfig.targetValue,
      frequency_type: abyudayConfig.freqType,
      schedule_config: abyudayConfig.config,
      effective_from: new Date().toISOString().split('T')[0],
      effective_to: null,
      set_by_head_id: currentUser.id,
      change_reason: 'Initial frequency & target setup',
      created_at: new Date().toISOString()
    };

    const newEvent: ActivityEvent = {
      id: `act_${Date.now()}`,
      group_id: group.id,
      actor_id: currentUser.id,
      event_type: 'habit_created',
      title: 'New Shared Habit Created',
      description: `${currentUser.full_name} created "${newTask.title}" with independent frequency targets.`,
      created_at: new Date().toISOString()
    };

    setTasks((prev) => {
      const up = [newTask, ...prev];
      localStorage.setItem('sahasiddhi_tasks', JSON.stringify(up));
      return up;
    });

    setTargets((prev) => {
      const up = [...prev, targetNitish, targetAbyuday];
      localStorage.setItem('sahasiddhi_targets', JSON.stringify(up));
      return up;
    });

    setActivityEvents((prev) => {
      const up = [newEvent, ...prev];
      localStorage.setItem('sahasiddhi_activity', JSON.stringify(up));
      return up;
    });
  };

  // 2. Update Task Log
  const updateTaskLog = async (
    taskId: string,
    date: string,
    actualValue: number | null,
    notes?: string,
    isPrivate: boolean = false
  ) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    setTaskLogs((prev) => {
      const existingIdx = prev.findIndex(
        (l) => l.task_id === taskId && l.user_id === currentUser.id && l.date === date
      );

      const updatedLog: TaskLog = {
        id: existingIdx >= 0 ? prev[existingIdx].id : `log_${Date.now()}`,
        task_id: taskId,
        user_id: currentUser.id,
        date,
        actual_value: actualValue,
        is_completed: actualValue !== null && actualValue > 0,
        notes: notes !== undefined ? notes : existingIdx >= 0 ? prev[existingIdx].notes : undefined,
        is_private_notes: isPrivate,
        created_at: existingIdx >= 0 ? prev[existingIdx].created_at : new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const copy = existingIdx >= 0 ? [...prev] : [...prev, updatedLog];
      if (existingIdx >= 0) copy[existingIdx] = updatedLog;
      localStorage.setItem('sahasiddhi_logs', JSON.stringify(copy));
      return copy;
    });

    // Record activity event
    if (actualValue !== null && actualValue > 0) {
      const newEvent: ActivityEvent = {
        id: `act_${Date.now()}`,
        group_id: group.id,
        actor_id: currentUser.id,
        event_type: 'habit_completed',
        title: 'Habit Progress Recorded',
        description: `${currentUser.full_name} logged ${actualValue} ${task.unit} for ${task.title}.`,
        created_at: new Date().toISOString()
      };
      setActivityEvents((prev) => {
        const up = [newEvent, ...prev];
        localStorage.setItem('sahasiddhi_activity', JSON.stringify(up));
        return up;
      });
    }
  };

  // 3. Add Habit Exception (Pause, Vacation, Sick day, Excused Skip)
  const addHabitException = async (
    taskId: string,
    exceptionType: any,
    startDate: string,
    endDate: string,
    reason: string
  ) => {
    const newExc: HabitException = {
      id: `exc_${Date.now()}`,
      task_id: taskId,
      user_id: currentUser.id,
      exception_type: exceptionType,
      start_date: startDate,
      end_date: endDate,
      reason,
      created_at: new Date().toISOString()
    };

    setExceptions((prev) => {
      const up = [newExc, ...prev];
      localStorage.setItem('sahasiddhi_exceptions', JSON.stringify(up));
      return up;
    });
  };

  // Helper to check if current user is authorized Head for a task or todo
  const isUserHeadForTask = (item: Task | DailyTodo): boolean => {
    // If the task has an appointed head, that person is the Head for this task.
    // If appointed_head_id is not set (optional), the group's mutually approved head is the Head.
    const effectiveHeadId = item.appointed_head_id || group.current_head_id;
    return !!effectiveHeadId && effectiveHeadId === currentUser.id;
  };

  // Update Task details (title, appointed_head_id, priority, etc.) - Only authorized Head
  const updateTaskDetails = async (taskId: string, updates: Partial<Task>) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    if (!isUserHeadForTask(targetTask)) {
      const appointedName = targetTask.appointed_head_id
        ? friends.find((f) => f.id === targetTask.appointed_head_id)?.full_name
        : friends.find((f) => f.id === group.current_head_id)?.full_name || 'the Head';
      alert(`Changes for this task are strictly restricted to its Head: ${appointedName}!`);
      return;
    }

    setTasks((prev) => {
      const up = prev.map((t) => (t.id === taskId ? { ...t, ...updates, updated_at: new Date().toISOString() } : t));
      localStorage.setItem('sahasiddhi_tasks', JSON.stringify(up));
      return up;
    });
  };

  // Update Todo details (title, appointed_head_id, priority, recurrence, etc.) - Only authorized Head
  const updateTodoDetails = async (todoId: string, updates: Partial<DailyTodo>) => {
    const targetTodo = todos.find((t) => t.id === todoId);
    if (!targetTodo) return;

    if (!isUserHeadForTask(targetTodo)) {
      const appointedName = targetTodo.appointed_head_id
        ? friends.find((f) => f.id === targetTodo.appointed_head_id)?.full_name
        : friends.find((f) => f.id === group.current_head_id)?.full_name || 'the Head';
      alert(`Changes for this task are strictly restricted to its Head: ${appointedName}!`);
      return;
    }

    setTodos((prev) => {
      const up = prev.map((t) => (t.id === todoId ? { ...t, ...updates, updated_at: new Date().toISOString() } : t));
      localStorage.setItem('sahasiddhi_todos', JSON.stringify(up));
      return up;
    });
  };

  // 4. Gradual Target Progression (Schedule future target change)
  const addGradualTargetChange = async (
    taskId: string,
    userId: string,
    newTarget: number,
    freqType: FrequencyType,
    effectiveFrom: string,
    reason: string
  ) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    const isAuthorized = targetTask ? isUserHeadForTask(targetTask) : group.current_head_id === currentUser.id;

    if (!isAuthorized) {
      alert('Only the authorized Head for this task has permission to change targets!');
      return;
    }

    setTargets((prev) => {
      // Close previous ongoing target if effectiveFrom has started
      const updated = prev.map((t) => {
        if (t.task_id === taskId && t.user_id === userId && !t.effective_to) {
          return { ...t, effective_to: effectiveFrom };
        }
        return t;
      });

      const newRecord: TaskTarget = {
        id: `tgt_${Date.now()}`,
        task_id: taskId,
        user_id: userId,
        target_value: newTarget,
        frequency_type: freqType,
        schedule_config: {},
        effective_from: effectiveFrom,
        effective_to: null,
        set_by_head_id: currentUser.id,
        change_reason: reason,
        created_at: new Date().toISOString()
      };

      const finalTargets = [...updated, newRecord];
      localStorage.setItem('sahasiddhi_targets', JSON.stringify(finalTargets));
      return finalTargets;
    });
  };

  // 5. Head Proposal & Mutual Approval
  const proposeHead = async (candidateId: string, reason: string) => {
    const newProposal: HeadAppointmentProposal = {
      id: `prop_${Date.now()}`,
      group_id: group.id,
      proposed_by: currentUser.id,
      candidate_user_id: candidateId,
      status: 'pending',
      proposal_reason: reason,
      created_at: new Date().toISOString()
    };

    const proposerApproval: HeadAppointmentApproval = {
      id: `appr_${Date.now()}_1`,
      proposal_id: newProposal.id,
      user_id: currentUser.id,
      decision: 'approved',
      remarks: 'Proposed candidate',
      created_at: new Date().toISOString()
    };

    setHeadProposals((prev) => {
      const up = [newProposal, ...prev];
      localStorage.setItem('sahasiddhi_proposals', JSON.stringify(up));
      return up;
    });

    setHeadApprovals((prev) => {
      const up = [...prev, proposerApproval];
      localStorage.setItem('sahasiddhi_approvals', JSON.stringify(up));
      return up;
    });
  };

  const voteHeadProposal = async (proposalId: string, decision: 'approved' | 'rejected', remarks?: string) => {
    const proposal = headProposals.find((p) => p.id === proposalId);
    if (!proposal || proposal.status !== 'pending') return;

    const newApproval: HeadAppointmentApproval = {
      id: `appr_${Date.now()}`,
      proposal_id: proposalId,
      user_id: currentUser.id,
      decision,
      remarks,
      created_at: new Date().toISOString()
    };

    const updatedApprovals = [...headApprovals, newApproval];
    setHeadApprovals(updatedApprovals);
    localStorage.setItem('sahasiddhi_approvals', JSON.stringify(updatedApprovals));

    if (decision === 'rejected') {
      setHeadProposals((prev) => {
        const up = prev.map((p) => (p.id === proposalId ? { ...p, status: 'rejected' as const, resolved_at: new Date().toISOString() } : p));
        localStorage.setItem('sahasiddhi_proposals', JSON.stringify(up));
        return up;
      });
    } else {
      const approvals = updatedApprovals.filter((a) => a.proposal_id === proposalId && a.decision === 'approved');
      const voters = new Set(approvals.map((a) => a.user_id));

      if (voters.has(FRIEND_NITISH.id) && voters.has(FRIEND_ABYUDAY.id)) {
        setHeadProposals((prev) => {
          const up = prev.map((p) => (p.id === proposalId ? { ...p, status: 'approved' as const, resolved_at: new Date().toISOString() } : p));
          localStorage.setItem('sahasiddhi_proposals', JSON.stringify(up));
          return up;
        });

        const updatedGroup = { ...group, current_head_id: proposal.candidate_user_id, is_setup_completed: true };
        setGroup(updatedGroup);
        localStorage.setItem('sahasiddhi_group', JSON.stringify(updatedGroup));
      }
    }
  };

  const addTodo = async (todoData: Omit<DailyTodo, 'id' | 'created_at' | 'updated_at'>) => {
    const newTodo: DailyTodo = { ...todoData, id: `todo_${Date.now()}`, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    setTodos((prev) => [...prev, newTodo]);
  };

  const toggleTodoStatus = async (todoId: string) => {
    const todayStr = selectedDate || new Date().toISOString().split('T')[0];

    setTodos((prev) => {
      const up = prev.map((t) => {
        if (t.id === todoId) {
          const isRecurring = t.recurrence === 'daily_recurring';
          const completedDates = t.completed_dates || [];
          const isDoneToday = completedDates.includes(todayStr) || t.status === 'completed';

          if (isRecurring) {
            const updatedDates = isDoneToday
              ? completedDates.filter((d) => d !== todayStr)
              : [...completedDates, todayStr];
            return {
              ...t,
              completed_dates: updatedDates,
              status: updatedDates.includes(todayStr) ? ('completed' as const) : ('not_started' as const),
              updated_at: new Date().toISOString()
            };
          } else {
            return {
              ...t,
              status: isDoneToday ? ('not_started' as const) : ('completed' as const),
              completed_at: isDoneToday ? null : new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
          }
        }
        return t;
      });
      localStorage.setItem('sahasiddhi_todos', JSON.stringify(up));
      return up;
    });
  };

  const addGoal = async (goalData: Omit<Goal, 'id' | 'current_value'>) => {
    const newGoal: Goal = { ...goalData, id: `goal_${Date.now()}`, current_value: 0 };
    setGoals((prev) => [...prev, newGoal]);
  };

  const createTask = async (taskData: any, nTarget: number, aTarget: number) => {
    await createTaskWithFrequency(
      taskData,
      { targetValue: nTarget, freqType: 'daily', config: {} },
      { targetValue: aTarget, freqType: 'daily', config: {} }
    );
  };

  const updateTaskTarget = async (
    taskId: string,
    userId: string,
    newTarget: number,
    effectiveDate: string,
    reason: string
  ) => {
    await addGradualTargetChange(taskId, userId, newTarget, 'daily', effectiveDate, reason);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        friends,
        group,
        categories,
        tasks,
        targets,
        taskLogs,
        exceptions,
        weeklyReviews,
        activityEvents,
        notifications,
        todos,
        goals,
        headProposals,
        headApprovals,
        activeTab,
        setActiveTab,
        selectedDate,
        setSelectedDate,
        theme: 'light',
        toggleTheme: () => {},
        createTask,
        createTaskWithFrequency,
        updateTaskTarget,
        updateTaskDetails,
        updateTodoDetails,
        isUserHeadForTask,
        updateTaskLog,
        addHabitException,
        proposeHead,
        voteHeadProposal,
        addGradualTargetChange,
        addTodo,
        toggleTodoStatus,
        addGoal,
        markNotificationRead
      }}
    >
      <div className="bg-[#FAF8F5] text-[#2B2521] min-h-screen">
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
