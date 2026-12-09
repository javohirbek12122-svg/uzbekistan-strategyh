create table if not exists public.talqerin_ai_conversations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Yangi suhbat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  constraint talqerin_ai_conversations_title_length check (char_length(btrim(title)) between 1 and 120),
  constraint talqerin_ai_conversations_id_owner_unique unique (id, owner_id)
);
create table if not exists public.talqerin_ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(btrim(content)) between 1 and 8000),
  model text,
  created_at timestamptz not null default now(),
  constraint talqerin_ai_messages_conversation_owner_fkey
    foreign key (conversation_id, owner_id)
    references public.talqerin_ai_conversations(id, owner_id) on delete cascade
);
create index if not exists talqerin_ai_conversations_owner_updated_idx on public.talqerin_ai_conversations (owner_id, updated_at desc);
create index if not exists talqerin_ai_messages_conversation_created_idx on public.talqerin_ai_messages (conversation_id, created_at asc);
create index if not exists talqerin_ai_messages_owner_created_idx on public.talqerin_ai_messages (owner_id, created_at desc);
alter table public.talqerin_ai_conversations enable row level security;
alter table public.talqerin_ai_messages enable row level security;
revoke all on public.talqerin_ai_conversations from public, anon;
revoke all on public.talqerin_ai_messages from public, anon;
grant usage on schema public to authenticated;
grant select, insert, delete on public.talqerin_ai_conversations to authenticated;
grant update (title) on public.talqerin_ai_conversations to authenticated;
grant select, delete on public.talqerin_ai_messages to authenticated;
drop policy if exists "Users read own TALQERIN AI conversations" on public.talqerin_ai_conversations;
create policy "Users read own TALQERIN AI conversations" on public.talqerin_ai_conversations for select to authenticated using ((select auth.uid()) = owner_id);
drop policy if exists "Users create own TALQERIN AI conversations" on public.talqerin_ai_conversations;
create policy "Users create own TALQERIN AI conversations" on public.talqerin_ai_conversations for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists "Users update own TALQERIN AI conversation titles" on public.talqerin_ai_conversations;
create policy "Users update own TALQERIN AI conversation titles" on public.talqerin_ai_conversations for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
drop policy if exists "Users delete own TALQERIN AI conversations" on public.talqerin_ai_conversations;
create policy "Users delete own TALQERIN AI conversations" on public.talqerin_ai_conversations for delete to authenticated using ((select auth.uid()) = owner_id);
drop policy if exists "Users read own TALQERIN AI messages" on public.talqerin_ai_messages;
create policy "Users read own TALQERIN AI messages" on public.talqerin_ai_messages for select to authenticated using ((select auth.uid()) = owner_id);
drop policy if exists "Users delete own TALQERIN AI messages" on public.talqerin_ai_messages;
create policy "Users delete own TALQERIN AI messages" on public.talqerin_ai_messages for delete to authenticated using ((select auth.uid()) = owner_id);
create table if not exists public.talqerin_home_ai_usage (
  owner_id uuid not null references auth.users(id) on delete cascade,
  minute_bucket timestamptz not null,
  request_count smallint not null default 1 check (request_count between 1 and 8),
  primary key (owner_id, minute_bucket)
);
alter table public.talqerin_home_ai_usage enable row level security;
revoke all on public.talqerin_home_ai_usage from public, anon, authenticated;
grant select, insert, update, delete on public.talqerin_home_ai_usage to service_role;
create or replace function public.consume_talqerin_home_ai_quota(p_owner_id uuid, p_minute_bucket timestamptz)
returns boolean language plpgsql security invoker set search_path = pg_catalog, public as $$
declare v_request_count smallint;
begin
  insert into public.talqerin_home_ai_usage(owner_id, minute_bucket, request_count)
  values(p_owner_id, p_minute_bucket, 1)
  on conflict(owner_id, minute_bucket)
  do update set request_count = public.talqerin_home_ai_usage.request_count + 1
  where public.talqerin_home_ai_usage.request_count < 8
  returning request_count into v_request_count;
  if v_request_count is null then return false; end if;
  delete from public.talqerin_home_ai_usage where minute_bucket < p_minute_bucket - interval '2 days';
  return true;
end;
$$;
revoke all on function public.consume_talqerin_home_ai_quota(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.consume_talqerin_home_ai_quota(uuid, timestamptz) to service_role;
grant usage on schema vault to service_role;
create or replace view public.talqerin_home_ai_gemini_key with (security_invoker = true) as
select decrypted_secret as api_key from vault.decrypted_secrets where name = 'talqerin_gemini_api_key';
revoke all on public.talqerin_home_ai_gemini_key from public, anon, authenticated;
grant select on public.talqerin_home_ai_gemini_key to service_role;
