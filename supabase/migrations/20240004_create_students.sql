-- 20240004_create_students.sql

CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Assigned staff
  assigned_staff_id UUID REFERENCES auth.users(id),

  -- Academic
  full_name TEXT NOT NULL,
  register_number TEXT UNIQUE NOT NULL,
  batch TEXT NOT NULL,               -- e.g. "2022–2025"
  year_of_study year_of_study NOT NULL,
  academic_year_of_joining TEXT NOT NULL,
  admission_date DATE NOT NULL,
  is_lateral_entry BOOLEAN DEFAULT FALSE,

  -- Personal
  dob DATE,
  gender gender_type,
  blood_group TEXT,
  nationality TEXT,
  religion TEXT,
  caste TEXT,
  aadhar CHAR(12) CHECK (aadhar ~ '^\d{12}$'),
  mobile CHAR(10) CHECK (mobile ~ '^\d{10}$'),
  email TEXT CHECK (email ~* '^[^@]+@[^@]+\.[^@]+$'),
  address TEXT,
  location_type location_type,
  photo_url TEXT,

  -- Bank details
  bank_account_no TEXT,
  bank_ifsc TEXT,
  bank_name TEXT,
  bank_branch TEXT,
  bank_city TEXT,

  -- Family
  father_name TEXT,
  father_occupation TEXT,
  father_income NUMERIC,
  mother_name TEXT,
  mother_occupation TEXT,
  parents_contact CHAR(10) CHECK (parents_contact ~ '^\d{10}$'),

  -- Achievements (array of {title, description, certificate_url})
  achievements JSONB DEFAULT '[]',

  -- Soft delete
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id),

  -- Optimistic lock
  last_updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
