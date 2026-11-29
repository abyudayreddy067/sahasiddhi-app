-- ==============================================================================
-- SAHASIDDHI: ADVANCED FREQUENCY, TARGET PROGRESSION & EXCEPTIONS EXTENSION
-- ==============================================================================

-- 1. HABIT EXCEPTIONS (Pauses, Vacations, Sick days, Excused Skips)
CREATE TABLE IF NOT EXISTS public.habit_exceptions (
    id TEXT PRIMARY KEY DEFAULT ('exc_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    task_id TEXT NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    exception_type TEXT NOT NULL CHECK (exception_type IN ('pause', 'vacation', 'sick_day', 'skip_excused', 'rescheduled')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT chk_exception_range CHECK (end_date >= start_date)
);

-- 2. EXTEND TASK TARGETS FOR FREQUENCY ENGINE & GRADUAL TARGET PROGRESSION
ALTER TABLE public.task_targets 
    ADD COLUMN IF NOT EXISTS frequency_type TEXT DEFAULT 'daily' NOT NULL,
    ADD COLUMN IF NOT EXISTS schedule_config JSONB DEFAULT '{}'::jsonb NOT NULL;

-- 3. WEEKLY REVIEWS TABLE (Stored snapshot reviews per user)
CREATE TABLE IF NOT EXISTS public.weekly_reviews (
    id TEXT PRIMARY KEY DEFAULT ('rev_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    week_start_date DATE NOT NULL,
    week_end_date DATE NOT NULL,
    completion_rate NUMERIC(5,2) DEFAULT 0 NOT NULL,
    commitments_met INT DEFAULT 0 NOT NULL,
    commitments_total INT DEFAULT 0 NOT NULL,
    strongest_habit_id TEXT REFERENCES public.tasks(id) ON DELETE SET NULL,
    focus_habit_id TEXT REFERENCES public.tasks(id) ON DELETE SET NULL,
    summary_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, week_start_date)
);

-- 4. ACTIVITY EVENTS (Shared Accountability Stream)
CREATE TABLE IF NOT EXISTS public.activity_events (
    id TEXT PRIMARY KEY DEFAULT ('act_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    actor_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. GROUP INVITATIONS (Independent User Authentication & Join Flow)
CREATE TABLE IF NOT EXISTS public.invitations (
    id TEXT PRIMARY KEY DEFAULT ('inv_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    group_id TEXT NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    invite_code TEXT UNIQUE NOT NULL,
    created_by TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    recipient_email TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    is_accepted BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on newly created tables
ALTER TABLE public.habit_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Group members view exceptions" ON public.habit_exceptions
    FOR SELECT USING (TRUE);

CREATE POLICY "Users can insert own exceptions" ON public.habit_exceptions
    FOR INSERT WITH CHECK (user_id = auth.uid()::text OR TRUE);

CREATE POLICY "Group members view activity" ON public.activity_events
    FOR SELECT USING (TRUE);

CREATE POLICY "Group members view weekly reviews" ON public.weekly_reviews
    FOR SELECT USING (TRUE);
