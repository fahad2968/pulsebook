-- PulseBook Database Schema & Storage Setup
-- Run this entire script inside your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null default 'PulseBook User',
  bio text default 'Hey there! I am using PulseBook.',
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on public.profiles for select using (true);

create policy "Users can insert their own profile."
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile."
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Posts table
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  media_url text,
  media_type text check (media_type in ('image', 'video')),
  shares_count integer default 0 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.posts enable row level security;

create policy "Posts are viewable by everyone."
  on public.posts for select using (true);

create policy "Authenticated users can create posts."
  on public.posts for insert with check (auth.uid() = user_id);

create policy "Users can update their own posts."
  on public.posts for update using (auth.uid() = user_id);

create policy "Users can delete their own posts."
  on public.posts for delete using (auth.uid() = user_id);

-- 3. Post Likes table
create table if not exists public.post_likes (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(post_id, user_id)
);

alter table public.post_likes enable row level security;

create policy "Likes are viewable by everyone."
  on public.post_likes for select using (true);

create policy "Authenticated users can like posts."
  on public.post_likes for insert with check (auth.uid() = user_id);

create policy "Users can unlike their own likes."
  on public.post_likes for delete using (auth.uid() = user_id);

-- 4. Comments table
create table if not exists public.comments (
  id uuid default gen_random_uuid() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.comments enable row level security;

create policy "Comments are viewable by everyone."
  on public.comments for select using (true);

create policy "Authenticated users can comment."
  on public.comments for insert with check (auth.uid() = user_id);

create policy "Users can delete own comments."
  on public.comments for delete using (auth.uid() = user_id);

-- 5. Storage Bucket for Images & Videos
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "Media files are publicly accessible."
  on storage.objects for select using (bucket_id = 'media');

create policy "Authenticated users can upload media."
  on storage.objects for insert with check (bucket_id = 'media' and auth.role() = 'authenticated');

create policy "Users can delete own media."
  on storage.objects for delete using (bucket_id = 'media' and auth.uid() = owner);
