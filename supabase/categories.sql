-- =====================================================================
-- Photo categories (run once in Supabase → SQL Editor → New query,
-- after photos.sql)
--
--   categories: one row per category in the website's navigation
--               (Exposition, Athletics, …), managed in /admin.
--     everyone    → can read
--     admins only → can add / change / delete
--   photos.category must be one of these slugs. A category that still
--   has photos cannot be deleted.
--
-- Safe to run again.
-- =====================================================================

create table if not exists public.categories (
  slug          text primary key
                check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
                       and slug not in ('about', 'contact', 'admin', 'quote', 'home', 'index', 'work',
                                        'images', 'files', '404', '500', 'api', 'static')),
  name_en       text    not null,
  name_zh       text    not null default '',
  display_order integer not null default 0,   -- smaller = higher in the menu
  created_at    timestamptz not null default now()
);

alter table public.categories enable row level security;
drop policy if exists "Anyone can read"   on public.categories;
drop policy if exists "Admins can insert" on public.categories;
drop policy if exists "Admins can update" on public.categories;
drop policy if exists "Admins can delete" on public.categories;
create policy "Anyone can read"   on public.categories for select using (true);
create policy "Admins can insert" on public.categories for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update" on public.categories for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete" on public.categories for delete to authenticated using ((select public.is_admin()));

-- The two categories the website started with.
insert into public.categories (slug, name_en, name_zh, display_order) values
  ('exposition', 'Exposition', '展会', 1),
  ('athletics',  'Athletics',  '体育', 2)
on conflict (slug) do nothing;

-- photos.category used to allow only 'exposition' and 'athletics'.
-- Now it must name a row in categories instead.
alter table public.photos drop constraint if exists photos_category_check;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'photos_category_fkey') then
    alter table public.photos
      add constraint photos_category_fkey foreign key (category)
      references public.categories (slug) on update cascade on delete restrict;
  end if;
end $$;

-- Check: this should list your categories.
select * from public.categories order by display_order, slug;
