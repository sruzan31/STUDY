-- Incremental Study Life Ecosystem Extensions (additive, preserves 202612090001_initial_platform.sql)

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('founder', 'investor', 'student', 'developer', 'mentor', 'enthusiast'));

create or replace function public.create_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'display_name', ''), 120),
    case when requested_role in ('founder', 'investor', 'student', 'developer', 'mentor', 'enthusiast')
      then requested_role else 'founder' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create table if not exists public.funding_programs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  provider text not null,
  funding_type text not null,
  stage text not null,
  country text not null default 'India',
  eligibility text not null default '',
  official_url text not null,
  availability_status text not null default 'open',
  last_verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.funding_programs enable row level security;
create policy "Funding programs are publicly readable"
  on public.funding_programs for select to anon, authenticated using (true);

create table if not exists public.startup_idea_canvases (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  startup_name text not null,
  problem_statement text not null default '',
  solution_summary text not null default '',
  target_customers text not null default '',
  industry text not null default '',
  country text not null default 'India',
  current_stage text not null default 'idea',
  revenue_status text not null default 'pre-revenue',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.startup_idea_canvases enable row level security;
create policy "Users manage their own idea canvases"
  on public.startup_idea_canvases for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create table if not exists public.product_launches (
  id uuid primary key default gen_random_uuid(),
  submitter_id uuid references public.profiles(id) on delete set null,
  name text not null,
  tagline text not null default '',
  category text not null default 'SaaS',
  website_url text not null,
  verification_status text not null default 'pending_review' check (verification_status in ('pending_review', 'verified', 'archived')),
  upvotes_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.product_launches enable row level security;
create policy "Published product launches are publicly readable"
  on public.product_launches for select to anon, authenticated
  using (verification_status = 'verified' or submitter_id = auth.uid());
create policy "Authenticated users can submit product launches"
  on public.product_launches for insert to authenticated
  with check (submitter_id = auth.uid());

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  topic text not null default 'Founder Discussions',
  title text not null,
  body text not null,
  moderation_status text not null default 'active' check (moderation_status in ('active', 'flagged', 'removed')),
  created_at timestamptz not null default now()
);

alter table public.community_posts enable row level security;
create policy "Active community posts are readable"
  on public.community_posts for select to anon, authenticated
  using (moderation_status = 'active');
create policy "Authenticated users can create community posts"
  on public.community_posts for insert to authenticated
  with check (author_id = auth.uid());
