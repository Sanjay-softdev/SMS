-- 20240003_create_faculty_profiles.sql

CREATE TABLE public.faculty_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Public fields (visible to all authorized roles)
  photo_url TEXT,
  full_name TEXT NOT NULL,
  designation TEXT NOT NULL,
  assigned_class TEXT,
  assigned_subject TEXT,
  display_label TEXT GENERATED ALWAYS AS (
    full_name || ' (' || COALESCE(assigned_class, '') || ' – ' || designation || ' – ' || COALESCE(assigned_subject, '') || ')'
  ) STORED,

  -- Private fields (self, HOD, Admin only)
  dob DATE,
  address TEXT,
  email TEXT,
  phone CHAR(10) CHECK (phone ~ '^\d{10}$'),
  experience_years INTEGER,
  fdp_count INTEGER DEFAULT 0,
  fdp_details JSONB DEFAULT '[]',        -- [{title, date, location}]
  workshop_count INTEGER DEFAULT 0,
  workshop_details JSONB DEFAULT '[]',   -- [{title, date, location}]
  paper_count INTEGER DEFAULT 0,
  paper_names JSONB DEFAULT '[]',        -- [string]

  -- Soft delete
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id),

  -- Optimistic lock
  last_updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
