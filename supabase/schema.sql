-- henry-onboardkit database schema

-- Organizations (company accounts)
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  plan text default 'free',
  created_at timestamptz default now()
);

-- Profiles (managers/HR who log in)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  org_id uuid references organizations(id),
  full_name text,
  email text,
  role text default 'manager',
  created_at timestamptz default now()
);

-- Onboarding Plans (templates per role)
create table if not exists onboarding_plans (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  title text not null,
  description text,
  role text,
  is_template boolean default false,
  created_at timestamptz default now()
);

-- Tasks (items in a plan template)
create table if not exists plan_tasks (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid references onboarding_plans(id) on delete cascade,
  title text not null,
  description text,
  task_type text default 'checkbox',
  due_days_offset int default 1,
  position int default 0,
  required boolean default true
);

-- Onboardings (instances sent to a specific new hire)
create table if not exists onboardings (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  plan_id uuid references onboarding_plans(id),
  created_by uuid references profiles(id),
  employee_name text not null,
  employee_email text,
  employee_role text,
  start_date date default current_date,
  token text unique not null default encode(gen_random_bytes(16), 'hex'),
  status text default 'active',
  created_at timestamptz default now()
);

-- Onboarding Tasks (per onboarding instance)
create table if not exists onboarding_tasks (
  id uuid primary key default gen_random_uuid(),
  onboarding_id uuid references onboardings(id) on delete cascade,
  title text not null,
  description text,
  task_type text default 'checkbox',
  due_date date,
  position int default 0,
  required boolean default true,
  completed boolean default false,
  completed_at timestamptz,
  file_url text
);

-- RLS Policies
alter table organizations enable row level security;
alter table profiles enable row level security;
alter table onboarding_plans enable row level security;
alter table plan_tasks enable row level security;
alter table onboardings enable row level security;
alter table onboarding_tasks enable row level security;

-- Profiles: users see their own profile
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- Organizations: members see their org
create policy "Org members can view" on organizations for select using (
  id in (select org_id from profiles where id = auth.uid())
);
create policy "Anyone can insert org" on organizations for insert with check (true);

-- Onboarding plans: org members
create policy "Org members view plans" on onboarding_plans for select using (
  org_id in (select org_id from profiles where id = auth.uid())
);
create policy "Org members insert plans" on onboarding_plans for insert with check (
  org_id in (select org_id from profiles where id = auth.uid())
);
create policy "Org members update plans" on onboarding_plans for update using (
  org_id in (select org_id from profiles where id = auth.uid())
);
create policy "Org members delete plans" on onboarding_plans for delete using (
  org_id in (select org_id from profiles where id = auth.uid())
);

-- Plan tasks
create policy "Org members view plan tasks" on plan_tasks for select using (
  plan_id in (select id from onboarding_plans where org_id in (select org_id from profiles where id = auth.uid()))
);
create policy "Org members manage plan tasks" on plan_tasks for insert with check (true);
create policy "Org members update plan tasks" on plan_tasks for update using (true);
create policy "Org members delete plan tasks" on plan_tasks for delete using (true);

-- Onboardings: org members or by token (handled in API)
create policy "Org members view onboardings" on onboardings for select using (
  org_id in (select org_id from profiles where id = auth.uid())
);
create policy "Org members insert onboardings" on onboardings for insert with check (
  org_id in (select org_id from profiles where id = auth.uid())
);
create policy "Org members update onboardings" on onboardings for update using (
  org_id in (select org_id from profiles where id = auth.uid())
);

-- Onboarding tasks: org members manage, anyone can update completion (via service role in API)
create policy "Org members view onboarding tasks" on onboarding_tasks for select using (
  onboarding_id in (select id from onboardings where org_id in (select org_id from profiles where id = auth.uid()))
);
create policy "Org members manage onboarding tasks" on onboarding_tasks for insert with check (true);
create policy "Org members update onboarding tasks" on onboarding_tasks for update using (true);
