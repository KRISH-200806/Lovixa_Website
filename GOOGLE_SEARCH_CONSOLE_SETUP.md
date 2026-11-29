# GOOGLE SEARCH CONSOLE SETUP GUIDE — LOVIXA COSMETIC

**Canonical Property URL:** `https://www.lovixacosmetic.com`  
**Sitemap URL:** `https://www.lovixacosmetic.com/sitemap.xml`  
**Robots URL:** `https://www.lovixacosmetic.com/robots.txt`

> [!IMPORTANT]
> No fake verification token was added to the codebase, and no DNS records were modified. Complete the manual verification steps below using your live domain DNS panel or Payload CMS Admin.

---

## Step 1: Pre-Flight Production Environment Check

Before adding the property to Google Search Console, verify your Vercel production environment variables:
1. Ensure `NEXT_PUBLIC_SERVER_URL=https://www.lovixacosmetic.com` (and optionally `NEXT_PUBLIC_SITE_URL=https://www.lovixacosmetic.com`) is set in Vercel Production Environment Variables.
2. Confirm your primary Vercel domain is `www.lovixacosmetic.com`, and apex `lovixacosmetic.com` permanently redirects (`301`/`308`) to `https://www.lovixacosmetic.com`.
3. Verify live endpoints return HTTP `200`:
   - `https://www.lovixacosmetic.com/`
   - `https://www.lovixacosmetic.com/robots.txt`
   - `https://www.lovixacosmetic.com/sitemap.xml`

---

## Step 2: Add & Verify Property in Google Search Console

1. Sign in to [Google Search Console](https://search.google.com/search-console).
2. Click **Add property**.

### Option A — Domain Property (Recommended, covers all subdomains & protocols)
1. Choose **Domain** and enter `lovixacosmetic.com`.
2. Copy the **TXT record** provided by Google (`google-site-verification=...`).
3. Log in to your DNS provider (Cloudflare / registrar managing `lovixacosmetic.com`):
   - **Type:** `TXT`
   - **Name / Host:** `@`
   - **Content / Value:** paste the exact `google-site-verification=...` string from Google
   - **TTL:** Auto or 300s
4. Wait 5–15 minutes for DNS propagation, then click **Verify** in Google Search Console.

### Option B — URL-Prefix Property via Payload CMS (`SEOSettings`)
1. Choose **URL prefix** and enter `https://www.lovixacosmetic.com/`.
2. Expand **HTML tag** and copy ONLY the `content` attribute value (e.g., `abc123...`, not the whole `<meta>` tag).
3. Open Payload CMS Admin (`/admin`) -> **Globals** -> **SEO Settings** -> **Google Search Console Verification Code**.
4. Paste the token and click **Save** (this automatically populates `<meta name="google-site-verification" ... />` via `verification.google` in Next.js metadata).
5. Return to Google Search Console and click **Verify**.

---

## Step 3: Submit Your Sitemap

1. In Google Search Console, open **Indexing** -> **Sitemaps**.
2. Under **Add a new sitemap**, enter:
   ```text
   sitemap.xml
   ```
3. Click **Submit** and confirm Status becomes **Success** and Discovered URLs match your live products, categories, blogs, and pages.

---

## Step 4: Inspect Key URLs & Validate Live Output

Use the **URL Inspection** bar in Google Search Console for:
- `https://www.lovixacosmetic.com/`
- `https://www.lovixacosmetic.com/products`
- `https://www.lovixacosmetic.com/products/lovixa-shampoo`
- `https://www.lovixacosmetic.com/products/lovixa-hair-oil`
- `https://www.lovixacosmetic.com/products/lovixa-hair-care-duo`
- `https://www.lovixacosmetic.com/collections/hair-care`
- `https://www.lovixacosmetic.com/blog`

Confirm for each:
- **User-declared canonical** matches **Google-selected canonical** (`https://www.lovixacosmetic.com/...`).
- **Page indexing** says *Page can be indexed* (not blocked by `robots.txt` or `noindex`).
- Test live pages in:
  - Google Rich Results Test (`https://search.google.com/test/rich-results`) for `Product`, `BreadcrumbList`, `FAQPage`, `Organization`, and `BlogPosting` schemas.
  - Schema Markup Validator (`https://validator.schema.org/`).
  - PageSpeed Insights (`https://pagespeed.web.dev/`) for mobile & desktop Core Web Vitals (`LCP`, `INP`, `CLS`).

---

## Step 5: Verify Private Routes Remain Excluded

In **URL Inspection** (or live browser `curl -I`), confirm these routes carry `noindex, nofollow` and/or are blocked in `robots.txt`:
- `/cart`, `/checkout`, `/checkout/success`, `/account`, `/login`, `/register`, `/wishlist`, `/admin`, `/setup`, `/seo-report/*`.
