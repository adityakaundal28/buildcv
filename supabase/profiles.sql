-- Build CV: profiles (name + unique username for every account).
-- Run this ONCE in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Run schema.sql first (you already did). This file is safe to run again.
--
-- What you get: a "profiles" table in the Table Editor with one row per account:
--   email, full_name (filled for Google sign-ins), username (unique, case-insensitive).
-- Everyone gets a username: email sign-ups choose theirs; Google sign-ins get one made from their
-- name (for example "vijay", or "vijay2" if "vijay" is taken) and can change it on the site.

-- ---------------------------------------------------------------------------
-- 1. The table
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  full_name  text,
  username   text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  created_at timestamptz not null default now()
);

-- Usernames are unique whatever the capitalisation: "Sam" and "sam" are the same name.
create unique index if not exists profiles_username_lower_key on public.profiles (lower(username));

alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated using (auth.uid() = user_id);
-- No insert / update policy: usernames change only through set_username() below, so nobody can
-- edit their email or name, or take a username that is already in use.

-- ---------------------------------------------------------------------------
-- 2. Make a free username from any text ("Vijay K." -> "vijayk", then "vijayk2", ...)
-- ---------------------------------------------------------------------------
create or replace function public.make_username(p_base text)
returns text
language plpgsql
set search_path = public
as $$
declare
  base      text := lower(regexp_replace(coalesce(p_base, ''), '[^a-zA-Z0-9_]', '', 'g'));
  candidate text;
  n         int := 0;
begin
  if length(base) < 3 then
    base := 'user' || base;
  end if;
  base := left(base, 16);
  candidate := base;
  while exists (select 1 from public.profiles where lower(username) = candidate) loop
    n := n + 1;
    candidate := left(base, 20 - length(n::text)) || n::text;
  end loop;
  return candidate;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Every new account gets a profile automatically
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text := coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name');
  wanted       text := new.raw_user_meta_data ->> 'username';
  attempt      int := 0;
  chosen       text;
begin
  loop
    attempt := attempt + 1;
    -- Use the username they asked for if it is valid and free; otherwise make one.
    if attempt = 1
       and wanted ~ '^[A-Za-z0-9_]{3,20}$'
       and not exists (select 1 from public.profiles where lower(username) = lower(wanted)) then
      chosen := wanted;
    else
      chosen := public.make_username(coalesce(wanted, display_name, split_part(new.email, '@', 1)));
    end if;

    begin
      insert into public.profiles (user_id, email, full_name, username)
      values (new.id, new.email, display_name, chosen);
      return new;
    exception when unique_violation then
      -- Two sign-ups picked the same name at the same moment: try again with the next free one.
      if attempt >= 5 then
        raise;
      end if;
    end;
  end loop;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 4. Give everyone who signed up before today a profile too
--    (their username starts from the part of their email before the @; they can change it)
-- ---------------------------------------------------------------------------
do $$
declare
  u record;
begin
  for u in
    select id, email, raw_user_meta_data
      from auth.users
     where id not in (select user_id from public.profiles)
  loop
    insert into public.profiles (user_id, email, full_name, username)
    values (
      u.id,
      u.email,
      coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
      public.make_username(coalesce(u.raw_user_meta_data ->> 'username', u.email))
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Is this username free? Used by the sign-up form before it creates the account.
--    Works for visitors who are not signed in yet; it only answers yes or no.
-- ---------------------------------------------------------------------------
create or replace function public.username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_username ~ '^[A-Za-z0-9_]{3,20}$'
     and not exists (
       select 1 from public.profiles
        where lower(username) = lower(p_username)
          and user_id is distinct from auth.uid()
     );
$$;

-- ---------------------------------------------------------------------------
-- 6. Change my username (3 to 20 letters, numbers or underscores; must be unique)
-- ---------------------------------------------------------------------------
create or replace function public.set_username(p_username text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := btrim(p_username);
begin
  if auth.uid() is null then
    raise exception 'Sign in first';
  end if;
  if v_name !~ '^[A-Za-z0-9_]{3,20}$' then
    raise exception 'Use 3 to 20 letters, numbers or underscores';
  end if;

  begin
    insert into public.profiles (user_id, email, username)
    select auth.uid(), u.email, v_name from auth.users u where u.id = auth.uid()
    on conflict (user_id) do update set username = excluded.username;
  exception when unique_violation then
    raise exception 'That username is taken';
  end;

  return v_name;
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. Show the username next to each reward claim, so you can see who is who
-- ---------------------------------------------------------------------------
alter table public.reward_claims add column if not exists username text;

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
  uname text;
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
  select p.username into uname from public.profiles p where p.user_id = auth.uid();

  insert into public.reward_claims (user_id, email, username, btc_address)
  values (auth.uid(), mail, uname, addr)
  on conflict (user_id) do update
    set btc_address = excluded.btc_address, email = excluded.email,
        username = excluded.username, claimed_at = now()
    where public.reward_claims.paid = false;

  return addr;
end;
$$;

-- ---------------------------------------------------------------------------
-- 8. Who may call what
-- ---------------------------------------------------------------------------
revoke all on function public.make_username(text)      from public, anon, authenticated;
revoke all on function public.handle_new_user()        from public, anon, authenticated;
revoke all on function public.username_available(text) from public;
revoke all on function public.set_username(text)       from public, anon;
revoke all on function public.claim_reward(text)       from public, anon;

grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.set_username(text)       to authenticated;
grant execute on function public.claim_reward(text)       to authenticated;
