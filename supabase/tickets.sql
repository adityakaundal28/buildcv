-- Build CV: support tickets raised from the home page.
-- Run this ONCE in Supabase: Dashboard > SQL Editor > New query > paste > Run. Safe to run again.
-- You see every ticket in Dashboard > Table Editor > support_tickets. Tick "resolved" when done.
-- Nobody can read tickets through the public key; the only way in is raise_ticket() below.

create table if not exists public.support_tickets (
  id          bigint generated always as identity primary key,
  user_id     uuid references auth.users (id) on delete set null,
  email       text,
  message     text not null check (char_length(message) between 5 and 2000),
  created_at  timestamptz not null default now(),
  resolved    boolean not null default false
);

alter table public.support_tickets enable row level security;
-- No policies on purpose: the table is closed to the public key.

create or replace function public.raise_ticket(p_message text, p_email text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  msg   text := btrim(coalesce(p_message, ''));
  mail  text := nullif(btrim(coalesce(p_email, '')), '');
begin
  if char_length(msg) < 5 or char_length(msg) > 2000 then
    raise exception 'Please write between 5 and 2000 characters.';
  end if;
  if mail is not null and (char_length(mail) > 200 or mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'That email address does not look right.';
  end if;
  -- Light spam guard: at most 5 tickets per signed-in person per day.
  if auth.uid() is not null and
     (select count(*) from public.support_tickets
       where user_id = auth.uid() and created_at > now() - interval '1 day') >= 5 then
    raise exception 'You have reached today''s ticket limit. Please try again tomorrow.';
  end if;
  insert into public.support_tickets (user_id, email, message) values (auth.uid(), mail, msg);
end;
$$;

revoke all on function public.raise_ticket(text, text) from public;
grant execute on function public.raise_ticket(text, text) to anon, authenticated;
