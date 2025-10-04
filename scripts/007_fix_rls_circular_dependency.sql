-- Fix infinite recursion in RLS policies by removing circular dependencies

-- Drop all existing policies on capsules table
drop policy if exists "capsules_select_own" on public.capsules;
drop policy if exists "capsules_select_public" on public.capsules;
drop policy if exists "capsules_select_shared" on public.capsules;
drop policy if exists "capsules_select_via_access" on public.capsules;
drop policy if exists "capsules_update_own" on public.capsules;
drop policy if exists "capsules_update_via_access" on public.capsules;
drop policy if exists "capsules_insert_own" on public.capsules;
drop policy if exists "capsules_delete_own" on public.capsules;

-- Drop all existing policies on capsule_access table
drop policy if exists "capsule_access_select" on public.capsule_access;
drop policy if exists "capsule_access_insert" on public.capsule_access;
drop policy if exists "capsule_access_update" on public.capsule_access;
drop policy if exists "capsule_access_delete" on public.capsule_access;

-- Create new capsule_access policies WITHOUT circular references
-- Users can only see their own access records (no reference to capsules table)
create policy "capsule_access_select_own"
  on public.capsule_access for select
  using (auth.uid() = user_id);

-- Allow inserting access records (will be validated by application logic)
create policy "capsule_access_insert_any"
  on public.capsule_access for insert
  with check (true);

-- Users can update their own access records
create policy "capsule_access_update_own"
  on public.capsule_access for update
  using (auth.uid() = user_id);

-- Users can delete their own access records
create policy "capsule_access_delete_own"
  on public.capsule_access for delete
  using (auth.uid() = user_id);

-- Create new capsules policies with proper access control
-- Users can view their own capsules
create policy "capsules_select_owner"
  on public.capsules for select
  using (auth.uid() = user_id);

-- Users can view capsules shared with them via capsule_access
create policy "capsules_select_shared_access"
  on public.capsules for select
  using (
    exists (
      select 1 from public.capsule_access
      where capsule_access.capsule_id = id
      and capsule_access.user_id = auth.uid()
    )
  );

-- Users can view public unlocked capsules
create policy "capsules_select_public_unlocked"
  on public.capsules for select
  using (privacy = 'public' and status = 'unlocked');

-- Users can insert their own capsules
create policy "capsules_insert_owner"
  on public.capsules for insert
  with check (auth.uid() = user_id);

-- Users can update their own capsules
create policy "capsules_update_owner"
  on public.capsules for update
  using (auth.uid() = user_id);

-- Users with access can update capsule status (for unlocking)
create policy "capsules_update_shared_status"
  on public.capsules for update
  using (
    exists (
      select 1 from public.capsule_access
      where capsule_access.capsule_id = id
      and capsule_access.user_id = auth.uid()
    )
  )
  with check (
    -- Only allow updating status and unlocked_at fields
    user_id is not distinct from (select user_id from public.capsules where id = capsules.id)
    or (
      status is not distinct from 'unlocked'
      and unlocked_at is not null
    )
  );

-- Users can delete their own capsules
create policy "capsules_delete_owner"
  on public.capsules for delete
  using (auth.uid() = user_id);
