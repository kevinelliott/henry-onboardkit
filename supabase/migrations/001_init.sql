CREATE TABLE onboarding_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  role TEXT NOT NULL,
  employee_email TEXT,
  start_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','draft')),
  portal_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE onboarding_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner plans" ON onboarding_plans USING (auth.uid() = user_id);
CREATE POLICY "portal read plan" ON onboarding_plans FOR SELECT USING (portal_token IS NOT NULL);

CREATE TABLE onboarding_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  plan_id UUID NOT NULL REFERENCES onboarding_plans(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_days INT NOT NULL DEFAULT 7,
  completed BOOLEAN NOT NULL DEFAULT false,
  order_index INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE onboarding_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner tasks" ON onboarding_tasks USING (
  EXISTS (SELECT 1 FROM onboarding_plans p WHERE p.id = plan_id AND p.user_id = auth.uid())
);
CREATE POLICY "portal read tasks" ON onboarding_tasks FOR SELECT USING (
  EXISTS (SELECT 1 FROM onboarding_plans p WHERE p.id = plan_id AND p.portal_token IS NOT NULL)
);
CREATE POLICY "portal update tasks" ON onboarding_tasks FOR UPDATE USING (
  EXISTS (SELECT 1 FROM onboarding_plans p WHERE p.id = plan_id AND p.portal_token IS NOT NULL)
);
