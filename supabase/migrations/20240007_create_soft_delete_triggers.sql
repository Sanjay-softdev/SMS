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
