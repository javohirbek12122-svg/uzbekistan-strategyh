create table if not exists public.nova_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 90),
  email text not null check (char_length(email) between 5 and 180),
  project_type text not null default 'Other' check (char_length(project_type) between 1 and 80),
  message text not null check (char_length(message) between 10 and 3000),
  source text not null default 'nova-web' check (char_length(source) between 1 and 40),
  created_at timestamptz not null default now()
);

alter table public.nova_contact_messages enable row level security;

revoke all on table public.nova_contact_messages from public, anon, authenticated;
grant insert on table public.nova_contact_messages to anon;

create policy "NOVA visitors can submit contact messages"
on public.nova_contact_messages
for insert
to anon
with check (
  char_length(name) between 2 and 90
  and char_length(email) between 5 and 180
  and char_length(project_type) between 1 and 80
  and char_length(message) between 10 and 3000
  and source = 'nova-web'
);
