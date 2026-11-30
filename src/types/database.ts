export type MeasurementType = 'numeric' | 'duration' | 'boolean' | 'count' | 'max_limit' | 'custom';
export type ScoringDirection = 'higher_is_better' | 'lower_is_better';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TodoStatus = 'not_started' | 'in_progress' | 'completed' | 'delayed' | 'cancelled';
export type Frequency = 'daily' | 'weekdays' | 'weekends' | 'custom';

export interface TaskCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  color: string;
  is_predefined?: boolean;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  group_id?: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export type FrequencyType =
  | 'daily'
  | 'specific_weekdays' // e.g. Mon, Wed, Fri
  | 'n_times_per_week'  // e.g. 3 sessions / week
  | 'weekly_quantity'   // e.g. 10 hours or 50 pages / week
  | 'n_times_per_month' // e.g. 4 times / month
  | 'monthly_quantity'  // e.g. 1 book / month
  | 'custom_schedule'   // specific dates
  | 'custom_interval'   // e.g. every 2 days
  | 'one_time_deadline'
  | 'flexible_recurring';

export type ExceptionType = 'pause' | 'vacation' | 'sick_day' | 'skip_excused' | 'rescheduled';

export interface ScheduleConfig {
  weekdays?: number[]; // 0=Sunday, 1=Monday, 2=Tuesday, etc.
  target_count?: number; // for n_times_per_week or n_times_per_month
  interval_days?: number; // for custom_interval
  custom_dates?: string[]; // YYYY-MM-DD
  deadline?: string;
  week_start_day?: number; // default 1 (Monday)
}

export interface Profile {
  id: string; // Auth UUID
  email: string;
  full_name: string;
  avatar_url?: string;
  timezone: string;
  theme_preference: 'light' | 'dark' | 'system';
  accent_color: string;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: string;
  name: string;
  invite_code: string;
  current_head_id?: string | null;
  is_setup_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: 'member' | 'head';
  joined_at: string;
}

export interface Invitation {
  id: string;
  group_id: string;
  invite_code: string;
  created_by: string;
  recipient_email?: string;
  expires_at: string;
  is_accepted: boolean;
}

export interface Task {
  id: string;
  group_id: string;
  category_id: string;
  title: string;
  description?: string;
  measurement_type: MeasurementType;
  unit: string;
  scoring_direction: ScoringDirection;
  priority: Priority;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  owner_id?: string;
  appointed_head_id?: string | null; // Optional appointed head for this task
}

export interface TaskTarget {
  id: string;
  task_id: string;
  user_id: string;
  target_value: number;
  frequency_type: FrequencyType;
  schedule_config: ScheduleConfig;
  effective_from: string; // YYYY-MM-DD
  effective_to?: string | null; // NULL = ongoing
  set_by_head_id: string;
  change_reason?: string;
  created_at: string;
}

export interface HabitException {
  id: string;
  task_id: string;
  user_id: string;
  exception_type: ExceptionType;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  reason: string;
  created_at: string;
}

export interface TaskLog {
  id: string;
  task_id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  actual_value: number | null; // null = unlogged
  is_completed: boolean;
  notes?: string;
  is_private_notes: boolean;
  created_at: string;
  updated_at: string;
}

export interface PeriodProgressResult {
  status:
    | 'not_started'
    | 'in_progress'
    | 'target_achieved'
    | 'target_exceeded'
    | 'missed_deadline'
    | 'paused'
    | 'not_scheduled';
  actualAccumulated: number;
  targetValue: number;
  sessionsCompleted: number;
  targetSessions: number;
  completionPercentage: number;
  isExempt: boolean;
  periodLabel: string;
}

export interface WeeklyReview {
  id: string;
  group_id: string;
  user_id: string;
  week_start_date: string; // YYYY-MM-DD
  week_end_date: string; // YYYY-MM-DD
  completion_rate: number;
  commitments_met: number;
  commitments_total: number;
  strongest_habit_id?: string;
  focus_habit_id?: string;
  summary_notes?: string;
  created_at: string;
}

export interface ActivityEvent {
  id: string;
  group_id: string;
  actor_id: string;
  event_type: 'habit_completed' | 'habit_created' | 'target_updated' | 'head_appointed' | 'review_generated' | 'exception_added';
  title: string;
  description: string;
  metadata?: any;
  created_at: string;
}

export interface DailyTodo {
  id: string;
  group_id: string;
  title: string;
  description?: string;
  priority: Priority;
  due_date?: string | null;
  status: TodoStatus;
  is_shared: boolean;
  created_by: string;
  assigned_to?: string[];
  recurrence?: 'today_only' | 'daily_recurring';
  completed_dates?: string[];
  completed_at?: string | null;
  appointed_head_id?: string | null; // Optional appointed head for this todo/task
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  group_id: string;
  user_id: string;
  title: string;
  description?: string;
  target_value: number;
  current_value: number;
  unit: string;
  start_date: string;
  target_date: string;
  status: 'in_progress' | 'achieved' | 'abandoned';
  is_private?: boolean;
}

export interface HeadAppointmentProposal {
  id: string;
  group_id: string;
  proposed_by: string;
  candidate_user_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'superseded';
  proposal_reason?: string;
  created_at: string;
  resolved_at?: string;
}

export interface HeadAppointmentApproval {
  id: string;
  proposal_id: string;
  user_id: string;
  decision: 'approved' | 'rejected';
  remarks?: string;
  created_at: string;
}
