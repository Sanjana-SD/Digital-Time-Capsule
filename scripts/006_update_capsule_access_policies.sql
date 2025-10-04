-- Update RLS policies to allow access via capsule_access table

-- Drop existing select policies for capsules
drop policy if exists "capsules_select_shared" on public.capsules;

-- Add new policy to allow viewing capsules via capsule_access table
create policy "capsules_select_via_access"
  on public.capsules for select
  using (
    auth.uid() = user_id
    or privacy = 'public' and status = 'unlocked'
    or exists (
      select 1 from public.capsule_access
      where capsule_access.capsule_id = capsules.id
      and capsule_access.user_id = auth.uid()
    )
  );

-- Allow recipients to update capsule status (for unlocking)
create policy "capsules_update_via_access"
  on public.capsules for update
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.capsule_access
      where capsule_access.capsule_id = capsules.id
      and capsule_access.user_id = auth.uid()
    )
  );
