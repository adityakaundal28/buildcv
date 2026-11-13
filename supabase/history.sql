-- Build CV: history of each signed-in person's CVs (what they last worked on).
-- Run this ONCE in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run again; it will not delete any data.
-- Row Level Security: people can only see and change their OWN rows.

create table if not exists public.cv_history (
  id         uuid primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  source     text not null default 'builder' check (source in ('builder', 'fix')),
  title      text not null default '' check (char_length(title) <= 200),
  draft      jsonb not null check (pg_column_size(draft) < 1500000),
  updated_at timestamptz not null default now()
);

create index if not exists cv_history_user_updated on public.cv_history (user_id, updated_at desc);

alter table public.cv_history enable row level security;

drop policy if exists "read own history" on public.cv_history;
create policy "read own history" on public.cv_history
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "insert own history" on public.cv_history;
create policy "insert own history" on public.cv_history
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "update own history" on public.cv_history;
create policy "update own history" on public.cv_history
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "delete own history" on public.cv_history;
create policy "delete own history" on public.cv_history
  for delete to authenticated using (auth.uid() = user_id);
