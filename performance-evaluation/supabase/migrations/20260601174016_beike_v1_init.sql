-- 北科大 V1 初始化（Supabase / PostgreSQL）
-- 执行位置：Supabase -> SQL Editor

create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type app_role as enum ('teacher', 'center_reviewer', 'office_reviewer', 'leader', 'admin');
  end if;

  if not exists (select 1 from pg_type where typname = 'application_status') then
    create type application_status as enum ('draft', 'submitted', 'center_review', 'office_review', 'leader_review', 'archived', 'rejected');
  end if;

  if not exists (select 1 from pg_type where typname = 'review_action') then
    create type review_action as enum ('submit', 'approve', 'reject', 'return', 'withdraw', 'archive', 'recalculate');
  end if;
end $$;

create table if not exists school_profiles (
  id uuid primary key default gen_random_uuid(),
  school_key text unique not null,
  school_name text not null,
  college_name text not null,
  system_name text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists app_users (
  id uuid primary key references auth.users(id) on delete cascade,
  school_key text not null,
  full_name text not null,
  employee_no text,
  role app_role not null default 'teacher',
  org_name text,
  office_name text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists indicator_catalog (
  id uuid primary key default gen_random_uuid(),
  school_key text not null,
  year int not null,
  module_key text not null,
  indicator_code text not null,
  indicator_name text not null,
  unit text not null,
  calc_mode text not null default 'quantity_x_unit',
  score_per_unit numeric(14,4),
  allow_manual boolean not null default true,
  requires_evidence boolean not null default true,
  one_time_reward boolean not null default false,
  team_project boolean not null default false,
  enabled boolean not null default true,
  rule_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_key, year, indicator_code)
);

create table if not exists workload_applications (
  id uuid primary key default gen_random_uuid(),
  school_key text not null,
  year int not null,
  teacher_id uuid not null references app_users(id),
  status application_status not null default 'draft',
  current_step int not null default 0,
  raw_payload jsonb not null default '{}'::jsonb,
  total_score numeric(14,4) not null default 0,
  submitted_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_key, year, teacher_id)
);

create table if not exists workload_items (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references workload_applications(id) on delete cascade,
  indicator_id uuid not null references indicator_catalog(id),
  project_key text,
  title text not null,
  event_date date,
  recorded_at timestamptz not null default now(),
  quantity numeric(14,4) not null default 0,
  amount numeric(14,4),
  selected_mode text,
  is_team_project boolean not null default false,
  leader_user_id uuid references app_users(id),
  team_split_json jsonb not null default '[]'::jsonb,
  source_type text not null default 'manual',
  source_record_id text,
  detail_json jsonb not null default '{}'::jsonb,
  calc_factor numeric(6,4) not null default 1,
  calc_score numeric(14,4) not null default 0,
  final_score numeric(14,4) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists workload_item_evidences (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references workload_items(id) on delete cascade,
  file_path text not null,
  file_name text not null,
  file_size bigint,
  mime_type text,
  uploaded_by uuid references app_users(id),
  created_at timestamptz not null default now()
);

create table if not exists workload_review_logs (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references workload_applications(id) on delete cascade,
  item_id uuid references workload_items(id) on delete set null,
  action review_action not null,
  from_status application_status,
  to_status application_status,
  reviewer_id uuid references app_users(id),
  reviewer_role app_role,
  comment text,
  change_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists workload_dedupe_locks (
  id uuid primary key default gen_random_uuid(),
  school_key text not null,
  year int not null,
  dedupe_key text not null,
  item_id uuid references workload_items(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (school_key, year, dedupe_key)
);

create index if not exists idx_applications_teacher_year on workload_applications(teacher_id, year);
create index if not exists idx_items_application_id on workload_items(application_id);
create index if not exists idx_review_logs_application_id on workload_review_logs(application_id);
create index if not exists idx_indicator_school_year on indicator_catalog(school_key, year);

alter table app_users enable row level security;
alter table workload_applications enable row level security;
alter table workload_items enable row level security;
alter table workload_item_evidences enable row level security;
alter table workload_review_logs enable row level security;

-- 简化版 RLS（V1）：用户只能看本校；教师仅看自己的申请与条目
drop policy if exists app_users_select on app_users;
create policy app_users_select on app_users
for select using (
  school_key in (
    select school_key from app_users u where u.id = auth.uid()
  )
);

drop policy if exists app_users_update_self on app_users;
create policy app_users_update_self on app_users
for update using (id = auth.uid());

drop policy if exists applications_select on workload_applications;
create policy applications_select on workload_applications
for select using (
  school_key in (select school_key from app_users u where u.id = auth.uid())
  and (
    teacher_id = auth.uid()
    or exists (
      select 1 from app_users u
      where u.id = auth.uid()
      and u.role in ('center_reviewer', 'office_reviewer', 'leader', 'admin')
      and u.school_key = workload_applications.school_key
    )
  )
);

drop policy if exists applications_insert_teacher on workload_applications;
create policy applications_insert_teacher on workload_applications
for insert with check (teacher_id = auth.uid());

drop policy if exists applications_update_owner_or_admin on workload_applications;
create policy applications_update_owner_or_admin on workload_applications
for update using (
  teacher_id = auth.uid()
  or exists (select 1 from app_users u where u.id = auth.uid() and u.role = 'admin')
);

drop policy if exists items_select on workload_items;
create policy items_select on workload_items
for select using (
  exists (
    select 1
    from workload_applications a
    where a.id = workload_items.application_id
      and (
        a.teacher_id = auth.uid()
        or exists (
          select 1 from app_users u
          where u.id = auth.uid()
          and u.role in ('center_reviewer', 'office_reviewer', 'leader', 'admin')
          and u.school_key = a.school_key
        )
      )
  )
);

drop policy if exists items_insert_owner on workload_items;
create policy items_insert_owner on workload_items
for insert with check (
  exists (
    select 1 from workload_applications a
    where a.id = workload_items.application_id and a.teacher_id = auth.uid()
  )
);

drop policy if exists items_update_owner_or_admin on workload_items;
create policy items_update_owner_or_admin on workload_items
for update using (
  exists (
    select 1 from workload_applications a
    where a.id = workload_items.application_id
    and (
      a.teacher_id = auth.uid()
      or exists (select 1 from app_users u where u.id = auth.uid() and u.role = 'admin')
    )
  )
);

-- 北科大 profile 初始化
insert into school_profiles (school_key, school_name, college_name, system_name, is_active)
values ('beike', '北京科技大学', '高精尖学院', '教师岗位业绩考核系统', true)
on conflict (school_key) do update
set school_name = excluded.school_name,
    college_name = excluded.college_name,
    system_name = excluded.system_name,
    is_active = excluded.is_active,
    updated_at = now();
