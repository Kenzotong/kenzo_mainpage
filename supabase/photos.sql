-- =====================================================================
-- Photos + admin dashboard (run once in Supabase → SQL Editor → New query)
--
--   1. admin_users: who may change the website from /admin.
--   2. photos: one row per photo on the website.
--        everyone    → can read
--        admins only → can add / change / delete
--   3. Storage bucket "photos": public to view, only admins can upload,
--      replace or delete files.
--   4. Puts YOUR account on the admin list (change the email at the bottom).
--
-- Safe to run again: it recreates the same rules each time.
-- Then run categories.sql, which adds the category list.
-- =====================================================================

-- 1. Admin list ---------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
-- (no policies on purpose: nobody can read or change this list from the website)

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;


-- 2. Photos -------------------------------------------------------------
-- image_path is the original file's path inside the "photos" bucket.
-- Resized copies sit next to it under _sized/ (see lib/imageVariants.js).
create table if not exists public.photos (
  id            bigint generated always as identity primary key,
  category      text    not null,                -- a slug from categories (categories.sql)
  on_home       boolean not null default true,  -- also shown on the home page
  display_order integer not null default 0,     -- smaller = earlier
  image_path    text    not null unique,
  width         integer,
  height        integer,
  title         text    not null default '',     -- alt text / caption
  created_at    timestamptz not null default now()
);
create index if not exists photos_order on public.photos (display_order, id);

alter table public.photos enable row level security;
drop policy if exists "Anyone can read"   on public.photos;
drop policy if exists "Admins can insert" on public.photos;
drop policy if exists "Admins can update" on public.photos;
drop policy if exists "Admins can delete" on public.photos;
create policy "Anyone can read"   on public.photos for select using (true);
create policy "Admins can insert" on public.photos for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update" on public.photos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete" on public.photos for delete to authenticated using ((select public.is_admin()));


-- 3. Storage bucket -----------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/heic', 'image/heif'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public buckets are viewable through their links without any policy.
-- These rules decide who may list, upload, replace and delete files.
drop policy if exists "Admins can list photos"   on storage.objects;
drop policy if exists "Admins can upload photos" on storage.objects;
drop policy if exists "Admins can update photos" on storage.objects;
drop policy if exists "Admins can delete photos" on storage.objects;
create policy "Admins can list photos" on storage.objects
  for select to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
create policy "Admins can upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and (select public.is_admin()));
create policy "Admins can update photos" on storage.objects
  for update to authenticated using (bucket_id = 'photos' and (select public.is_admin()))
  with check (bucket_id = 'photos' and (select public.is_admin()));
create policy "Admins can delete photos" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and (select public.is_admin()));


-- 4. Make YOUR account an admin  ← change the email! ------------------------
insert into public.admin_users (user_id)
select id from auth.users where email = 'YOUR-EMAIL@example.com'
on conflict do nothing;

-- Check: this should show one row with your email.
select u.email, a.created_at as admin_since
from public.admin_users a join auth.users u on u.id = a.user_id;
