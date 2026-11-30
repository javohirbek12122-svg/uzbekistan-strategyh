create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 90),
  email text not null check (char_length(email) between 5 and 180),
  project_type text not null default 'Other' check (char_length(project_type) <= 80),
  message text not null check (char_length(message) between 10 and 3000),
  source text not null default 'nova-web' check (char_length(source) <= 40),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

revoke all on table public.contact_messages from anon, authenticated;
grant insert on table public.contact_messages to anon;

drop policy if exists "Public can send contact messages" on public.contact_messages;
create policy "Public can send contact messages"
on public.contact_messages
for insert
to anon
with check (
  char_length(name) between 2 and 90
  and char_length(email) between 5 and 180
  and char_length(message) between 10 and 3000
);
