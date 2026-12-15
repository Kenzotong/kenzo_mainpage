-- =====================================================================
-- Editable page content + downloadable files (run once in Supabase →
-- SQL Editor → New query, after photos.sql)
--
--   site_pages: one row per editable page; "content" is the page's texts
--               as JSON (the About page uses the row slug = 'about',
--               see lib/about.js). Edited in /admin → 关于页.
--     everyone    → can read
--     admins only → can add / change / delete
--   Storage bucket "files": public files such as the résumé PDF.
--   The About portrait goes into the existing "photos" bucket (about/…).
--
-- Safe to run again.
-- =====================================================================

create table if not exists public.site_pages (
  slug       text primary key,
  content    jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_pages enable row level security;
drop policy if exists "Anyone can read"   on public.site_pages;
drop policy if exists "Admins can insert" on public.site_pages;
drop policy if exists "Admins can update" on public.site_pages;
drop policy if exists "Admins can delete" on public.site_pages;
create policy "Anyone can read"   on public.site_pages for select using (true);
create policy "Admins can insert" on public.site_pages for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update" on public.site_pages for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete" on public.site_pages for delete to authenticated using ((select public.is_admin()));


insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('files', 'files', true, 20971520, array['application/pdf'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can list files"   on storage.objects;
drop policy if exists "Admins can upload files" on storage.objects;
drop policy if exists "Admins can update files" on storage.objects;
drop policy if exists "Admins can delete files" on storage.objects;
create policy "Admins can list files" on storage.objects
  for select to authenticated using (bucket_id = 'files' and (select public.is_admin()));
create policy "Admins can upload files" on storage.objects
  for insert to authenticated with check (bucket_id = 'files' and (select public.is_admin()));
create policy "Admins can update files" on storage.objects
  for update to authenticated using (bucket_id = 'files' and (select public.is_admin()))
  with check (bucket_id = 'files' and (select public.is_admin()));
create policy "Admins can delete files" on storage.objects
  for delete to authenticated using (bucket_id = 'files' and (select public.is_admin()));
