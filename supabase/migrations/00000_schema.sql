---
-- Setup Supabase schema and RLS policies
---

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Table: profiles
create table if not exists public.profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  home_city text,
  timezone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

create policy "Users can view own profile." on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile." on profiles
  for insert with check (auth.uid() = id);

-- Trigger to create profile wrapper on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Table: people
create table if not exists public.people (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  name text not null,
  normalized_name text,
  role text,
  company text,
  city text,
  where_met text,
  first_met_date date,
  last_interaction_date date,
  interaction_count integer default 1,
  context text,
  follow_up_needed text,
  notes text,
  tags text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.people enable row level security;
create policy "Users manage own people." on people for all using (auth.uid() = user_id);

-- Table: diary_entries
create table if not exists public.diary_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  date date not null,
  city text,
  title text,
  diary_entry text,
  summary text,
  places text,
  completed_tasks text,
  people_mentioned text,
  reminders_mentioned text,
  raw_input text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.diary_entries enable row level security;
create policy "Users manage own diary entries." on diary_entries for all using (auth.uid() = user_id);

-- Table: tasks
create table if not exists public.tasks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  title text not null,
  due_date date,
  due_time time,
  priority text check (priority in ('low', 'medium', 'high')),
  status text check (status in ('not_started', 'in_progress', 'done', 'cancelled')),
  notes text,
  related_person_id uuid references public.people(id),
  source_diary_id uuid references public.diary_entries(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.tasks enable row level security;
create policy "Users manage own tasks." on tasks for all using (auth.uid() = user_id);

-- Table: diary_people
create table if not exists public.diary_people (
  diary_id uuid references public.diary_entries(id) on delete cascade not null,
  person_id uuid references public.people(id) on delete cascade not null,
  primary key (diary_id, person_id)
);

alter table public.diary_people enable row level security;
create policy "Users manage own diary_people." on diary_people for all using (
  exists (select 1 from diary_entries where id = diary_id and user_id = auth.uid())
);

-- Table: learning_memory
create table if not exists public.learning_memory (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  key text not null,
  value text not null,
  last_updated timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.learning_memory enable row level security;
create policy "Users manage own learning_memory." on learning_memory for all using (auth.uid() = user_id);

-- Table: weekly_insights
create table if not exists public.weekly_insights (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  week_start date not null,
  week_end date not null,
  summary text,
  people_met text,
  follow_ups text,
  patterns text,
  suggestions text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.weekly_insights enable row level security;
create policy "Users manage own weekly_insights." on weekly_insights for all using (auth.uid() = user_id);

-- Table: validation_issues
create table if not exists public.validation_issues (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) not null,
  diary_id uuid references public.diary_entries(id),
  field text,
  issue text,
  suggested_fix text,
  resolved boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.validation_issues enable row level security;
create policy "Users manage own validation_issues." on validation_issues for all using (auth.uid() = user_id);
