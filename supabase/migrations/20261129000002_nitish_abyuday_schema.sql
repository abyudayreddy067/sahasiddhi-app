-- ==============================================================================
-- SAHASIDDHI (सहसिद्धि) - Complete Schema for Nitish & Abyuday
-- Single source of truth with Shared Password Credentials, Effective-Dated Targets,
-- and Mutual Head Appointment Workflow.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES (Nitish & Abyuday)
CREATE TABLE IF NOT EXISTS public.profiles (
    id TEXT PRIMARY KEY, -- 'usr_nitish', 'usr_abyuday'
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    timezone TEXT DEFAULT 'Asia/Kolkata' NOT NULL,
    theme_preference TEXT DEFAULT 'dark' CHECK (theme_preference IN ('light', 'dark', 'system')),
    accent_color TEXT DEFAULT '#3b82f6',
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. GROUPS
CREATE TABLE IF NOT EXISTS public.groups (
    id TEXT PRIMARY KEY DEFAULT 'grp_sahasiddhi_core',
    name TEXT NOT NULL DEFAULT 'Nitish & Abyuday Circle',
    invite_code TEXT UNIQUE NOT NULL DEFAULT 'SAHA-NA-2026',
    current_head_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
    is_setup_completed BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. GROUP MEMBERS
CREATE TABLE IF NOT EXISTS public.group_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'member' NOT NULL CHECK (role IN ('member', 'head')),
    joined_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(group_id, user_id)
);

-- 4. SHARED PASSWORD CREDENTIALS
CREATE TABLE IF NOT EXISTS public.shared_password_credentials (
    id TEXT PRIMARY KEY DEFAULT 'primary_circle_cred',
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    password_hash TEXT NOT NULL, -- Strong bcrypt hash
    updated_by TEXT REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. HEAD PROPOSALS (Mutual Approval System)
CREATE TABLE IF NOT EXISTS public.head_proposals (
    id TEXT PRIMARY KEY DEFAULT ('prop_' || extract(epoch from now())::bigint),
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    proposed_by TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    candidate_user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'superseded')),
    proposal_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    resolved_at TIMESTAMPTZ
);

-- 6. HEAD APPROVALS (Requires BOTH Nitish & Abyuday to approve)
CREATE TABLE IF NOT EXISTS public.head_approvals (
    id TEXT PRIMARY KEY DEFAULT ('appr_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    proposal_id TEXT NOT NULL REFERENCES public.head_proposals(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    decision TEXT NOT NULL CHECK (decision IN ('approved', 'rejected')),
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(proposal_id, user_id)
);

-- 7. TASK CATEGORIES
CREATE TABLE IF NOT EXISTS public.task_categories (
    id TEXT PRIMARY KEY,
    group_id TEXT REFERENCES public.groups(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT 'target',
    color TEXT DEFAULT '#3b82f6',
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 8. TASKS (Strictly Zero Default Habits - Created dynamically by Head)
CREATE TABLE IF NOT EXISTS public.tasks (
    id TEXT PRIMARY KEY DEFAULT ('tsk_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    category_id TEXT NOT NULL REFERENCES public.task_categories(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    description TEXT,
    measurement_type TEXT NOT NULL CHECK (measurement_type IN ('numeric', 'duration', 'boolean', 'count', 'max_limit', 'custom')),
    unit TEXT NOT NULL,
    scoring_direction TEXT NOT NULL DEFAULT 'higher_is_better' CHECK (scoring_direction IN ('higher_is_better', 'lower_is_better')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    frequency TEXT DEFAULT 'daily' NOT NULL CHECK (frequency IN ('daily', 'weekdays', 'weekends', 'custom')),
    created_by TEXT NOT NULL REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 9. TASK OWNERS (Assigned friend who monitors performance for both)
CREATE TABLE IF NOT EXISTS public.task_owners (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id TEXT NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(task_id)
);

-- 10. TASK TARGETS (Effective-dated individual target values set ONLY by Head)
CREATE TABLE IF NOT EXISTS public.task_targets (
    id TEXT PRIMARY KEY DEFAULT ('tgt_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    task_id TEXT NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_value NUMERIC(10,2) NOT NULL,
    effective_from DATE NOT NULL,
    effective_to DATE, -- NULL indicates active indefinitely
    set_by_head_id TEXT NOT NULL REFERENCES public.profiles(id),
    change_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT chk_effective_dates CHECK (effective_to IS NULL OR effective_to >= effective_from)
);

-- 11. TASK LOGS (Daily entries for every date)
CREATE TABLE IF NOT EXISTS public.task_logs (
    id TEXT PRIMARY KEY DEFAULT ('log_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    task_id TEXT NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    actual_value NUMERIC(10,2), -- Blank is NULL, 0 is distinct
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    notes TEXT,
    is_private_notes BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(task_id, user_id, date)
);

-- 12. DAILY TODOS (Personal and Shared Planner items)
CREATE TABLE IF NOT EXISTS public.daily_todos (
    id TEXT PRIMARY KEY DEFAULT ('todo_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium' NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    due_date DATE,
    status TEXT DEFAULT 'not_started' NOT NULL CHECK (status IN ('not_started', 'in_progress', 'completed', 'delayed', 'cancelled')),
    is_shared BOOLEAN DEFAULT FALSE NOT NULL,
    created_by TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    assigned_to TEXT[] DEFAULT '{}',
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 13. GOALS
CREATE TABLE IF NOT EXISTS public.goals (
    id TEXT PRIMARY KEY DEFAULT ('goal_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    target_value NUMERIC(10,2) NOT NULL,
    current_value NUMERIC(10,2) DEFAULT 0 NOT NULL,
    unit TEXT NOT NULL,
    start_date DATE NOT NULL,
    target_date DATE NOT NULL,
    status TEXT DEFAULT 'in_progress' NOT NULL CHECK (status IN ('in_progress', 'achieved', 'abandoned')),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 14. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id TEXT PRIMARY KEY DEFAULT ('notif_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    group_id TEXT REFERENCES public.groups(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 15. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY DEFAULT ('audit_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    group_id TEXT REFERENCES public.groups(id) ON DELETE CASCADE,
    performed_by TEXT NOT NULL REFERENCES public.profiles(id),
    action_type TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Seed Initial Profiles for Nitish & Abyuday (NO DEFAULT TASKS/LOGS)
INSERT INTO public.profiles (id, email, full_name, timezone, theme_preference, accent_color)
VALUES 
    ('usr_nitish', 'nitish@sahasiddhi.com', 'Nitish', 'Asia/Kolkata', 'dark', '#3b82f6'),
    ('usr_abyuday', 'abyuday@sahasiddhi.com', 'Abyuday', 'Asia/Kolkata', 'dark', '#10b981')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.groups (id, name, invite_code, current_head_id, is_setup_completed)
VALUES ('grp_sahasiddhi_core', 'Nitish & Abyuday Circle', 'SAHA-NA-2026', NULL, FALSE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.task_categories (id, group_id, name, slug, icon, color)
VALUES
    ('cat_health', 'grp_sahasiddhi_core', 'Health & Fitness', 'health-fitness', 'HeartPulse', '#10b981'),
    ('cat_digital', 'grp_sahasiddhi_core', 'Digital Discipline', 'digital-discipline', 'Smartphone', '#f59e0b'),
    ('cat_career', 'grp_sahasiddhi_core', 'Learning & Career', 'learning-career', 'Code2', '#3b82f6'),
    ('cat_dev', 'grp_sahasiddhi_core', 'Personal Growth', 'personal-development', 'Compass', '#ec4899'),
    ('cat_resp', 'grp_sahasiddhi_core', 'Responsibilities', 'responsibilities', 'CheckSquare', '#8b5cf6')
ON CONFLICT (id) DO NOTHING;
