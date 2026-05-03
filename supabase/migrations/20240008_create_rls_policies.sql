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
