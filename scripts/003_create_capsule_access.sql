-- Create capsule_access table for shared capsule permissions
create table if not exists public.capsule_access (
  id uuid primary key default gen_random_uuid(),
  capsule_id uuid not null references public.capsules(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'contributor', 'viewer')),
  created_at timestamp with time zone default now(),
  unique(capsule_id, user_id)
);

-- Enable RLS
alter table public.capsule_access enable row level security;

-- RLS Policies for capsule_access
-- Users can view access records for capsules they own or have access to
create policy "capsule_access_select"
  on public.capsule_access for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.capsules
      where capsules.id = capsule_access.capsule_id
      and capsules.user_id = auth.uid()
    )
  );

-- Only capsule owners can insert access records
create policy "capsule_access_insert"
  on public.capsule_access for insert
  with check (
    exists (
      select 1 from public.capsules
      where capsules.id = capsule_access.capsule_id
      and capsules.user_id = auth.uid()
    )
  );

-- Only capsule owners can update access records
create policy "capsule_access_update"
  on public.capsule_access for update
  using (
    exists (
      select 1 from public.capsules
      where capsules.id = capsule_access.capsule_id
      and capsules.user_id = auth.uid()
    )
  );

-- Only capsule owners can delete access records
create policy "capsule_access_delete"
  on public.capsule_access for delete
  using (
    exists (
      select 1 from public.capsules
      where capsules.id = capsule_access.capsule_id
      and capsules.user_id = auth.uid()
    )
  );

-- Create index for faster queries
create index capsule_access_capsule_id_idx on public.capsule_access(capsule_id);
create index capsule_access_user_id_idx on public.capsule_access(user_id);
