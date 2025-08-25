-- Create tables to track and back up data cleanup operations
create table if not exists public.data_cleanup_runs (
  id uuid primary key default gen_random_uuid(),
  run_by_user_id uuid not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'pending',
  deleted_counts jsonb not null default '{}'::jsonb,
  summary jsonb not null default '{}'::jsonb,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.data_cleanup_runs enable row level security;

-- Super admins can manage runs
create policy if not exists "Super admins can manage data cleanup runs"
  on public.data_cleanup_runs
  for all
  using (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.role = 'super_admin'
      and ur.is_active = true
  ));

-- System can create runs (edge functions using service role bypass RLS, but keep insert policy for safety)
create policy if not exists "System can create data cleanup runs"
  on public.data_cleanup_runs
  for insert
  with check (true);

-- Backups table stores raw records being deleted
create table if not exists public.data_cleanup_backups (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.data_cleanup_runs(id) on delete cascade,
  table_name text not null,
  record jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.data_cleanup_backups enable row level security;

-- Super admins can view backups
create policy if not exists "Super admins can view data cleanup backups"
  on public.data_cleanup_backups
  for select
  using (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.role = 'super_admin'
      and ur.is_active = true
  ));

-- System can insert backups
create policy if not exists "System can insert data cleanup backups"
  on public.data_cleanup_backups
  for insert
  with check (true);
