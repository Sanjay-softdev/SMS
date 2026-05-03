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
