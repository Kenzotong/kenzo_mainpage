# Kezhou TONG · Portfolio — www.tongkezhou.com

Photography and videography portfolio, with a photo admin at `/admin` and a private quote dashboard at `/quote` (德国报价看板).

## How it works

| Part | Where it lives |
|---|---|
| Website (Next.js, exported as static files) | GitHub Pages, built by `.github/workflows/deploy.yml` on every push to `main` |
| Photos | Supabase Storage bucket `photos` (original + resized WebP copies) and table `photos`, managed at `/admin` |
| Quote data and sign-in for `/quote` | Supabase (tables `quote_meta`, `quote_rows`, `quote_access`; Supabase Auth) |

There is no server of our own. Nothing secret is in this repository: the Supabase URL and publishable key are public by design. What visitors may read or change is decided by Supabase row-level security, not by hiding anything.

### Managing photos (`/admin`)

Sign in at www.tongkezhou.com/admin with an account listed in `admin_users`. There you can upload photos (several at once), choose the category and whether each also shows on the home page, change the order, add a caption and delete photos. Changes are live immediately; no redeploy needed.

The **分类** tab manages the categories listed under Work in the left navigation (add, rename, reorder, delete an empty one). Each category is a page at `/<slug>`. Pages are generated at build time for the categories that exist then; a category added later works at once through `pages/404.js` (GitHub Pages serves `404.html` for unknown addresses), and becomes a normal page with the next deploy.

The **关于页** tab edits everything on the About page in English and Chinese: bio, contact line, experience, skills, the portrait and the résumé PDF. It needs `supabase/about.sql` (table `site_pages`, bucket `files`). Until that row is saved, the page shows the defaults in `lib/about.js`.

The photo grid's column count by window width is `COLUMN_BREAKPOINTS` in `components/PhotoGallery.js`.

On upload the browser stores the original untouched and makes two WebP copies, which the pages actually show:

| Copy | Size | Used for |
|---|---|---|
| `_sized/thumb/…` | 800px wide | the photo grid |
| `_sized/large/…` | longest side 2400px | the grid on large or high-density screens |

If making the copies fails, the pages fall back to the original, and the nightly **Resize photos** job (`.github/workflows/resize-images.yml`) makes the missing copies. That job needs the repository secret `SUPABASE_SERVICE_ROLE_KEY`; without it, it does nothing.

## Search engines (SEO)

- Every public page has its title, description, canonical address, link-preview tags (Open Graph / Twitter) and structured data (schema.org `Person`, `WebSite`, `CollectionPage` with the photos, `ProfilePage`): `components/Seo.js`, `lib/seo.js`.
- The pages read the categories, photos and About text from Supabase **at build time** and write them into the HTML, so search engines see the content without running JavaScript; the browser then loads the current data as before. Changes made in /admin reach the HTML with the next deploy (run **Deploy to GitHub Pages** by hand to refresh it).
- `public/robots.txt` keeps `/admin` and `/quote` out; `scripts/sitemap.js` (runs after `npm run build`) writes `sitemap.xml` with every exported page.
- After the first deploy: add the site in [Google Search Console](https://search.google.com/search-console) (and Bing Webmaster Tools) and submit `https://www.tongkezhou.com/sitemap.xml`.

## Local development

```bash
npm install
```

Settings come from `site.config.js`. To override one locally, create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_KEY=your_publishable_or_anon_key
```

```bash
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

`scripts/prepare-static.js` runs before both and writes `public/quote/config.js` and `public/quote/supabase.js` (generated, git-ignored).

## One-time setup

### 1. Supabase

1. Create a project.
2. SQL Editor: run `supabase/schema.sql`, then run the quote data file (kept outside this repository; never commit it).
   Then run `supabase/photos.sql`, after putting the admin's email in its last section (the account must exist first, see the next step), then `supabase/categories.sql` and `supabase/about.sql`.
3. Authentication → Users → **Add user** → create user, with an email and password, and tick auto-confirm.
4. Give that user access to `/quote` (SQL Editor):

   ```sql
   insert into public.quote_access (user_id, note)
   select id, 'Kenzo' from auth.users where email = 'you@example.com';
   ```

   Remove someone: `delete from public.quote_access where user_id = (select id from auth.users where email = '...');`
5. Authentication → Sign In / Providers: turn **Allow new users to sign up** off. (Strangers who sign up still see nothing, because they are not in `quote_access`, but there is no reason to let them.)
6. Project Settings → API Keys: copy the project URL and the **publishable** key into `site.config.js`. Never put the secret / `service_role` key in the website; it belongs only in the GitHub secret `SUPABASE_SERVICE_ROLE_KEY`.

Add another admin: `insert into public.admin_users (user_id) select id from auth.users where email = '...';`

Updating quote data: edit the rows in Supabase → Table Editor, or re-run an updated data file.

### 2. GitHub

1. Public settings (Supabase URL and publishable key) live in `site.config.js`. To override one without a commit, add a variable of the same name under Settings → Secrets and variables → Actions → **Variables**.
2. Optional, for the nightly Resize photos job: Settings → Secrets and variables → Actions → **Secrets** → `SUPABASE_SERVICE_ROLE_KEY` = the Supabase secret key.
3. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
4. Settings → Pages → Custom domain: `www.tongkezhou.com`, then tick **Enforce HTTPS** once the certificate is ready.

`.github/workflows/supabase-keepalive.yml` queries Supabase twice a week, because free projects pause after a week without activity. It also re-enables itself, because GitHub turns off scheduled jobs after 60 days without commits.

### 3. DNS (at the domain registrar)

| Type | Name | Value |
|---|---|---|
| CNAME | `www` | `kenzotong.github.io` |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

Remove the old Vercel records for the same names.

### 4. Retire Vercel

The site used to run on Vercel from the private repository `Kenzotong/kenzo-website`. Once www.tongkezhou.com is served by GitHub Pages, delete the project in Vercel.

## Folder structure

```
pages/              Next.js pages (index, [category], 404, about, contact → about, admin)
components/         Navbar (left column), PhotoGallery (masonry), CategoryGallery, AboutPage (about + contact)
components/admin/   The photo manager used by /admin
lib/supabase.js     The Supabase client
lib/photos.js       Reads the photo list for the public pages
lib/upload.js       Browser upload + resizing for /admin
lib/imageVariants.js  Names and sizes of the resized copies (shared with the script)
lib/categories.js   Reads the category list for the navigation
lib/about.js        About page content (defaults, read/save)
lib/language.js     English / Chinese switch
public/quote/       The /quote dashboard (plain HTML; data comes from Supabase)
supabase/           Database tables and access rules (schema.sql: /quote, photos.sql: photos + admin, categories.sql: categories, about.sql: About page + files bucket)
scripts/            Build helper and the photo resize job
```

## License

MIT License © 2025 Kezhou TONG.
