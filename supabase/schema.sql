-- Build CV: streak, saved CVs and reward claims.
-- Run this ONCE in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run again; it will not delete any data.
--
-- Security model: every table has Row Level Security switched on. The site only ever holds the
-- public (publishable) key, so people can read their OWN rows and nothing else. Streaks and
-- claims can only be changed through the two functions at the bottom, which check the rules on
-- the server (a visitor cannot edit their own streak count).

-- ---------------------------------------------------------------------------
-- 1. Streak: one row per person
-- ---------------------------------------------------------------------------
create table if not exists public.streaks (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  day_count   int  not null default 1 check (day_count between 0 and 7),
  last_day    date not null,
  advanced_at timestamptz not null default now()
);

alter table public.streaks enable row level security;

drop policy if exists "read own streak" on public.streaks;
create policy "read own streak" on public.streaks
  for select to authenticated using (auth.uid() = user_id);
-- No insert / update / delete policy on purpose: only check_in() below can change a streak.

-- ---------------------------------------------------------------------------
-- 2. Saved CV: one draft per person (the builder's whole draft as JSON)
-- ---------------------------------------------------------------------------
create table if not exists public.cvs (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  draft      jsonb not null check (pg_column_size(draft) < 1500000),
  updated_at timestamptz not null default now()
);

alter table public.cvs enable row level security;

drop policy if exists "read own cv" on public.cvs;
create policy "read own cv" on public.cvs
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "insert own cv" on public.cvs;
create policy "insert own cv" on public.cvs
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "update own cv" on public.cvs;
create policy "update own cv" on public.cvs
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "delete own cv" on public.cvs;
create policy "delete own cv" on public.cvs
  for delete to authenticated using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 3. Reward claims: the Bitcoin address each person submits after 7 days.
--    You (the owner) see every row, including the address and email, in
--    Dashboard > Table Editor > reward_claims. Tick "paid" once you have sent the reward.
-- ---------------------------------------------------------------------------
create table if not exists public.reward_claims (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  email       text,
  btc_address text not null,
  claimed_at  timestamptz not null default now(),
  paid        boolean not null default false,
  paid_at     timestamptz,
  note        text
);

alter table public.reward_claims enable row level security;

drop policy if exists "read own claim" on public.reward_claims;
create policy "read own claim" on public.reward_claims
  for select to authenticated using (auth.uid() = user_id);
-- No insert / update policy: only claim_reward() below can write, and only after 7 days.

-- ---------------------------------------------------------------------------
-- 4. check_in(): counts today's visit. Runs on the server with the server's clock.
--    - first visit            -> day 1
--    - already counted today  -> unchanged
--    - the day after          -> +1 (at least 12 hours after the last advance, so changing the
--                                time zone cannot be used to skip ahead)
--    - a missed day           -> back to day 1 (a completed 7 stays completed)
-- ---------------------------------------------------------------------------
create or replace function public.check_in(p_tz text default 'UTC')
returns table (day_count int, last_day date)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  tz    text := case when exists (select 1 from pg_timezone_names where name = p_tz) then p_tz else 'UTC' end;
  today date := (now() at time zone tz)::date;
  s     public.streaks;
begin
  if auth.uid() is null then
    raise exception 'Sign in first';
  end if;

  select * into s from public.streaks where user_id = auth.uid();

  if not found then
    insert into public.streaks (user_id, day_count, last_day)
    values (auth.uid(), 1, today)
    returning * into s;
  elsif s.last_day >= today then
    null; -- already counted today
  elsif s.day_count >= 7 then
    null; -- a finished streak stays finished
  elsif s.last_day = today - 1 then
    if now() - s.advanced_at >= interval '12 hours' then
      update public.streaks
         set day_count = s.day_count + 1, last_day = today, advanced_at = now()
       where user_id = auth.uid()
      returning * into s;
    end if;
  else
    update public.streaks
       set day_count = 1, last_day = today, advanced_at = now()
     where user_id = auth.uid()
    returning * into s;
  end if;

  return query select s.day_count, s.last_day;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. claim_reward(): saves the Bitcoin address, but only for people on day 7.
--    The address can be changed until you mark the claim as paid; after that it is locked.
-- ---------------------------------------------------------------------------
create or replace function public.claim_reward(p_address text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  s     public.streaks;
  addr  text := btrim(p_address);
  mail  text;
begin
  if auth.uid() is null then
    raise exception 'Sign in first';
  end if;

  select * into s from public.streaks where user_id = auth.uid();
  if not found or s.day_count < 7 then
    raise exception 'Complete 7 days in a row first';
  end if;

  if addr !~ '^(bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$' then
    raise exception 'That does not look like a Bitcoin address';
  end if;

  select u.email into mail from auth.users u where u.id = auth.uid();

  insert into public.reward_claims (user_id, email, btc_address)
  values (auth.uid(), mail, addr)
  on conflict (user_id) do update
    set btc_address = excluded.btc_address, email = excluded.email, claimed_at = now()
    where public.reward_claims.paid = false;

  return addr;
end;
$$;

-- Only signed-in people may call the two functions.
revoke all on function public.check_in(text)     from public, anon;
revoke all on function public.claim_reward(text) from public, anon;
grant execute on function public.check_in(text)     to authenticated;
grant execute on function public.claim_reward(text) to authenticated;
