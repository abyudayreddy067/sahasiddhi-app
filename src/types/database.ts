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
  completed_by?: Record<string, boolean>;
  completed_dates_by_user?: Record<string, string[]>;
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

// ==============================================================================
// COMPLETE LIFE DEVELOPMENT SYSTEM DOMAIN INTERFACES
// ==============================================================================

export type LifePillar = 'physical' | 'mental' | 'career' | 'finance' | 'social' | 'spiritual';

export interface PhysicalHealthLog {
  id: string;
  user_id: string;
  date: string;
  steps: number;
  water_liters: number;
  sleep_hours: number;
  workout_mins: number;
  workout_type?: string;
  notes?: string;
  created_at: string;
}

export interface MentalWellnessLog {
  id: string;
  user_id: string;
  date: string;
  mood_score: number; // 1-5
  stress_level: number; // 1-5
  gratitude_text?: string;
  reflection_notes?: string;
  is_private: boolean;
  created_at: string;
}

export interface CareerMilestone {
  id: string;
  user_id: string;
  title: string;
  track: 'DSA' | 'Development' | 'Interview Prep' | 'Certifications' | 'System Design' | 'Aptitude';
  target_count: number;
  completed_count: number;
  target_date?: string;
  status: 'in_progress' | 'completed' | 'paused';
  notes?: string;
  is_shared: boolean;
  created_at: string;
}

export interface FinancialRecord {
  id: string;
  user_id: string;
  type: 'income' | 'expense' | 'savings_deposit';
  category: 'Food' | 'Learning' | 'Rent' | 'Tech' | 'Health' | 'Investment' | 'Misc';
  amount: number;
  date: string;
  description?: string;
  is_private: boolean;
  created_at: string;
}

export interface SocialDevelopmentLog {
  id: string;
  user_id: string;
  date: string;
  activity_type: 'family_time' | 'friend_connect' | 'act_of_kindness' | 'volunteering' | 'mentorship';
  title: string;
  duration_mins: number;
  reflection?: string;
  is_shared: boolean;
  created_at: string;
}

export interface SpiritualLog {
  id: string;
  user_id: string;
  date: string;
  practice_type: 'meditation' | 'prayer' | 'scripture_reading' | 'chanting' | 'seva' | 'reflection';
  title: string;
  duration_mins: number;
  count_or_pages: number;
  notes?: string;
  is_private: boolean;
  created_at: string;
}

export interface LifeVisionGoal {
  id: string;
  user_id: string;
  horizon: '1_year' | '3_year' | '5_year';
  pillar: LifePillar;
  title: string;
  description?: string;
  target_date?: string;
  progress_percentage: number;
  quarterly_breakdown?: Array<{ quarter: string; action: string; completed: boolean }>;
  is_shared: boolean;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeNote {
  id: string;
  user_id: string;
  title: string;
  category: 'Book Summary' | 'DSA & System Design' | 'Mindset' | 'Life Lesson' | 'Finance' | 'Career';
  content: string;
  tags: string[];
  is_favorite: boolean;
  is_shared: boolean;
  created_at: string;
  updated_at: string;
}

export interface DecisionLog {
  id: string;
  user_id: string;
  title: string;
  date: string;
  situation: string;
  options_considered: string;
  final_choice: string;
  reasoning: string;
  expected_outcome?: string;
  actual_outcome?: string;
  review_date?: string;
  lessons_learned?: string;
  is_reviewed: boolean;
  created_at: string;
  updated_at: string;
}

export interface DigitalWellnessLog {
  id: string;
  user_id: string;
  date: string;
  screen_time_mins: number;
  deep_work_mins: number;
  no_phone_morning: boolean;
  no_phone_bedtime: boolean;
  distraction_count: number;
  distraction_notes?: string;
  created_at: string;
}

export interface LifeAudit {
  id: string;
  user_id: string;
  audit_type: 'sunday_review' | 'monthly_audit';
  period_label: string;
  q_accomplishments?: string;
  q_learnings?: string;
  q_time_wasters?: string;
  q_health_review?: string;
  q_career_review?: string;
  q_spiritual_review?: string;
  q_relationship_review?: string;
  q_mistakes_avoid?: string;
  q_top_priorities?: string;
  pillar_scores?: Record<LifePillar, number>;
  is_private: boolean;
  created_at: string;
}

// ==============================================================================
// MUTUAL MICRO-CHALLENGES (7-Day & 21-Day Shared Sprints)
// ==============================================================================

export interface MutualChallenge {
  id: string;
  title: string;
  description: string;
  pillar: LifePillar;
  duration_days: 7 | 14 | 21 | 30;
  start_date: string;
  end_date: string;
  created_by: string;
  rules: string[];
  nitish_completed_dates: string[];
  abyuday_completed_dates: string[];
  status: 'active' | 'completed' | 'abandoned';
  reward_notes?: string;
  created_at: string;
}
