-- Great Lakes JUCO Stats: shared commitments and notes, stored in the Cleary PDP Supabase project.
-- Run once in Supabase > SQL Editor. Only accounts whose profiles.role = 'coach' can read or write.

create table if not exists public.juco_commits (
  player_id   text primary key,
  school      text not null default '',
  updated_by  uuid references auth.users(id) default auth.uid(),
  updated_name text,
  updated_at  timestamptz not null default now()
);

create table if not exists public.juco_notes (
  note_key    text primary key,          -- p:<player id>, t:<JUCO id>, x:<four-year school id>
  body        text not null default '',
  updated_by  uuid references auth.users(id) default auth.uid(),
  updated_name text,
  updated_at  timestamptz not null default now()
);

alter table public.juco_commits enable row level security;
alter table public.juco_notes  enable row level security;

create or replace function public.is_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'coach');
$$;

drop policy if exists "juco commits coach all" on public.juco_commits;
create policy "juco commits coach all" on public.juco_commits
  for all using (public.is_coach()) with check (public.is_coach());

drop policy if exists "juco notes coach all" on public.juco_notes;
create policy "juco notes coach all" on public.juco_notes
  for all using (public.is_coach()) with check (public.is_coach());

create or replace function public.juco_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); new.updated_by = auth.uid(); return new; end $$;
drop trigger if exists juco_commits_touch on public.juco_commits;
create trigger juco_commits_touch before insert or update on public.juco_commits for each row execute function public.juco_touch();
drop trigger if exists juco_notes_touch on public.juco_notes;
create trigger juco_notes_touch before insert or update on public.juco_notes for each row execute function public.juco_touch();
