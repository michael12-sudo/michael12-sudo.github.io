-- Run this script in Supabase Dashboard → SQL Editor → New query.
-- Creates a private notes table. RLS ensures each signed-in user can access only their own rows.
create table if not exists public.member_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

alter table public.member_notes enable row level security;

-- Remove policies of these names first to make this script safe to rerun.
drop policy if exists "Members can read their own notes" on public.member_notes;
drop policy if exists "Members can create their own notes" on public.member_notes;
drop policy if exists "Members can delete their own notes" on public.member_notes;

create policy "Members can read their own notes"
  on public.member_notes for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Members can create their own notes"
  on public.member_notes for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Members can delete their own notes"
  on public.member_notes for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, delete on public.member_notes to authenticated;
