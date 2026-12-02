-- TALQERIN LAB: user-owned project workspaces, immutable snapshots and server-only AI quota.
-- Additive migration. Existing tables, auth providers, storage buckets and RLS policies are untouched.

create table if not exists public.talqerin_lab_workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id text not null check (project_id ~ '^(00[1-9]|0[1-4][0-9]|050)$'),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  files jsonb not null default '{}'::jsonb,
  revision integer not null default 1 check (revision >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint talqerin_lab_workspaces_files_object check (jsonb_typeof(files) = 'object'),
  constraint talqerin_lab_workspaces_files_size check (octet_length(files::text) <= 350000),
  constraint talqerin_lab_workspaces_owner_project_unique unique (owner_id, project_id)
);

create index if not exists talqerin_lab_workspaces_owner_updated_idx
  on public.talqerin_lab_workspaces (owner_id, updated_at desc);

alter table public.talqerin_lab_workspaces enable row level security;
revoke all on table public.talqerin_lab_workspaces from public, anon;
grant select, insert, update, delete on table public.talqerin_lab_workspaces to authenticated;

drop policy if exists "TALQERIN users read own workspaces" on public.talqerin_lab_workspaces;
create policy "TALQERIN users read own workspaces"
  on public.talqerin_lab_workspaces for select to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "TALQERIN users create own workspaces" on public.talqerin_lab_workspaces;
create policy "TALQERIN users create own workspaces"
  on public.talqerin_lab_workspaces for insert to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "TALQERIN users update own workspaces" on public.talqerin_lab_workspaces;
create policy "TALQERIN users update own workspaces"
  on public.talqerin_lab_workspaces for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "TALQERIN users delete own workspaces" on public.talqerin_lab_workspaces;
create policy "TALQERIN users delete own workspaces"
  on public.talqerin_lab_workspaces for delete to authenticated
  using ((select auth.uid()) = owner_id);


create table if not exists public.talqerin_lab_workspace_versions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.talqerin_lab_workspaces(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  revision integer not null check (revision >= 1),
  files jsonb not null,
  note text not null default 'Manual save' check (char_length(note) <= 240),
  created_at timestamptz not null default now(),
  constraint talqerin_lab_versions_files_object check (jsonb_typeof(files) = 'object'),
  constraint talqerin_lab_versions_files_size check (octet_length(files::text) <= 350000),
  constraint talqerin_lab_versions_workspace_revision_unique unique (workspace_id, revision)
);

create index if not exists talqerin_lab_versions_owner_created_idx
  on public.talqerin_lab_workspace_versions (owner_id, created_at desc);

alter table public.talqerin_lab_workspace_versions enable row level security;
revoke all on table public.talqerin_lab_workspace_versions from public, anon;
grant select, insert, delete on table public.talqerin_lab_workspace_versions to authenticated;

drop policy if exists "TALQERIN users read own versions" on public.talqerin_lab_workspace_versions;
create policy "TALQERIN users read own versions"
  on public.talqerin_lab_workspace_versions for select to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "TALQERIN users create own versions" on public.talqerin_lab_workspace_versions;
create policy "TALQERIN users create own versions"
  on public.talqerin_lab_workspace_versions for insert to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.talqerin_lab_workspaces w
      where w.id = workspace_id and w.owner_id = (select auth.uid())
    )
  );

drop policy if exists "TALQERIN users delete own versions" on public.talqerin_lab_workspace_versions;
create policy "TALQERIN users delete own versions"
  on public.talqerin_lab_workspace_versions for delete to authenticated
  using ((select auth.uid()) = owner_id);


-- Service-only rate accounting. No browser role can read or modify these counters.
create table if not exists public.talqerin_lab_ai_usage (
  owner_id uuid not null references auth.users(id) on delete cascade,
  minute_bucket timestamptz not null,
  request_count smallint not null default 1 check (request_count between 1 and 2),
  primary key (owner_id, minute_bucket)
);

alter table public.talqerin_lab_ai_usage enable row level security;
revoke all on table public.talqerin_lab_ai_usage from public, anon, authenticated;
grant select, insert, update on table public.talqerin_lab_ai_usage to service_role;

create or replace function public.consume_talqerin_lab_ai_quota(
  p_owner_id uuid,
  p_minute_bucket timestamptz
) returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_count smallint;
begin
  insert into public.talqerin_lab_ai_usage(owner_id, minute_bucket, request_count)
  values (p_owner_id, p_minute_bucket, 1)
  on conflict (owner_id, minute_bucket)
  do update set request_count = public.talqerin_lab_ai_usage.request_count + 1
    where public.talqerin_lab_ai_usage.request_count < 2
  returning request_count into v_count;
  return v_count is not null;
end;
$$;

revoke all on function public.consume_talqerin_lab_ai_quota(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.consume_talqerin_lab_ai_quota(uuid, timestamptz) to service_role;


-- Authenticated server-only quota for read-only inspections of the 50 curated references.
create table if not exists public.talqerin_lab_inspect_usage (
  owner_id uuid not null references auth.users(id) on delete cascade,
  minute_bucket timestamptz not null,
  request_count smallint not null default 1 check (request_count between 1 and 8),
  primary key (owner_id, minute_bucket)
);
alter table public.talqerin_lab_inspect_usage enable row level security;
revoke all on table public.talqerin_lab_inspect_usage from public, anon, authenticated;
grant select, insert, update on table public.talqerin_lab_inspect_usage to service_role;
drop policy if exists "TALQERIN server manages inspect quota" on public.talqerin_lab_inspect_usage;
create policy "TALQERIN server manages inspect quota"
  on public.talqerin_lab_inspect_usage for all to service_role
  using (true) with check (true);

create or replace function public.consume_talqerin_lab_inspect_quota(
  p_owner_id uuid,
  p_minute_bucket timestamptz
) returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare v_count smallint;
begin
  insert into public.talqerin_lab_inspect_usage(owner_id, minute_bucket, request_count)
  values (p_owner_id, p_minute_bucket, 1)
  on conflict (owner_id, minute_bucket)
  do update set request_count = public.talqerin_lab_inspect_usage.request_count + 1
    where public.talqerin_lab_inspect_usage.request_count < 8
  returning request_count into v_count;
  return v_count is not null;
end;
$$;
revoke all on function public.consume_talqerin_lab_inspect_quota(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.consume_talqerin_lab_inspect_quota(uuid, timestamptz) to service_role;

-- The AI quota has no user-facing policy. Only the server role is allowed to manage it.
drop policy if exists "TALQERIN server manages AI quota" on public.talqerin_lab_ai_usage;
create policy "TALQERIN server manages AI quota"
  on public.talqerin_lab_ai_usage for all to service_role
  using (true) with check (true);
