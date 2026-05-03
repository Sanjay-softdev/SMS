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
CREATE OR REPLACE FUNCTION public.set_user_role_claim(event JSONB)
RETURNS JSONB LANGUAGE plpgsql AS $$
DECLARE
  user_role_val user_role;
BEGIN
  SELECT role INTO user_role_val FROM public.user_profiles WHERE id = (event->>'user_id')::UUID;
  RETURN jsonb_set(event, '{claims,user_role}', to_jsonb(user_role_val::text));
END;
$$;
