-- Create tables

-- Projects table
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Sections table (for grouping nodes)
create table public.sections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  label text not null,
  bounds jsonb not null default '{"x": 0, "y": 0, "width": 200, "height": 200}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Nodes table
create table public.nodes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  type text not null check (type in ('idea', 'goal', 'feature', 'inspo', 'roadmap')),
  content text not null,
  position_x float not null,
  position_y float not null,
  section_id uuid references public.sections(id) on delete set null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Assets table
create table public.assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  node_id uuid references public.nodes(id) on delete set null,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)

alter table public.projects enable row level security;
alter table public.sections enable row level security;
alter table public.nodes enable row level security;
alter table public.assets enable row level security;

-- Policies for projects
create policy "Users can view their own projects" on public.projects
  for select using (auth.uid() = user_id);

create policy "Users can insert their own projects" on public.projects
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own projects" on public.projects
  for update using (auth.uid() = user_id);

create policy "Users can delete their own projects" on public.projects
  for delete using (auth.uid() = user_id);

-- Policies for sections
create policy "Users can view sections of their projects" on public.sections
  for select using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can insert sections to their projects" on public.sections
  for insert with check (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can update sections of their projects" on public.sections
  for update using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can delete sections of their projects" on public.sections
  for delete using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

-- Policies for nodes
create policy "Users can view nodes of their projects" on public.nodes
  for select using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can insert nodes to their projects" on public.nodes
  for insert with check (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can update nodes of their projects" on public.nodes
  for update using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can delete nodes of their projects" on public.nodes
  for delete using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

-- Policies for assets
create policy "Users can view assets of their projects" on public.assets
  for select using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can insert assets to their projects" on public.assets
  for insert with check (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can update assets of their projects" on public.assets
  for update using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

create policy "Users can delete assets of their projects" on public.assets
  for delete using (
    project_id in (select id from public.projects where user_id = auth.uid())
  );

-- Create storage bucket for assets
insert into storage.buckets (id, name, public) values ('project-assets', 'project-assets', false);

-- Storage bucket RLS policies
create policy "Users can upload project assets" on storage.objects
  for insert with check (
    bucket_id = 'project-assets' and 
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can view project assets" on storage.objects
  for select using (
    bucket_id = 'project-assets' and 
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete project assets" on storage.objects
  for delete using (
    bucket_id = 'project-assets' and 
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Create a trigger to update 'updated_at' on projects and nodes
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at
  before update on public.projects
  for each row execute procedure public.handle_updated_at();

create trigger set_updated_at
  before update on public.nodes
  for each row execute procedure public.handle_updated_at();
