-- ==============================================================================
-- SAHASIDDHI: COMPLETE LIFE DEVELOPMENT SYSTEM SCHEMA (MIGRATION 000004)
-- Six Pillars: Physical, Mental, Career, Finance, Social, Spiritual
-- Vision, Knowledge Vault, Decision Journal, Digital Discipline, Sunday Life Review, Monthly Audit
-- ==============================================================================

-- 1. EXTEND TASK CATEGORIES WITH PILLAR ENUM
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS pillar TEXT DEFAULT 'general';

-- 2. PHYSICAL HEALTH LOGS (Steps, Water, Sleep, Workout metrics)
CREATE TABLE IF NOT EXISTS public.physical_health_logs (
    id TEXT PRIMARY KEY DEFAULT ('phys_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    steps INT DEFAULT 0,
    water_liters NUMERIC(3,1) DEFAULT 0.0,
    sleep_hours NUMERIC(3,1) DEFAULT 0.0,
    workout_mins INT DEFAULT 0,
    workout_type TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, date)
);

-- 3. MENTAL & EMOTIONAL WELLNESS (Mood, Stress, Gratitude, Reflection)
CREATE TABLE IF NOT EXISTS public.mental_wellness_logs (
    id TEXT PRIMARY KEY DEFAULT ('ment_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    mood_score INT CHECK (mood_score BETWEEN 1 AND 5), -- 1=Low, 5=Peak
    stress_level INT CHECK (stress_level BETWEEN 1 AND 5), -- 1=Calm, 5=High
    gratitude_text TEXT,
    reflection_notes TEXT,
    is_private BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, date)
);

-- 4. CAREER & INTELLECTUAL DEVELOPMENT (DSA, Courses, Projects, Milestones)
CREATE TABLE IF NOT EXISTS public.career_milestones (
    id TEXT PRIMARY KEY DEFAULT ('car_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    track TEXT NOT NULL, -- 'DSA', 'Development', 'Interview Prep', 'Certifications', 'System Design'
    target_count INT DEFAULT 1,
    completed_count INT DEFAULT 0,
    target_date DATE,
    status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'paused')),
    notes TEXT,
    is_shared BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. FINANCIAL TRACKER (Income, Expenses, Budgets, Savings Goals - Private by default)
CREATE TABLE IF NOT EXISTS public.financial_records (
    id TEXT PRIMARY KEY DEFAULT ('fin_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense', 'savings_deposit')),
    category TEXT NOT NULL, -- 'Food', 'Learning', 'Rent', 'Tech', 'Health', 'Investment', 'Misc'
    amount NUMERIC(10,2) NOT NULL,
    date DATE NOT NULL,
    description TEXT,
    is_private BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 6. SOCIAL & PERSONAL DEVELOPMENT (Kindness, Family Time, Community Service)
CREATE TABLE IF NOT EXISTS public.social_development_logs (
    id TEXT PRIMARY KEY DEFAULT ('soc_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    activity_type TEXT NOT NULL, -- 'family_time', 'friend_connect', 'act_of_kindness', 'volunteering', 'mentorship'
    title TEXT NOT NULL,
    duration_mins INT DEFAULT 0,
    reflection TEXT,
    is_shared BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 7. SPIRITUAL DEVELOPMENT (Sadhana, Prayer, Meditation, Scripture Reading, Chanting)
CREATE TABLE IF NOT EXISTS public.spiritual_logs (
    id TEXT PRIMARY KEY DEFAULT ('spi_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    practice_type TEXT NOT NULL, -- 'meditation', 'prayer', 'scripture_reading', 'chanting', 'seva', 'reflection'
    title TEXT NOT NULL,
    duration_mins INT DEFAULT 0,
    count_or_pages INT DEFAULT 0,
    notes TEXT,
    is_private BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 8. LIFE VISION & LONG-TERM ROADMAP (1-yr, 3-yr, 5-yr, Quarterly Breakdown)
CREATE TABLE IF NOT EXISTS public.life_vision_goals (
    id TEXT PRIMARY KEY DEFAULT ('vis_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    horizon TEXT NOT NULL CHECK (horizon IN ('1_year', '3_year', '5_year')),
    pillar TEXT NOT NULL CHECK (pillar IN ('physical', 'mental', 'career', 'finance', 'social', 'spiritual')),
    title TEXT NOT NULL,
    description TEXT,
    target_date DATE,
    progress_percentage INT DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
    quarterly_breakdown JSONB DEFAULT '[]'::jsonb,
    is_shared BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 9. PERSONAL KNOWLEDGE VAULT (Ideas, Summaries, Concepts, Lesson Notes)
CREATE TABLE IF NOT EXISTS public.knowledge_notes (
    id TEXT PRIMARY KEY DEFAULT ('note_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL, -- 'Book Summary', 'DSA & System Design', 'Mindset', 'Life Lesson', 'Finance'
    content TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    is_favorite BOOLEAN DEFAULT FALSE NOT NULL,
    is_shared BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 10. DECISION JOURNAL (Situation, Choices, Decision, Expected vs Actual, Retrospectives)
CREATE TABLE IF NOT EXISTS public.decision_logs (
    id TEXT PRIMARY KEY DEFAULT ('dec_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    date DATE NOT NULL,
    situation TEXT NOT NULL,
    options_considered TEXT NOT NULL,
    final_choice TEXT NOT NULL,
    reasoning TEXT NOT NULL,
    expected_outcome TEXT,
    actual_outcome TEXT,
    review_date DATE,
    lessons_learned TEXT,
    is_reviewed BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 11. DIGITAL DISCIPLINE & WELLNESS (Screen-time, Deep Work, Limits, Distraction Logs)
CREATE TABLE IF NOT EXISTS public.digital_wellness_logs (
    id TEXT PRIMARY KEY DEFAULT ('digi_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    screen_time_mins INT DEFAULT 0,
    deep_work_mins INT DEFAULT 0,
    no_phone_morning BOOLEAN DEFAULT FALSE NOT NULL,
    no_phone_bedtime BOOLEAN DEFAULT FALSE NOT NULL,
    distraction_count INT DEFAULT 0,
    distraction_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, date)
);

-- 12. SUNDAY LIFE REVIEWS & MONTHLY LIFE AUDITS
CREATE TABLE IF NOT EXISTS public.life_audits (
    id TEXT PRIMARY KEY DEFAULT ('aud_' || extract(epoch from now())::bigint || '_' || floor(random()*1000)),
    user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    audit_type TEXT NOT NULL CHECK (audit_type IN ('sunday_review', 'monthly_audit')),
    period_label TEXT NOT NULL, -- e.g. "2026-W48" or "2026-11"
    q_accomplishments TEXT,
    q_learnings TEXT,
    q_time_wasters TEXT,
    q_health_review TEXT,
    q_career_review TEXT,
    q_spiritual_review TEXT,
    q_relationship_review TEXT,
    q_mistakes_avoid TEXT,
    q_top_priorities TEXT,
    pillar_scores JSONB DEFAULT '{}'::jsonb,
    is_private BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, audit_type, period_label)
);

-- Enable RLS on all newly created tables
ALTER TABLE public.physical_health_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mental_wellness_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_development_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spiritual_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.life_vision_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decision_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_wellness_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.life_audits ENABLE ROW LEVEL SECURITY;
