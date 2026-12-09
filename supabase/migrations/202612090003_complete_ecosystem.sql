-- Study Life Ecosystem Extensions (Additive Migration 0003)
-- Supports 10 user roles, saved items, applications, intro requests, deal pipeline,
-- business planning canvases, enquiries, notifications, and audit logs.

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in (
    'founder', 'investor', 'student', 'developer', 'mentor',
    'recruiter', 'incubator', 'service_provider', 'company_rep', 'admin', 'enthusiast'
  ));

create or replace function public.create_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
begin
  insert into public.profiles (id, display_name, role, organization)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'display_name', ''), 120),
    case when requested_role in (
      'founder', 'investor', 'student', 'developer', 'mentor',
      'recruiter', 'incubator', 'service_provider', 'company_rep', 'enthusiast'
    ) then requested_role else 'founder' end,
    left(coalesce(new.raw_user_meta_data ->> 'organisation', new.raw_user_meta_data ->> 'organization', ''), 180)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Saved items across startups, investors, funding, jobs, resources
create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_type text not null check (item_type in ('startup', 'investor', 'funding', 'opportunity', 'resource', 'founder', 'expert')),
  item_id text not null,
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

alter table public.saved_items enable row level security;
create policy "Users manage their own saved items"
  on public.saved_items for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Applications (funding, jobs, internships, incubators, mentorship, intro requests)
create table if not exists public.ecosystem_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  application_type text not null check (application_type in ('funding', 'job', 'internship', 'incubator', 'intro_request', 'mentorship', 'service_enquiry', 'connection')),
  target_id text not null,
  target_name text not null,
  status text not null default 'submitted' check (status in ('draft', 'submitted', 'in_review', 'accepted', 'declined', 'withdrawn')),
  pitch_note text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.ecosystem_applications enable row level security;
create policy "Users manage their own applications"
  on public.ecosystem_applications for all to authenticated
  using (applicant_id = auth.uid()) with check (applicant_id = auth.uid());

-- Investor Deal Pipeline
create table if not exists public.investor_pipeline (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid not null references public.profiles(id) on delete cascade,
  startup_id text not null,
  startup_name text not null,
  stage text not null default 'scouting' check (stage in ('scouting', 'reviewing', 'intro_requested', 'diligence', 'passed', 'invested')),
  thesis_fit text not null default '',
  private_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (investor_id, startup_id)
);

alter table public.investor_pipeline enable row level security;
create policy "Investors manage their own deal pipeline"
  on public.investor_pipeline for all to authenticated
  using (investor_id = auth.uid()) with check (investor_id = auth.uid());

-- Business Planning & Idea Validation Workspaces
create table if not exists public.business_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  startup_name text not null default '',
  plan_type text not null default 'canvas' check (plan_type in ('wizard', 'canvas', 'swot', 'gtm', 'financial')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, plan_type)
);

alter table public.business_plans enable row level security;
create policy "Owners manage their own business plans"
  on public.business_plans for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- In-app Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  link text not null default '/dashboard',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;
create policy "Users read and update their own notifications"
  on public.notifications for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Audit Logs (append-only for authenticated users' own actions; admins can review)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;
create policy "Users can view their own audit logs or admins view all"
  on public.audit_logs for select to authenticated
  using (
    actor_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
create policy "Authenticated users can append audit logs"
  on public.audit_logs for insert to authenticated
  with check (actor_id = auth.uid());
