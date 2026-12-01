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
  ScheduleConfig,
  PhysicalHealthLog,
  MentalWellnessLog,
  CareerMilestone,
  FinancialRecord,
  SocialDevelopmentLog,
  SpiritualLog,
  LifeVisionGoal,
  KnowledgeNote,
  DecisionLog,
  DigitalWellnessLog,
  LifeAudit,
  MutualChallenge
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
  // 6 Pillars & Life Development Systems State
  physicalLogs: PhysicalHealthLog[];
  mentalLogs: MentalWellnessLog[];
  careerMilestones: CareerMilestone[];
  financialRecords: FinancialRecord[];
  socialLogs: SocialDevelopmentLog[];
  spiritualLogs: SpiritualLog[];
  visionGoals: LifeVisionGoal[];
  knowledgeNotes: KnowledgeNote[];
  decisionLogs: DecisionLog[];
  digitalLogs: DigitalWellnessLog[];
  lifeAudits: LifeAudit[];
  mutualChallenges: MutualChallenge[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  // Dynamic Actions
  saveMutualChallenge: (challenge: Omit<MutualChallenge, 'id' | 'created_at'>) => Promise<void>;
  toggleChallengeCheckin: (challengeId: string, userId: string, date: string) => Promise<void>;
  savePhysicalLog: (log: Omit<PhysicalHealthLog, 'id' | 'created_at'>) => Promise<void>;
  saveMentalLog: (log: Omit<MentalWellnessLog, 'id' | 'created_at'>) => Promise<void>;
  saveCareerMilestone: (milestone: Omit<CareerMilestone, 'id' | 'created_at'>) => Promise<void>;
  updateCareerMilestoneProgress: (id: string, completedCount: number) => Promise<void>;
  saveFinancialRecord: (record: Omit<FinancialRecord, 'id' | 'created_at'>) => Promise<void>;
  saveSocialLog: (log: Omit<SocialDevelopmentLog, 'id' | 'created_at'>) => Promise<void>;
  saveSpiritualLog: (log: Omit<SpiritualLog, 'id' | 'created_at'>) => Promise<void>;
  saveVisionGoal: (goal: Omit<LifeVisionGoal, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateVisionGoalProgress: (id: string, progress: number) => Promise<void>;
  saveKnowledgeNote: (note: Omit<KnowledgeNote, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  saveDecisionLog: (decision: Omit<DecisionLog, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  saveDigitalLog: (log: Omit<DigitalWellnessLog, 'id' | 'created_at'>) => Promise<void>;
  saveLifeAudit: (audit: Omit<LifeAudit, 'id' | 'created_at'>) => Promise<void>;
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
  toggleTodoStatus: (todoId: string, userId?: string) => Promise<void>;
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
  
  // 6 Pillars & Life Development Systems State
  const [physicalLogs, setPhysicalLogs] = useState<PhysicalHealthLog[]>([]);
  const [mentalLogs, setMentalLogs] = useState<MentalWellnessLog[]>([]);
  const [careerMilestones, setCareerMilestones] = useState<CareerMilestone[]>([]);
  const [financialRecords, setFinancialRecords] = useState<FinancialRecord[]>([]);
  const [socialLogs, setSocialLogs] = useState<SocialDevelopmentLog[]>([]);
  const [spiritualLogs, setSpiritualLogs] = useState<SpiritualLog[]>([]);
  const [visionGoals, setVisionGoals] = useState<LifeVisionGoal[]>([]);
  const [knowledgeNotes, setKnowledgeNotes] = useState<KnowledgeNote[]>([]);
  const [decisionLogs, setDecisionLogs] = useState<DecisionLog[]>([]);
  const [digitalLogs, setDigitalLogs] = useState<DigitalWellnessLog[]>([]);
  const [lifeAudits, setLifeAudits] = useState<LifeAudit[]>([]);
  const [mutualChallenges, setMutualChallenges] = useState<MutualChallenge[]>([]);

  const [categories, setCategories] = useState<TaskCategory[]>([
    { id: 'cat_health', name: 'Physical Health', slug: 'physical', icon: 'HeartPulse', color: '#10b981' },
    { id: 'cat_mental', name: 'Mental & Emotional', slug: 'mental', icon: 'Smile', color: '#8b5cf6' },
    { id: 'cat_career', name: 'Career & Learning', slug: 'career', icon: 'Code2', color: '#3b82f6' },
    { id: 'cat_finance', name: 'Financial Discipline', slug: 'finance', icon: 'Wallet', color: '#f59e0b' },
    { id: 'cat_social', name: 'Social & Kindness', slug: 'social', icon: 'Users', color: '#ec4899' },
    { id: 'cat_spiritual', name: 'Spiritual Growth', slug: 'spiritual', icon: 'Flame', color: '#d97706' }
  ]);

  const [activeTab, setActiveTab] = useState<string>('nitish-tab');
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-29');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    setSelectedDate(new Date().toISOString().split('T')[0]);

    // One-time clean slate to remove all previously added tasks/todos across both accounts
    if (!localStorage.getItem('sahasiddhi_clean_slate_v1')) {
      localStorage.removeItem('sahasiddhi_tasks');
      localStorage.removeItem('sahasiddhi_targets');
      localStorage.removeItem('sahasiddhi_logs');
      localStorage.removeItem('sahasiddhi_todos');
      localStorage.setItem('sahasiddhi_clean_slate_v1', 'true');
      fetch('/api/sync', { method: 'DELETE' }).catch(() => {});
    }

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

    // Restore 6 Pillars & Systems
    const sPhys = localStorage.getItem('sahasiddhi_physical_logs');
    if (sPhys) setPhysicalLogs(JSON.parse(sPhys));

    const sMent = localStorage.getItem('sahasiddhi_mental_logs');
    if (sMent) setMentalLogs(JSON.parse(sMent));

    const sCar = localStorage.getItem('sahasiddhi_career_milestones');
    if (sCar) setCareerMilestones(JSON.parse(sCar));

    const sFin = localStorage.getItem('sahasiddhi_financial_records');
    if (sFin) setFinancialRecords(JSON.parse(sFin));

    const sSoc = localStorage.getItem('sahasiddhi_social_logs');
    if (sSoc) setSocialLogs(JSON.parse(sSoc));

    const sSpi = localStorage.getItem('sahasiddhi_spiritual_logs');
    if (sSpi) setSpiritualLogs(JSON.parse(sSpi));

    const sVis = localStorage.getItem('sahasiddhi_vision_goals');
    if (sVis) setVisionGoals(JSON.parse(sVis));

    const sNote = localStorage.getItem('sahasiddhi_knowledge_notes');
    if (sNote) setKnowledgeNotes(JSON.parse(sNote));

    const sDec = localStorage.getItem('sahasiddhi_decision_logs');
    if (sDec) setDecisionLogs(JSON.parse(sDec));

    const sDigi = localStorage.getItem('sahasiddhi_digital_logs');
    if (sDigi) setDigitalLogs(JSON.parse(sDigi));

    const sAud = localStorage.getItem('sahasiddhi_life_audits');
    if (sAud) setLifeAudits(JSON.parse(sAud));

    const sChall = localStorage.getItem('sahasiddhi_mutual_challenges');
    if (sChall) setMutualChallenges(JSON.parse(sChall));

    const storedTodos = localStorage.getItem('sahasiddhi_todos');
    if (storedTodos) setTodos(JSON.parse(storedTodos));

    // Sync from Backend DB (/api/sync -> Supabase) if configured
    const syncFromServer = () => {
      if (!isSupabaseConfigured || !supabase) return;
      fetch('/api/sync')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data) return;
          if (Array.isArray(data.tasks) && data.tasks.length > 0) {
            setTasks(data.tasks);
            localStorage.setItem('sahasiddhi_tasks', JSON.stringify(data.tasks));
          }
          if (Array.isArray(data.targets) && data.targets.length > 0) {
            setTargets(data.targets);
            localStorage.setItem('sahasiddhi_targets', JSON.stringify(data.targets));
          }
          if (Array.isArray(data.logs) && data.logs.length > 0) {
            setTaskLogs(data.logs);
            localStorage.setItem('sahasiddhi_logs', JSON.stringify(data.logs));
          }
          if (data.group) {
            setGroup(data.group);
            localStorage.setItem('sahasiddhi_group', JSON.stringify(data.group));
          }
          if (Array.isArray(data.proposals) && data.proposals.length > 0) {
            setHeadProposals(data.proposals);
            localStorage.setItem('sahasiddhi_proposals', JSON.stringify(data.proposals));
          }
          if (Array.isArray(data.todos) && data.todos.length > 0) {
            setTodos(data.todos);
            localStorage.setItem('sahasiddhi_todos', JSON.stringify(data.todos));
          }
        })
        .catch(() => {
          // Fallback to localStorage silently
        });
    };

    syncFromServer();
    const intervalId = setInterval(syncFromServer, 15000);
    window.addEventListener('focus', syncFromServer);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', syncFromServer);
    };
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

    if (isSupabaseConfigured && supabase) {
      supabase.from('tasks').insert(newTask).then(({ error }) => {
        if (error) console.warn('Supabase tasks insert:', error.message);
      });
      supabase.from('task_targets').insert([targetNitish, targetAbyuday]).then(({ error }) => {
        if (error) console.warn('Supabase task_targets insert:', error.message);
      });
    }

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
      if (isSupabaseConfigured && supabase) {
        supabase.from('task_logs').upsert(updatedLog).then(({ error }) => {
          if (error) console.warn('Supabase task_logs upsert:', error.message);
        });
      }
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
      const updatedItem = up.find((t) => t.id === todoId);
      if (updatedItem && isSupabaseConfigured && supabase) {
        supabase
          .from('daily_todos')
          .update({
            status: updatedItem.status,
            completed_dates: updatedItem.completed_dates,
            completed_by: updatedItem.completed_by,
            completed_dates_by_user: updatedItem.completed_dates_by_user,
            completed_at: updatedItem.completed_at,
            updated_at: updatedItem.updated_at
          })
          .eq('id', todoId)
          .then(({ error }) => {
            if (error) console.warn('Supabase daily_todos update:', error.message);
          });
      }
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
    setTodos((prev) => {
      const up = [...prev, newTodo];
      localStorage.setItem('sahasiddhi_todos', JSON.stringify(up));
      return up;
    });
    if (isSupabaseConfigured && supabase) {
      supabase.from('daily_todos').insert(newTodo).then(({ error }) => {
        if (error) console.warn('Supabase daily_todos insert:', error.message);
      });
    }
  };

  const toggleTodoStatus = async (todoId: string, userId?: string) => {
    const todayStr = selectedDate || new Date().toISOString().split('T')[0];
    const targetUid = userId || currentUser.id;

    setTodos((prev) => {
      const up = prev.map((t) => {
        if (t.id === todoId) {
          const isRecurring = t.recurrence === 'daily_recurring';
          const assignees = t.assigned_to && t.assigned_to.length > 0 ? t.assigned_to : [t.created_by];

          if (isRecurring) {
            const byUser = { ...(t.completed_dates_by_user || {}) };
            const userDates = byUser[targetUid] || (t.completed_dates ? [...t.completed_dates] : []);
            const isDoneForDate = userDates.includes(todayStr);
            const updatedUserDates = isDoneForDate
              ? userDates.filter((d) => d !== todayStr)
              : [...userDates, todayStr];
            byUser[targetUid] = updatedUserDates;

            const allDoneToday = assignees.every((uid) => (byUser[uid] || []).includes(todayStr));
            return {
              ...t,
              completed_dates_by_user: byUser,
              completed_dates: updatedUserDates,
              status: allDoneToday ? ('completed' as const) : ('not_started' as const),
              updated_at: new Date().toISOString()
            };
          } else {
            const byUser = { ...(t.completed_by || {}) };
            const wasDone = byUser[targetUid] ?? (t.status === 'completed' && assignees.length === 1);
            byUser[targetUid] = !wasDone;

            const allDone = assignees.every((uid) => byUser[uid] === true);
            return {
              ...t,
              completed_by: byUser,
              status: allDone ? ('completed' as const) : ('not_started' as const),
              completed_at: allDone ? new Date().toISOString() : null,
              updated_at: new Date().toISOString()
            };
          }
        }
        return t;
      });
      localStorage.setItem('sahasiddhi_todos', JSON.stringify(up));
      const updatedItem = up.find((t) => t.id === todoId);
      if (updatedItem && isSupabaseConfigured && supabase) {
        supabase
          .from('daily_todos')
          .update({
            status: updatedItem.status,
            completed_dates: updatedItem.completed_dates,
            completed_by: updatedItem.completed_by,
            completed_dates_by_user: updatedItem.completed_dates_by_user,
            completed_at: updatedItem.completed_at,
            updated_at: updatedItem.updated_at
          })
          .eq('id', todoId)
          .then(({ error }) => {
            if (error) console.warn('Supabase daily_todos update:', error.message);
          });
      }
      return up;
    });
  };

  // Actions for 6 Pillars & Life Development Modules
  const savePhysicalLog = async (logData: Omit<PhysicalHealthLog, 'id' | 'created_at'>) => {
    const newLog: PhysicalHealthLog = { ...logData, id: `phys_${Date.now()}`, created_at: new Date().toISOString() };
    setPhysicalLogs((prev) => {
      const filtered = prev.filter((l) => !(l.user_id === logData.user_id && l.date === logData.date));
      const up = [newLog, ...filtered];
      localStorage.setItem('sahasiddhi_physical_logs', JSON.stringify(up));
      return up;
    });
  };

  const saveMentalLog = async (logData: Omit<MentalWellnessLog, 'id' | 'created_at'>) => {
    const newLog: MentalWellnessLog = { ...logData, id: `ment_${Date.now()}`, created_at: new Date().toISOString() };
    setMentalLogs((prev) => {
      const filtered = prev.filter((l) => !(l.user_id === logData.user_id && l.date === logData.date));
      const up = [newLog, ...filtered];
      localStorage.setItem('sahasiddhi_mental_logs', JSON.stringify(up));
      return up;
    });
  };

  const saveCareerMilestone = async (milestone: Omit<CareerMilestone, 'id' | 'created_at'>) => {
    const newMilestone: CareerMilestone = { ...milestone, id: `car_${Date.now()}`, created_at: new Date().toISOString() };
    setCareerMilestones((prev) => {
      const up = [newMilestone, ...prev];
      localStorage.setItem('sahasiddhi_career_milestones', JSON.stringify(up));
      return up;
    });
  };

  const updateCareerMilestoneProgress = async (id: string, completedCount: number) => {
    setCareerMilestones((prev) => {
      const up = prev.map((m) =>
        m.id === id
          ? {
              ...m,
              completed_count: completedCount,
              status: completedCount >= m.target_count ? ('completed' as const) : ('in_progress' as const)
            }
          : m
      );
      localStorage.setItem('sahasiddhi_career_milestones', JSON.stringify(up));
      return up;
    });
  };

  const saveFinancialRecord = async (record: Omit<FinancialRecord, 'id' | 'created_at'>) => {
    const newRecord: FinancialRecord = { ...record, id: `fin_${Date.now()}`, created_at: new Date().toISOString() };
    setFinancialRecords((prev) => {
      const up = [newRecord, ...prev];
      localStorage.setItem('sahasiddhi_financial_records', JSON.stringify(up));
      return up;
    });
  };

  const saveSocialLog = async (logData: Omit<SocialDevelopmentLog, 'id' | 'created_at'>) => {
    const newLog: SocialDevelopmentLog = { ...logData, id: `soc_${Date.now()}`, created_at: new Date().toISOString() };
    setSocialLogs((prev) => {
      const up = [newLog, ...prev];
      localStorage.setItem('sahasiddhi_social_logs', JSON.stringify(up));
      return up;
    });
  };

  const saveSpiritualLog = async (logData: Omit<SpiritualLog, 'id' | 'created_at'>) => {
    const newLog: SpiritualLog = { ...logData, id: `spi_${Date.now()}`, created_at: new Date().toISOString() };
    setSpiritualLogs((prev) => {
      const up = [newLog, ...prev];
      localStorage.setItem('sahasiddhi_spiritual_logs', JSON.stringify(up));
      return up;
    });
  };

  const saveVisionGoal = async (goalData: Omit<LifeVisionGoal, 'id' | 'created_at' | 'updated_at'>) => {
    const newGoal: LifeVisionGoal = {
      ...goalData,
      id: `vis_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setVisionGoals((prev) => {
      const up = [newGoal, ...prev];
      localStorage.setItem('sahasiddhi_vision_goals', JSON.stringify(up));
      return up;
    });
  };

  const updateVisionGoalProgress = async (id: string, progress: number) => {
    setVisionGoals((prev) => {
      const up = prev.map((g) => (g.id === id ? { ...g, progress_percentage: progress, updated_at: new Date().toISOString() } : g));
      localStorage.setItem('sahasiddhi_vision_goals', JSON.stringify(up));
      return up;
    });
  };

  const saveKnowledgeNote = async (noteData: Omit<KnowledgeNote, 'id' | 'created_at' | 'updated_at'>) => {
    const newNote: KnowledgeNote = {
      ...noteData,
      id: `note_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setKnowledgeNotes((prev) => {
      const up = [newNote, ...prev];
      localStorage.setItem('sahasiddhi_knowledge_notes', JSON.stringify(up));
      return up;
    });
  };

  const saveDecisionLog = async (decisionData: Omit<DecisionLog, 'id' | 'created_at' | 'updated_at'>) => {
    const newDecision: DecisionLog = {
      ...decisionData,
      id: `dec_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setDecisionLogs((prev) => {
      const up = [newDecision, ...prev];
      localStorage.setItem('sahasiddhi_decision_logs', JSON.stringify(up));
      return up;
    });
  };

  const saveDigitalLog = async (logData: Omit<DigitalWellnessLog, 'id' | 'created_at'>) => {
    const newLog: DigitalWellnessLog = { ...logData, id: `digi_${Date.now()}`, created_at: new Date().toISOString() };
    setDigitalLogs((prev) => {
      const filtered = prev.filter((l) => !(l.user_id === logData.user_id && l.date === logData.date));
      const up = [newLog, ...filtered];
      localStorage.setItem('sahasiddhi_digital_logs', JSON.stringify(up));
      return up;
    });
  };

  const saveLifeAudit = async (auditData: Omit<LifeAudit, 'id' | 'created_at'>) => {
    const newAudit: LifeAudit = { ...auditData, id: `aud_${Date.now()}`, created_at: new Date().toISOString() };
    setLifeAudits((prev) => {
      const filtered = prev.filter((a) => !(a.user_id === auditData.user_id && a.audit_type === auditData.audit_type && a.period_label === auditData.period_label));
      const up = [newAudit, ...filtered];
      localStorage.setItem('sahasiddhi_life_audits', JSON.stringify(up));
      return up;
    });
  };

  const saveMutualChallenge = async (challengeData: Omit<MutualChallenge, 'id' | 'created_at'>) => {
    const newChall: MutualChallenge = {
      ...challengeData,
      id: `chall_${Date.now()}`,
      created_at: new Date().toISOString()
    };
    setMutualChallenges((prev) => {
      const up = [newChall, ...prev];
      localStorage.setItem('sahasiddhi_mutual_challenges', JSON.stringify(up));
      return up;
    });
  };

  const toggleChallengeCheckin = async (challengeId: string, userId: string, date: string) => {
    setMutualChallenges((prev) => {
      const up = prev.map((c) => {
        if (c.id === challengeId) {
          const isNitish = userId === FRIEND_NITISH.id;
          const currentDates = isNitish ? c.nitish_completed_dates : c.abyuday_completed_dates;
          const exists = currentDates.includes(date);
          const updatedDates = exists ? currentDates.filter((d) => d !== date) : [...currentDates, date];

          return {
            ...c,
            nitish_completed_dates: isNitish ? updatedDates : c.nitish_completed_dates,
            abyuday_completed_dates: !isNitish ? updatedDates : c.abyuday_completed_dates
          };
        }
        return c;
      });
      localStorage.setItem('sahasiddhi_mutual_challenges', JSON.stringify(up));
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
        physicalLogs,
        mentalLogs,
        careerMilestones,
        financialRecords,
        socialLogs,
        spiritualLogs,
        visionGoals,
        knowledgeNotes,
        decisionLogs,
        digitalLogs,
        lifeAudits,
        mutualChallenges,
        activeTab,
        setActiveTab,
        selectedDate,
        setSelectedDate,
        theme: 'light',
        toggleTheme: () => {},
        savePhysicalLog,
        saveMentalLog,
        saveCareerMilestone,
        updateCareerMilestoneProgress,
        saveFinancialRecord,
        saveSocialLog,
        saveSpiritualLog,
        saveVisionGoal,
        updateVisionGoalProgress,
        saveKnowledgeNote,
        saveDecisionLog,
        saveDigitalLog,
        saveLifeAudit,
        saveMutualChallenge,
        toggleChallengeCheckin,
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
