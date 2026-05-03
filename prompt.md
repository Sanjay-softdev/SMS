# Sri Balaji Arts & Science College – BCA Department
## Student & Faculty Management System — Corrected Full Prompt v3.0
### (Supabase Edition — All Logic Errors Fixed)

---

## PROJECT OVERVIEW

A secure, responsive, production-grade web application for the BCA Department of Sri Balaji Arts & Science College. Manages **only BCA students and BCA faculty**. Implements strict Role-Based Access Control (RBAC), full CRUD where permitted, server-side validation, audit logs, soft deletes, file uploads, and export features.

**Tech Stack:**
- **Frontend:** React + Vite + TailwindCSS (glassmorphism, green/white/black palette)
- **Backend:** Node.js + Express
- **Database:** Supabase (PostgreSQL) — via `@supabase/supabase-js` client + REST API
- **Auth:** Supabase Auth (session-based with custom role claims) + bcrypt for legacy password support
- **Storage:** Supabase Storage (Phase 1) → S3-compatible (Phase 2)
- **Migrations:** Supabase CLI (`supabase/migrations/`) — all schema changes versioned as `.sql` files

---

## LOGIC ERRORS FIXED (7 total)

| # | Original Error | Fix Applied |
|---|----------------|-------------|
| 1 | Admin was listed as "optional" | Admin is **mandatory** — no system can function without a superuser |
| 2 | Staff could view other staff profiles | Staff sees **only their own** faculty profile (private fields) |
| 3 | Staff password reset scope undefined | Staff resets passwords for **own assigned students only** |
| 4 | Soft-delete rules were missing entirely | Full soft-delete spec added with `deleted_at`, `deleted_by`, audit trail |
| 5 | Student password reset path undefined | Student password reset is initiated by **assigned staff or Admin only** |
| 6 | HOD listed as able to export — scope was ambiguous | HOD can export **read-only views only** (cannot export private/sensitive fields) |
| 7 | Optimistic locking mentioned but never scoped | `last_updated_at` lock applies to **student and faculty profile saves only** |

---

## ROLES (4 — ALL MANDATORY)

### 1. Admin (Superuser)
- Full CRUD on students, faculty, and staff accounts
- Add / remove / reassign Staff accounts
- Reassign students between staff members
- Restore soft-deleted students and faculty
- Reset passwords for any user
- View and filter all audit logs
- Manage global settings (college name, academic year, semester config)

### 2. HOD (Head of Department) — Read-Only
- View all BCA student profiles and their logs (no edit, no delete)
- View all BCA faculty profiles including **private** academic details
- View all audit logs (filterable by date, actor, action type)
- Export read-only data to CSV/Excel (excludes Aadhar, bank details)
- **Cannot** add, update, delete, reassign, or reset passwords for any record

### 3. Staff (Faculty Member)
- Add new students — **auto-assigned to self on creation**
- View and update only their own assigned students
- Soft-delete only their assigned students (with confirmation dialog)
- Reset password for **their assigned students only**
- View faculty list dashboard (**public fields only**: name, designation, assigned class/subject)
- **Cannot** view or navigate into any other staff member's full profile
- View and edit **only their own** faculty profile (including photo upload)
- **Cannot** see or modify other staff members' assigned students

### 4. Student — Self-View Only
- View only their own profile, marks, attendance, and uploaded documents
- **Cannot** view, search, or access any other student or staff data
- Password reset is initiated by their **assigned staff member or Admin** (student cannot self-reset without staff initiation)

---

## RBAC PERMISSION MATRIX (All 7 logic errors corrected)

| Action | Admin | HOD | Staff | Student |
|--------|-------|-----|-------|---------|
| View all students | ✅ | ✅ | Own batch only | Self only |
| Add student | ✅ | ❌ | Own batch | ❌ |
| Edit student profile | ✅ | ❌ | Own assigned only | ❌ |
| Soft-delete student | ✅ | ❌ | Own assigned only | ❌ |
| Restore deleted student | ✅ | ❌ | ❌ | ❌ |
| Reassign student to staff | ✅ | ❌ | ❌ | ❌ |
| Reset student password | ✅ | ❌ | Own assigned only | ❌ |
| View faculty list (public fields) | ✅ | ✅ | ✅ | ❌ |
| View faculty profile (private fields) | ✅ | ✅ | Self only | ❌ |
| Edit own faculty profile | ✅ | ❌ | Self only | ❌ |
| Edit other faculty profiles | ✅ | ❌ | ❌ | ❌ |
| Add / remove Staff accounts | ✅ | ❌ | ❌ | ❌ |
| View audit logs | ✅ | ✅ | ❌ | ❌ |
| Export data (CSV/Excel) | ✅ | ✅ (no sensitive fields) | ❌ | ❌ |
| Global settings | ✅ | ❌ | ❌ | ❌ |

---

## SUPABASE DATABASE SCHEMA & MIGRATIONS

All migrations live in `supabase/migrations/` and are run via `supabase db push` or `supabase migration up`.

### Migration File Order

```
supabase/migrations/
  20240001_create_enums.sql
  20240002_create_roles_users.sql
  20240003_create_faculty_profiles.sql
  20240004_create_students.sql
  20240005_create_marks_attendance.sql
  20240006_create_audit_logs.sql
  20240007_create_soft_delete_triggers.sql
  20240008_create_rls_policies.sql
  20240009_seed_admin.sql
```

---

### Migration 1: Enums

```sql
-- 20240001_create_enums.sql
CREATE TYPE user_role AS ENUM ('admin', 'hod', 'staff', 'student');
CREATE TYPE gender_type AS ENUM ('Male', 'Female', 'Other');
CREATE TYPE location_type AS ENUM ('Urban', 'Rural');
CREATE TYPE year_of_study AS ENUM ('1st', '2nd', '3rd');
CREATE TYPE action_type AS ENUM (
  'CREATE', 'UPDATE', 'SOFT_DELETE', 'RESTORE', 'REASSIGN',
  'PASSWORD_RESET', 'LOGIN', 'LOGOUT', 'EXPORT'
);
CREATE TYPE target_type AS ENUM ('student', 'faculty', 'staff', 'settings');
```

---

### Migration 2: Users & Auth

```sql
-- 20240002_create_roles_users.sql

-- Extends Supabase auth.users with role metadata
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL,
  full_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Supabase custom claims hook: set role in JWT
-- Add this in Supabase Dashboard > Auth > Hooks > Custom Access Token
-- Function: set_user_role_claim
CREATE OR REPLACE FUNCTION public.set_user_role_claim(event JSONB)
RETURNS JSONB LANGUAGE plpgsql AS $$
DECLARE
  user_role_val user_role;
BEGIN
  SELECT role INTO user_role_val FROM public.user_profiles WHERE id = (event->>'user_id')::UUID;
  RETURN jsonb_set(event, '{claims,user_role}', to_jsonb(user_role_val::text));
END;
$$;
```

---

### Migration 3: Faculty Profiles

```sql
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
```

---

### Migration 4: Students

```sql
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

-- Supabase Auth account linked to student (for login)
-- student auth user created separately; link via user_profiles.id = students.id (optional)
```

---

### Migration 5: Marks & Attendance

```sql
-- 20240005_create_marks_attendance.sql

CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 6),
  max_marks INTEGER DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.semester_marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id),
  semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 6),
  university_marks NUMERIC CHECK (university_marks >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, subject_id, semester)
);

CREATE TABLE public.iat_marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id),
  test_number INTEGER NOT NULL CHECK (test_number BETWEEN 1 AND 3),
  marks NUMERIC CHECK (marks >= 0),
  max_marks NUMERIC DEFAULT 50,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, subject_id, test_number)
);

CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id),
  semester INTEGER NOT NULL,
  classes_held INTEGER DEFAULT 0,
  classes_attended INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, subject_id, semester)
);
```

---

### Migration 6: Audit Logs

```sql
-- 20240006_create_audit_logs.sql

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id),
  actor_name TEXT NOT NULL,
  actor_role user_role NOT NULL,
  target_id UUID,
  target_type target_type NOT NULL,
  action_type action_type NOT NULL,
  old_values JSONB,          -- snapshot before change
  new_values JSONB,          -- snapshot after change
  ip_address INET,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast filtering
CREATE INDEX idx_audit_logs_actor ON public.audit_logs(actor_id);
CREATE INDEX idx_audit_logs_timestamp ON public.audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_action ON public.audit_logs(action_type);
CREATE INDEX idx_audit_logs_target ON public.audit_logs(target_id);
```

---

### Migration 7: Soft Delete Triggers

```sql
-- 20240007_create_soft_delete_triggers.sql

-- Auto-update last_updated_at on any row change
CREATE OR REPLACE FUNCTION update_last_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.last_updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_students_updated
  BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION update_last_updated_at();

CREATE TRIGGER trg_faculty_updated
  BEFORE UPDATE ON public.faculty_profiles
  FOR EACH ROW EXECUTE FUNCTION update_last_updated_at();

-- Optimistic locking check (raises exception if timestamp mismatch)
CREATE OR REPLACE FUNCTION check_optimistic_lock()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.last_updated_at <> NEW.last_updated_at AND
     NEW.last_updated_at = OLD.last_updated_at THEN
    RAISE EXCEPTION 'Concurrent modification detected. Please reload and try again.'
      USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
```

---

### Migration 8: Row Level Security (RLS) Policies

```sql
-- 20240008_create_rls_policies.sql

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper: get current user's role from JWT claim
CREATE OR REPLACE FUNCTION current_user_role()
RETURNS TEXT LANGUAGE sql STABLE AS $$
  SELECT COALESCE(
    current_setting('request.jwt.claims', true)::jsonb->>'user_role',
    'student'
  );
$$;

CREATE OR REPLACE FUNCTION current_user_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT auth.uid();
$$;

-- STUDENTS table policies
CREATE POLICY "Admin sees all students" ON public.students
  FOR SELECT USING (current_user_role() = 'admin');

CREATE POLICY "HOD sees all students" ON public.students
  FOR SELECT USING (current_user_role() = 'hod');

CREATE POLICY "Staff sees own assigned students" ON public.students
  FOR SELECT USING (
    current_user_role() = 'staff'
    AND assigned_staff_id = current_user_id()
    AND deleted_at IS NULL
  );

CREATE POLICY "Student sees self only" ON public.students
  FOR SELECT USING (
    current_user_role() = 'student'
    AND id = current_user_id()
  );

CREATE POLICY "Admin full write on students" ON public.students
  FOR ALL USING (current_user_role() = 'admin');

CREATE POLICY "Staff insert own students" ON public.students
  FOR INSERT WITH CHECK (
    current_user_role() = 'staff'
    AND assigned_staff_id = current_user_id()
  );

CREATE POLICY "Staff update own assigned students" ON public.students
  FOR UPDATE USING (
    current_user_role() = 'staff'
    AND assigned_staff_id = current_user_id()
    AND deleted_at IS NULL
  );

CREATE POLICY "Staff soft-delete own students" ON public.students
  FOR UPDATE USING (
    current_user_role() = 'staff'
    AND assigned_staff_id = current_user_id()
  );

-- FACULTY PROFILES table policies
CREATE POLICY "Admin sees all faculty" ON public.faculty_profiles
  FOR ALL USING (current_user_role() = 'admin');

CREATE POLICY "HOD sees all faculty" ON public.faculty_profiles
  FOR SELECT USING (current_user_role() = 'hod');

CREATE POLICY "Staff sees public faculty fields" ON public.faculty_profiles
  FOR SELECT USING (current_user_role() = 'staff');
  -- Note: private field filtering done at API layer (SELECT list, not RLS)

CREATE POLICY "Staff edits own faculty profile only" ON public.faculty_profiles
  FOR UPDATE USING (
    current_user_role() = 'staff'
    AND user_id = current_user_id()
  );

-- AUDIT LOGS policies
CREATE POLICY "Admin and HOD see all audit logs" ON public.audit_logs
  FOR SELECT USING (current_user_role() IN ('admin', 'hod'));

CREATE POLICY "System inserts audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (TRUE);   -- inserts done via service role key on backend
```

---

### Migration 9: Seed Admin

```sql
-- 20240009_seed_admin.sql
-- Run after first deploy; replace with real admin email/UUID

INSERT INTO public.user_profiles (id, role, full_name)
VALUES (
  '00000000-0000-0000-0000-000000000001',  -- replace with real Supabase auth UID
  'admin',
  'System Administrator'
);
```

---

## SUPABASE STORAGE BUCKETS

```
student-photos       (public: false)
faculty-photos       (public: true)
student-documents    (public: false)   -- certificates, achievements
```

**Storage RLS:**
- `student-photos`: readable by admin, hod, and the student's assigned staff
- `faculty-photos`: readable by all authenticated users
- `student-documents`: readable by admin, hod, assigned staff, and the student themselves

---

## BACKEND (Express + Supabase Client)

### Folder Structure

```
backend/
  src/
    config/
      supabase.js          -- createClient with service role key
    middleware/
      auth.js              -- validate Supabase JWT, attach role
      rbac.js              -- role-permission guard factory
      auditLogger.js       -- auto-log every mutating request
      optimisticLock.js    -- check last_updated_at before save
    routes/
      auth.routes.js
      students.routes.js
      faculty.routes.js
      audit.routes.js
      export.routes.js
      settings.routes.js
    controllers/
      students.controller.js
      faculty.controller.js
      auth.controller.js
    services/
      students.service.js
      faculty.service.js
      export.service.js
    utils/
      sanitize.js
      validators.js
    app.js
  supabase/
    migrations/            -- all .sql files listed above
    config.toml
```

### Key Middleware Examples

```js
// middleware/rbac.js
const PERMISSIONS = {
  'students:read:all':        ['admin', 'hod'],
  'students:read:own':        ['staff'],
  'students:create':          ['admin', 'staff'],
  'students:update:own':      ['admin', 'staff'],
  'students:delete:own':      ['admin', 'staff'],
  'students:restore':         ['admin'],
  'students:reassign':        ['admin'],
  'students:password_reset':  ['admin', 'staff'],
  'faculty:read:public':      ['admin', 'hod', 'staff'],
  'faculty:read:private':     ['admin', 'hod'],   // self handled in controller
  'faculty:update:own':       ['admin', 'staff'],
  'staff:manage':             ['admin'],
  'audit:read':               ['admin', 'hod'],
  'export:data':              ['admin', 'hod'],
  'settings:manage':          ['admin'],
};

const guard = (permission) => (req, res, next) => {
  const role = req.user.role;
  const allowed = PERMISSIONS[permission] || [];
  if (!allowed.includes(role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};
```

```js
// middleware/auditLogger.js
const logAction = async (supabase, {
  actorId, actorName, actorRole,
  targetId, targetType, actionType,
  oldValues, newValues, ip
}) => {
  await supabase.from('audit_logs').insert({
    actor_id: actorId,
    actor_name: actorName,
    actor_role: actorRole,
    target_id: targetId,
    target_type: targetType,
    action_type: actionType,
    old_values: oldValues ?? null,
    new_values: newValues ?? null,
    ip_address: ip,
  });
};
```

### Student Soft Delete (Service Layer)

```js
// services/students.service.js
async function softDeleteStudent(supabase, studentId, requesterId, requesterRole) {
  // 1. Fetch current state (for audit old_values)
  const { data: before } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .single();

  if (!before) throw new Error('Student not found');

  // 2. RBAC: staff can only delete own assigned students
  if (requesterRole === 'staff' && before.assigned_staff_id !== requesterId) {
    throw new Error('Forbidden');
  }

  // 3. Already deleted?
  if (before.deleted_at) throw new Error('Student already deleted');

  // 4. Apply soft delete
  const { error } = await supabase.from('students').update({
    deleted_at: new Date().toISOString(),
    deleted_by: requesterId,
  }).eq('id', studentId);

  if (error) throw error;

  return before; // return for audit log old_values
}
```

---

## VALIDATION RULES (Server-Side — Source of Truth)

| Field | Rule |
|-------|------|
| Aadhar | Exactly 12 digits, numeric only (`/^\d{12}$/`) |
| Mobile / Phone | Exactly 10 digits, numeric
