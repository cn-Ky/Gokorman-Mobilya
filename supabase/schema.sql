create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  config jsonb not null,
  created_at timestamptz not null default now()
);
alter table projects enable row level security;
create policy "own projects" on projects for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
