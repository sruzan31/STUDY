create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 120),
  role text not null default 'founder' check (role in ('founder', 'investor', 'student', 'developer', 'mentor', 'enthusiast')),
  organization text not null default '' check (char_length(organization) <= 180),
  bio text not null default '' check (char_length(bio) <= 2000),
  website text,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "Profiles are visible to their owner or when published"
  on public.profiles for select to anon, authenticated
  using (id = auth.uid() or visibility = 'public');
create policy "Users create their own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());
create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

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
    left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 120),
    case when requested_role in ('founder', 'investor', 'student', 'developer', 'mentor', 'enthusiast') then requested_role else 'founder' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_profile_for_auth_user();

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 180),
  scope text not null default 'india' check (scope in ('india', 'global')),
  description text not null default '' check (char_length(description) <= 5000),
  website text,
  logo_url text,
  logo_source_url text,
  logo_license text,
  logo_permission text,
  logo_reviewed_at timestamptz,
  products text[] not null default '{}',
  industry text,
  subsector text,
  country text not null default 'India',
  state text,
  city text,
  founded_year integer check (founded_year is null or founded_year between 1600 and extract(year from now())::integer),
  stage text,
  business_model text,
  company_status text not null default 'operating' check (company_status in ('operating', 'acquired', 'closed', 'unknown')),
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (logo_url is null or (logo_source_url is not null and logo_license is not null and logo_permission is not null))
);

create unique index companies_name_casefold_uidx on public.companies (lower(name));
create index companies_public_search_idx on public.companies (scope, visibility, industry, stage, state, city);

create or replace function public.clear_company_logo_review_on_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if row(new.logo_url, new.logo_source_url, new.logo_license, new.logo_permission)
     is distinct from row(old.logo_url, old.logo_source_url, old.logo_license, old.logo_permission) then
    new.logo_reviewed_at := null;
  end if;
  return new;
end;
$$;

create trigger companies_clear_logo_review
  before update on public.companies
  for each row execute function public.clear_company_logo_review_on_change();

create table public.company_members (
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (company_id, user_id)
);

create or replace function public.can_access_company(target_company uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.companies c
    where c.id = target_company
      and (c.created_by = auth.uid() or exists (
        select 1 from public.company_members m
        where m.company_id = c.id and m.user_id = auth.uid()
      ))
  );
$$;

create or replace function public.can_manage_company(target_company uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.companies c
    where c.id = target_company and c.created_by = auth.uid()
  ) or exists (
    select 1 from public.company_members m
    where m.company_id = target_company and m.user_id = auth.uid() and m.member_role = 'admin'
  );
$$;

create or replace function public.is_company_owner(target_company uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.companies c
    where c.id = target_company and c.created_by = auth.uid()
  );
$$;

revoke all on function public.can_access_company(uuid) from public;
revoke all on function public.can_manage_company(uuid) from public;
revoke all on function public.is_company_owner(uuid) from public;
grant execute on function public.can_access_company(uuid) to anon, authenticated;
grant execute on function public.can_manage_company(uuid) to authenticated;
grant execute on function public.is_company_owner(uuid) to authenticated;

alter table public.companies enable row level security;
create policy "Public companies and authorized members can read company records"
  on public.companies for select to anon, authenticated
  using (visibility = 'public' or public.can_access_company(id));
create policy "Authenticated users create their own company records"
  on public.companies for insert to authenticated
  with check (created_by = auth.uid());
create policy "Company owners and admins update company records"
  on public.companies for update to authenticated
  using (public.can_manage_company(id)) with check (public.can_manage_company(id));
create policy "Company owners delete their own company records"
  on public.companies for delete to authenticated
  using (created_by = auth.uid());

revoke all on public.companies from anon, authenticated;
grant select (id, slug, name, scope, description, website, logo_url, logo_source_url, logo_license, logo_permission, logo_reviewed_at, products, industry, subsector, country, state, city, founded_year, stage, business_model, company_status, visibility, created_at, updated_at)
  on public.companies to anon, authenticated;
grant insert (slug, name, scope, description, website, products, industry, subsector, country, state, city, founded_year, stage, business_model, company_status, visibility, created_by)
  on public.companies to authenticated;
grant update (slug, name, scope, description, website, products, industry, subsector, country, state, city, founded_year, stage, business_model, company_status, visibility)
  on public.companies to authenticated;
grant delete on public.companies to authenticated;

create view public.company_directory
with (security_invoker = true)
as
select id, slug, name, scope, description, website, logo_url, logo_source_url, logo_license, logo_permission, logo_reviewed_at, products, industry, subsector,
       country, state, city, founded_year, stage, business_model, company_status, updated_at
from public.companies
where visibility = 'public';
grant select on public.company_directory to anon, authenticated;

create or replace function public.my_company_profiles()
returns setof public.companies
language sql
stable
security definer
set search_path = public
as $$
  select c.* from public.companies c
  where c.created_by = auth.uid()
  order by c.updated_at desc;
$$;
revoke all on function public.my_company_profiles() from public;
grant execute on function public.my_company_profiles() to authenticated;

create table public.company_financial_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  metric_type text not null check (metric_type in ('market-capitalization', 'private-reported-valuation', 'funding-round', 'revenue', 'enterprise-value')),
  amount numeric check (amount is null or amount >= 0),
  currency text,
  reported_at date,
  reporting_period text,
  source_name text not null,
  source_url text not null,
  verification_status text not null check (verification_status in ('officially-verified', 'document-reviewed', 'externally-sourced', 'founder-reported', 'investor-reported', 'estimated', 'unverified')),
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);
alter table public.company_financial_events enable row level security;
create policy "Public verified financial observations and company owners can read"
  on public.company_financial_events for select to anon, authenticated
  using (
    (visibility = 'public' and verification_status in ('officially-verified', 'document-reviewed', 'externally-sourced')
      and exists (select 1 from public.companies c where c.id = company_id and c.visibility = 'public'))
    or public.can_access_company(company_id)
  );
create policy "Company owners and admins create financial observations"
  on public.company_financial_events for insert to authenticated
  with check (
    created_by = auth.uid()
    and verification_status in ('founder-reported', 'estimated', 'unverified')
    and public.can_manage_company(company_id)
  );

create table public.company_milestones (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  notes text not null default '' check (char_length(notes) <= 2000),
  status text not null default 'planned' check (status in ('planned', 'in-progress', 'complete', 'blocked')),
  due_date date,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.company_milestones enable row level security;
create policy "Milestones are private unless published by a public company"
  on public.company_milestones for select to anon, authenticated
  using (
    (visibility = 'public' and exists (select 1 from public.companies c where c.id = company_id and c.visibility = 'public'))
    or public.can_access_company(company_id)
  );
create policy "Company owners and admins manage milestones"
  on public.company_milestones for all to authenticated
  using (public.can_manage_company(company_id))
  with check (created_by = auth.uid() and public.can_manage_company(company_id));

alter table public.company_members enable row level security;
create policy "Members and company managers can view membership"
  on public.company_members for select to authenticated
  using (user_id = auth.uid() or public.can_manage_company(company_id));
create policy "Company managers add members"
  on public.company_members for insert to authenticated
  with check (public.can_manage_company(company_id));
create policy "Company managers or members remove membership"
  on public.company_members for delete to authenticated
  using (user_id = auth.uid() or public.can_manage_company(company_id));

create table public.people (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 180),
  biography text not null default '' check (char_length(biography) <= 3000),
  portrait_url text,
  portrait_source_url text,
  portrait_credit text,
  portrait_license text,
  portrait_permission text,
  portrait_reviewed_at timestamptz,
  professional_url text,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (portrait_url is null or (portrait_source_url is not null and portrait_credit is not null and portrait_license is not null and portrait_permission is not null))
);

create table public.company_people (
  company_id uuid not null references public.companies(id) on delete cascade,
  person_id uuid not null references public.people(id) on delete cascade,
  relationship_role text not null check (relationship_role in ('founder', 'co-founder', 'ceo', 'executive', 'investor', 'board-member', 'mentor', 'other')),
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (company_id, person_id, relationship_role)
);

create table public.investor_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 180),
  website text,
  logo_url text,
  logo_source_url text,
  logo_license text,
  logo_permission text,
  logo_reviewed_at timestamptz,
  headquarters text,
  organization_type text not null default 'venture-capital' check (organization_type in ('angel-network', 'venture-capital', 'family-office', 'corporate', 'institutional', 'other')),
  sectors text[] not null default '{}',
  stages text[] not null default '{}',
  geographies text[] not null default '{}',
  instruments text[] not null default '{}',
  cheque_min numeric check (cheque_min is null or cheque_min >= 0),
  cheque_max numeric check (cheque_max is null or cheque_max >= 0),
  cheque_currency text,
  investment_thesis_url text,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (cheque_min is null or cheque_max is null or cheque_min <= cheque_max),
  check (logo_url is null or (logo_source_url is not null and logo_license is not null and logo_permission is not null))
);

create or replace function public.clear_investor_logo_review_on_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if row(new.logo_url, new.logo_source_url, new.logo_license, new.logo_permission)
     is distinct from row(old.logo_url, old.logo_source_url, old.logo_license, old.logo_permission) then
    new.logo_reviewed_at := null;
  end if;
  return new;
end;
$$;

create trigger investor_organizations_clear_logo_review
  before update on public.investor_organizations
  for each row execute function public.clear_investor_logo_review_on_change();

create table public.investor_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  investor_type text not null check (investor_type in ('individual-angel', 'venture-capital', 'family-office', 'corporate', 'other')),
  organization text not null default '' check (char_length(organization) <= 180),
  website text,
  sectors text[] not null default '{}',
  stages text[] not null default '{}',
  geographies text[] not null default '{}',
  instruments text[] not null default '{}',
  cheque_min numeric check (cheque_min is null or cheque_min >= 0),
  cheque_max numeric check (cheque_max is null or cheque_max >= 0),
  cheque_currency text,
  follow_on_preference text not null default 'not-specified' check (follow_on_preference in ('yes', 'no', 'not-specified')),
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (cheque_min is null or cheque_max is null or cheque_min <= cheque_max)
);

create table public.company_evidence (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  field_name text not null check (char_length(field_name) between 1 and 120),
  source_name text not null check (char_length(source_name) between 1 and 180),
  source_url text not null,
  published_on date,
  checked_at date,
  submitted_at timestamptz not null default now(),
  verification_status text not null check (verification_status in ('officially-verified', 'document-reviewed', 'externally-sourced', 'founder-reported', 'investor-reported', 'estimated', 'unverified')),
  verification_method text not null default '',
  note text not null default '' check (char_length(note) <= 1200),
  is_public boolean not null default false,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.investment_relationships (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  investor_organization_id uuid not null references public.investor_organizations(id) on delete cascade,
  relationship_type text not null check (relationship_type in ('reported-investment', 'institutional-holder', 'strategic-investor', 'accelerator', 'other')),
  reported_on date,
  amount numeric check (amount is null or amount >= 0),
  currency text,
  source_url text not null,
  verification_status text not null check (verification_status in ('officially-verified', 'document-reviewed', 'externally-sourced', 'unverified')),
  created_at timestamptz not null default now()
);

alter table public.people enable row level security;
create policy "Published people and their owners can read profiles"
  on public.people for select to anon, authenticated
  using (visibility = 'public' or created_by = auth.uid());
create policy "Users create their own people profiles"
  on public.people for insert to authenticated
  with check (created_by = auth.uid());
create policy "Users update their own people profiles"
  on public.people for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());

revoke all on public.people from anon, authenticated;
grant select (id, full_name, biography, portrait_url, portrait_source_url, portrait_credit, portrait_license, portrait_permission, portrait_reviewed_at, professional_url, visibility, created_by, created_at, updated_at)
  on public.people to anon, authenticated;
grant insert (full_name, biography, portrait_url, portrait_source_url, portrait_credit, portrait_license, portrait_permission, professional_url, visibility, created_by)
  on public.people to authenticated;
grant update (full_name, biography, portrait_url, portrait_source_url, portrait_credit, portrait_license, portrait_permission, professional_url, visibility)
  on public.people to authenticated;

create or replace function public.clear_person_portrait_review_on_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if row(new.portrait_url, new.portrait_source_url, new.portrait_credit, new.portrait_license, new.portrait_permission)
     is distinct from row(old.portrait_url, old.portrait_source_url, old.portrait_credit, old.portrait_license, old.portrait_permission) then
    new.portrait_reviewed_at := null;
  end if;
  return new;
end;
$$;

create trigger people_clear_portrait_review
  before update on public.people
  for each row execute function public.clear_person_portrait_review_on_change();

alter table public.company_people enable row level security;
create policy "Company people links follow company visibility"
  on public.company_people for select to anon, authenticated
  using (exists (
    select 1 from public.companies c
    where c.id = company_id and (c.visibility = 'public' or public.can_access_company(c.id))
  ));
create policy "Company owners and admins manage company people links"
  on public.company_people for all to authenticated
  using (public.can_manage_company(company_id))
  with check (public.can_manage_company(company_id));

alter table public.investor_organizations enable row level security;
create policy "Published investor organizations are public"
  on public.investor_organizations for select to anon, authenticated
  using (visibility = 'public' or created_by = auth.uid());
create policy "Investor organization owners create their records"
  on public.investor_organizations for insert to authenticated
  with check (created_by = auth.uid());
create policy "Investor organization owners update their records"
  on public.investor_organizations for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());

revoke all on public.investor_organizations from anon, authenticated;
grant select (id, name, website, logo_url, logo_source_url, logo_license, logo_permission, logo_reviewed_at, headquarters, organization_type, sectors, stages, geographies, instruments, cheque_min, cheque_max, cheque_currency, investment_thesis_url, visibility, created_by, created_at, updated_at)
  on public.investor_organizations to anon, authenticated;
grant insert (name, website, headquarters, organization_type, sectors, stages, geographies, instruments, cheque_min, cheque_max, cheque_currency, investment_thesis_url, visibility, created_by)
  on public.investor_organizations to authenticated;
grant update (name, website, headquarters, organization_type, sectors, stages, geographies, instruments, cheque_min, cheque_max, cheque_currency, investment_thesis_url, visibility)
  on public.investor_organizations to authenticated;

alter table public.investor_profiles enable row level security;
create policy "Public investor profiles and owners are visible"
  on public.investor_profiles for select to anon, authenticated
  using (visibility = 'public' or user_id = auth.uid());
create policy "Investors create their own profile"
  on public.investor_profiles for insert to authenticated
  with check (user_id = auth.uid());
create policy "Investors update their own profile"
  on public.investor_profiles for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.company_evidence enable row level security;
create policy "Public evidence is visible with its public company"
  on public.company_evidence for select to anon, authenticated
  using (
    (is_public and exists (select 1 from public.companies c where c.id = company_id and c.visibility = 'public'))
    or public.can_access_company(company_id)
  );
create policy "Company owners and admins add evidence"
  on public.company_evidence for insert to authenticated
  with check (
    created_by = auth.uid()
    and verification_status in ('founder-reported', 'estimated', 'unverified')
    and public.can_manage_company(company_id)
  );
create policy "Company owners and admins update evidence"
  on public.company_evidence for update to authenticated
  using (public.can_manage_company(company_id))
  with check (
    created_by = auth.uid()
    and verification_status in ('founder-reported', 'estimated', 'unverified')
    and public.can_manage_company(company_id)
  );

alter table public.investment_relationships enable row level security;
create policy "Verified public company relationships are visible"
  on public.investment_relationships for select to anon, authenticated
  using (
    verification_status in ('officially-verified', 'document-reviewed', 'externally-sourced')
    and exists (select 1 from public.companies c where c.id = company_id and c.visibility = 'public')
    and exists (select 1 from public.investor_organizations i where i.id = investor_organization_id and i.visibility = 'public')
  );

create table public.investor_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  sectors text[] not null default '{}',
  stages text[] not null default '{}',
  geographies text[] not null default '{}',
  instruments text[] not null default '{}',
  cheque_min numeric check (cheque_min is null or cheque_min >= 0),
  cheque_max numeric check (cheque_max is null or cheque_max >= 0),
  cheque_currency text,
  updated_at timestamptz not null default now(),
  check (cheque_min is null or cheque_max is null or cheque_min <= cheque_max)
);
alter table public.investor_preferences enable row level security;
create policy "Investor preferences are private to their owner"
  on public.investor_preferences for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.saved_companies (
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, company_id)
);
alter table public.saved_companies enable row level security;
create policy "Users manage their own saved companies"
  on public.saved_companies for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.deal_pipeline (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  status text not null default 'new-discovery' check (status in ('new-discovery', 'saved', 'introduction-requested', 'founder-responded', 'initial-review', 'due-diligence', 'decision-pending', 'passed', 'invested')),
  private_notes text not null default '' check (char_length(private_notes) <= 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, company_id)
);
alter table public.deal_pipeline enable row level security;
create policy "Deal pipeline and private notes belong to their investor"
  on public.deal_pipeline for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.introduction_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  investor_user_id uuid not null references auth.users(id) on delete cascade,
  founder_user_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 2000),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.introduction_requests enable row level security;
create policy "Introduction participants can view requests"
  on public.introduction_requests for select to authenticated
  using (investor_user_id = auth.uid() or founder_user_id = auth.uid());
create policy "Investors request introductions to public companies"
  on public.introduction_requests for insert to authenticated
  with check (
    investor_user_id = auth.uid()
    and founder_user_id <> auth.uid()
    and exists (select 1 from public.investor_profiles i where i.user_id = auth.uid())
    and exists (
      select 1 from public.companies c
      where c.id = company_id and c.visibility = 'public' and c.created_by = founder_user_id
    )
  );
create policy "Investors withdraw their own requests"
  on public.introduction_requests for delete to authenticated
  using (investor_user_id = auth.uid());

create or replace function public.respond_to_company_introduction(target_request uuid, response_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if response_status not in ('accepted', 'declined') then
    raise exception 'Choose an allowed introduction response.';
  end if;
  update public.introduction_requests
  set status = response_status
  where id = target_request and founder_user_id = auth.uid() and status = 'pending';
  if not found then
    raise exception 'This request is unavailable or has already been answered.';
  end if;
end;
$$;
revoke all on function public.respond_to_company_introduction(uuid, text) from public;
grant execute on function public.respond_to_company_introduction(uuid, text) to authenticated;

create or replace function public.request_company_introduction(target_company uuid, request_message text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  founder_id uuid;
  request_id uuid;
begin
  if auth.uid() is null or char_length(trim(request_message)) not between 1 and 2000 then
    raise exception 'Sign in and provide a message of 1–2000 characters.';
  end if;
  if not exists (select 1 from public.investor_profiles i where i.user_id = auth.uid()) then
    raise exception 'Create an investor profile before requesting an introduction.';
  end if;
  select created_by into founder_id
  from public.companies
  where id = target_company and visibility = 'public';
  if founder_id is null or founder_id = auth.uid() then
    raise exception 'This company is not accepting an introduction request.';
  end if;
  insert into public.introduction_requests (company_id, investor_user_id, founder_user_id, message)
  values (target_company, auth.uid(), founder_id, trim(request_message))
  returning id into request_id;
  return request_id;
end;
$$;
revoke all on function public.request_company_introduction(uuid, text) from public;
grant execute on function public.request_company_introduction(uuid, text) to authenticated;

create table public.record_corrections (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  submitted_by uuid not null references auth.users(id) on delete cascade,
  field_name text not null check (char_length(field_name) between 1 and 120),
  correction text not null check (char_length(correction) between 1 and 2000),
  source_url text,
  status text not null default 'pending' check (status in ('pending', 'reviewing', 'resolved', 'declined')),
  created_at timestamptz not null default now()
);
alter table public.record_corrections enable row level security;
create policy "Users submit corrections for public companies"
  on public.record_corrections for insert to authenticated
  with check (
    submitted_by = auth.uid()
    and exists (select 1 from public.companies c where c.id = company_id and c.visibility = 'public')
  );
create policy "Submitters and company owners view correction status"
  on public.record_corrections for select to authenticated
  using (submitted_by = auth.uid() or public.can_manage_company(company_id));

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organizer text not null,
  category text not null,
  benefit text,
  eligibility text not null,
  stages text[] not null default '{}',
  sectors text[] not null default '{}',
  geographies text[] not null default '{}',
  application_url text not null,
  source_url text not null,
  opened_at date,
  closes_at date,
  status text not null check (status in ('open', 'opening-soon', 'closed', 'ongoing', 'unknown')),
  last_verified_at date not null,
  verification_status text not null check (verification_status in ('officially-verified', 'externally-sourced', 'unverified')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.opportunities enable row level security;
create policy "Opportunity records are readable when sourced"
  on public.opportunities for select to anon, authenticated using (true);

create table public.expert_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  expertise text[] not null default '{}',
  sectors text[] not null default '{}',
  geography text[] not null default '{}',
  availability text not null default 'not-confirmed' check (availability in ('available', 'unavailable', 'not-confirmed')),
  professional_source_url text,
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  updated_at timestamptz not null default now()
);
alter table public.expert_profiles enable row level security;
create policy "Published experts and profile owners can read"
  on public.expert_profiles for select to anon, authenticated
  using (visibility = 'public' or user_id = auth.uid());
create policy "Experts manage their own profile"
  on public.expert_profiles for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.insights (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  publication text not null,
  author text,
  published_at date not null,
  category text not null,
  summary text not null,
  article_url text not null,
  image_url text,
  image_source_url text,
  image_credit text,
  image_license text,
  image_permission text,
  image_reviewed_at timestamptz,
  content_type text not null check (content_type in ('original-reporting', 'commentary', 'platform-analysis')),
  last_verified_at date not null,
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (image_url is null or (image_source_url is not null and image_credit is not null and image_license is not null and image_permission is not null))
);

create or replace function public.clear_insight_image_review_on_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if row(new.image_url, new.image_source_url, new.image_credit, new.image_license, new.image_permission)
     is distinct from row(old.image_url, old.image_source_url, old.image_credit, old.image_license, old.image_permission) then
    new.image_reviewed_at := null;
  end if;
  return new;
end;
$$;

create trigger insights_clear_image_review
  before update on public.insights
  for each row execute function public.clear_insight_image_review_on_change();

alter table public.insights enable row level security;
create policy "Published insights are public"
  on public.insights for select to anon, authenticated
  using (visibility = 'public');

create table public.data_room_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  owner_user_id uuid not null references auth.users(id) on delete restrict,
  object_path text not null unique,
  file_name text not null,
  content_type text not null,
  file_size bigint not null check (file_size between 1 and 52428800),
  created_at timestamptz not null default now(),
  check (content_type in ('application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'))
);

create table public.document_permissions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.data_room_documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  granted_by uuid not null references auth.users(id) on delete restrict,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (document_id, user_id)
);

create table public.document_access_logs (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.data_room_documents(id) on delete cascade,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (action in ('viewed', 'downloaded')),
  created_at timestamptz not null default now()
);

create or replace function public.can_access_private_document(target_document uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.data_room_documents d
    where d.id = target_document
      and (
        d.owner_user_id = auth.uid()
        or exists (
          select 1 from public.document_permissions p
          where p.document_id = d.id and p.user_id = auth.uid()
            and p.revoked_at is null and (p.expires_at is null or p.expires_at > now())
        )
      )
  );
$$;

create or replace function public.can_access_private_object(target_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.data_room_documents d
    where d.object_path = target_path and public.can_access_private_document(d.id)
  );
$$;

revoke all on function public.can_access_private_document(uuid) from public;
revoke all on function public.can_access_private_object(text) from public;
grant execute on function public.can_access_private_document(uuid) to authenticated;
grant execute on function public.can_access_private_object(text) to authenticated;

create or replace function public.grant_document_access(target_document uuid, recipient_email text)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not exists (
    select 1 from public.data_room_documents d
    where d.id = target_document and d.owner_user_id = auth.uid()
  ) then
    raise exception 'You are not allowed to share this document.';
  end if;

  insert into public.document_permissions (document_id, user_id, granted_by)
  select target_document, u.id, auth.uid()
  from auth.users u
  where lower(u.email) = lower(trim(recipient_email))
    and u.id <> auth.uid()
  on conflict (document_id, user_id) do update
    set granted_by = excluded.granted_by, revoked_at = null, expires_at = null;
end;
$$;

create or replace function public.revoke_document_access(target_document uuid, recipient_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.document_permissions p
  set revoked_at = now()
  from public.data_room_documents d
  where p.document_id = target_document and p.user_id = recipient_user
    and d.id = p.document_id and d.owner_user_id = auth.uid();
end;
$$;

create or replace function public.log_document_access(target_document uuid, access_action text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if access_action not in ('viewed', 'downloaded') then
    raise exception 'Unsupported document access action.';
  end if;
  if not public.can_access_private_document(target_document) then
    raise exception 'You are not allowed to access this document.';
  end if;
  insert into public.document_access_logs (document_id, actor_user_id, action)
  values (target_document, auth.uid(), access_action);
end;
$$;

alter table public.data_room_documents enable row level security;
create policy "Document owners and authorized recipients can view metadata"
  on public.data_room_documents for select to authenticated
  using (public.can_access_private_document(id));
create policy "Company owners create data room document metadata"
  on public.data_room_documents for insert to authenticated
  with check (owner_user_id = auth.uid() and public.can_manage_company(company_id));
create policy "Document owners delete metadata"
  on public.data_room_documents for delete to authenticated
  using (owner_user_id = auth.uid());

alter table public.document_permissions enable row level security;
create policy "Document owners and recipients view their permissions"
  on public.document_permissions for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.data_room_documents d
      where d.id = document_id and d.owner_user_id = auth.uid()
    )
  );

alter table public.document_access_logs enable row level security;
create policy "Document owners review access logs"
  on public.document_access_logs for select to authenticated
  using (exists (
    select 1 from public.data_room_documents d
    where d.id = document_id and d.owner_user_id = auth.uid()
  ));

revoke all on function public.grant_document_access(uuid, text) from public;
revoke all on function public.revoke_document_access(uuid, uuid) from public;
revoke all on function public.log_document_access(uuid, text) from public;
grant execute on function public.grant_document_access(uuid, text) to authenticated;
grant execute on function public.revoke_document_access(uuid, uuid) to authenticated;
grant execute on function public.log_document_access(uuid, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'studlyf-private',
  'studlyf-private',
  false,
  52428800,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
on conflict (id) do update
set public = false, file_size_limit = 52428800;

create policy "Company owners upload private data room files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'studlyf-private'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.can_manage_company(((storage.foldername(name))[2])::uuid)
  );
create policy "Document owners and authorized recipients read private files"
  on storage.objects for select to authenticated
  using (bucket_id = 'studlyf-private' and public.can_access_private_object(name));
create policy "Document owners delete private files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'studlyf-private'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();
create trigger companies_set_updated_at before update on public.companies
  for each row execute procedure public.set_updated_at();
create trigger people_set_updated_at before update on public.people
  for each row execute procedure public.set_updated_at();
create trigger investor_organizations_set_updated_at before update on public.investor_organizations
  for each row execute procedure public.set_updated_at();
create trigger investor_profiles_set_updated_at before update on public.investor_profiles
  for each row execute procedure public.set_updated_at();
create trigger deal_pipeline_set_updated_at before update on public.deal_pipeline
  for each row execute procedure public.set_updated_at();
create trigger introduction_requests_set_updated_at before update on public.introduction_requests
  for each row execute procedure public.set_updated_at();
create trigger opportunities_set_updated_at before update on public.opportunities
  for each row execute procedure public.set_updated_at();
create trigger insights_set_updated_at before update on public.insights
  for each row execute procedure public.set_updated_at();
