-- 德国报价看板 (/quote) — run once in Supabase → SQL Editor.
-- Only signed-in users listed in quote_access can read the quote data.
-- Everyone else, signed in or not, gets zero rows.

create table if not exists public.quote_meta (
  id        int  primary key default 1 check (id = 1),  -- single row
  as_of     date not null,
  source    text not null
);

create table if not exists public.quote_rows (
  sort_order          int     primary key,
  sku                 text    not null,
  brand               text    not null check (brand in ('Ulanzi', 'JOBY', 'FALCAM')),
  model               text,
  name                text,
  rrp                 numeric, -- 建议零售价（含税 EUR）
  exw_eur             numeric, -- EXW 价（EUR）
  dist_price_gross    numeric, -- 分销商报价（含税）
  dist_margin         numeric, -- 分销商利润率
  de_margin_dist      numeric, -- 德国公司利润率（分销商体系）
  group_margin_dist   numeric, -- 集团利润率（分销商体系）
  retail_price_gross  numeric, -- 零售商报价（含税）
  retail_margin       numeric, -- 零售商利润率
  de_margin_retail    numeric, -- 德国公司利润率（零售商体系）
  group_margin_retail numeric  -- 集团利润率（零售商体系）
);

-- Who may see the quote page. Add a row per person (see README).
create table if not exists public.quote_access (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note    text
);

alter table public.quote_meta   enable row level security;
alter table public.quote_rows   enable row level security;
alter table public.quote_access enable row level security;

create or replace function public.can_view_quotes()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.quote_access where user_id = (select auth.uid()));
$$;

drop policy if exists "quote viewers read meta" on public.quote_meta;
create policy "quote viewers read meta" on public.quote_meta
  for select to authenticated using ((select public.can_view_quotes()));

drop policy if exists "quote viewers read rows" on public.quote_rows;
create policy "quote viewers read rows" on public.quote_rows
  for select to authenticated using ((select public.can_view_quotes()));

-- quote_access has no policies: only the dashboard / service role can read or change it.

-- Nothing is writable from the website: no insert/update/delete policies.
revoke insert, update, delete on public.quote_meta, public.quote_rows, public.quote_access from anon, authenticated;
