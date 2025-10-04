-- Create capsules table
create table if not exists public.capsules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  content jsonb not null default '{}',
  unlock_date timestamp with time zone not null,
  privacy text not null check (privacy in ('private', 'shared', 'public')),
  recipients text[] default array[]::text[],
  status text not null default 'locked' check (status in ('locked', 'unlocked')),
  created_at timestamp with time zone default now(),
  unlocked_at timestamp with time zone
);

-- Enable RLS
alter table public.capsules enable row level security;

-- RLS Policies for capsules
-- Users can view their own capsules
create policy "capsules_select_own"
  on public.capsules for select
  using (auth.uid() = user_id);

-- Users can view public capsules that are unlocked
create policy "capsules_select_public"
  on public.capsules for select
  using (privacy = 'public' and status = 'unlocked');

-- Users can view shared capsules if they're in recipients
create policy "capsules_select_shared"
  on public.capsules for select
  using (
    privacy = 'shared' 
    and auth.email() = any(recipients)
  );

-- Users can insert their own capsules
create policy "capsules_insert_own"
  on public.capsules for insert
  with check (auth.uid() = user_id);

-- Users can update their own capsules
create policy "capsules_update_own"
  on public.capsules for update
  using (auth.uid() = user_id);

-- Users can delete their own capsules
create policy "capsules_delete_own"
  on public.capsules for delete
  using (auth.uid() = user_id);

-- Create index for faster queries
create index capsules_user_id_idx on public.capsules(user_id);
create index capsules_unlock_date_idx on public.capsules(unlock_date);
create index capsules_status_idx on public.capsules(status);
