-- Micheale Zeray portfolio: private member notes
-- Run in Supabase Dashboard -> SQL Editor -> New query.
-- This script is for private notes, NOT for creating authentication accounts.
-- It also adds title/body columns if an earlier version created member_notes with a content column.

create table if not exists public.member_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'Note',
  body text not null default '',
  created_at timestamptz not null default now()
);

-- Backward-compatible migration for a table created by an earlier setup script.
alter table public.member_notes
  add column if not exists title text not null default 'Note';
alter table public.member_notes
  add column if not exists body text not null default '';

alter table public.member_notes enable row level security;

-- Remove policies used by this and earlier versions before recreating them.
drop policy if exists "Members can read their own notes" on public.member_notes;
drop policy if exists "Members can create their own notes" on public.member_notes;
drop policy if exists "Members can delete their own notes" on public.member_notes;
drop policy if exists "Users can read their own notes" on public.member_notes;
drop policy if exists "Users can create their own notes" on public.member_notes;
drop policy if exists "Users can update their own notes" on public.member_notes;
drop policy if exists "Users can delete their own notes" on public.member_notes;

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
