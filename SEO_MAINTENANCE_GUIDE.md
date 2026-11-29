# SEO MAINTENANCE GUIDE — LOVIXA COSMETIC

This guide explains how the LOVIXA team can maintain and update SEO metadata, redirects, and structured data safely through Payload CMS without editing code.

---

## 1. Managing Product SEO (Payload CMS -> Products)

When creating or editing a product (`/admin/collections/products`):
1. **Product Name (`title`)**: Use exact customer-facing product names (e.g., `Rosemary & Methi Dana Shampoo – 200ml`).
2. **URL Slug (`slug`)**: Keep clean lowercase hyphenated slugs (e.g., `lovixa-shampoo`). Avoid changing published slugs without creating a redirect (see Section 5).
3. **Publishing (`isPublished`)**:
   - Checked (`true`): Product appears on `/products`, `/collections/*`, and `/sitemap.xml`.
   - Unchecked (`false`): Automatically excluded from `/products`, `/collections/*`, and `/sitemap.xml`, and returns `404` on `/products/<slug>`.
4. **SKU (`sku`)**: Enter the product SKU in the right sidebar (`SKU`) so `Product` JSON-LD includes accurate inventory metadata.
5. **Pricing & Stock (`price`, `compareAtPrice`, `stock`)**: Entered in **₹ INR**. `Product` structured data automatically derives `InStock` (`stock > 0`) vs `OutOfStock` (`stock === 0`).
6. **Categories (`categories`)**: Assign relevant categories (`Hair Care`, `Shampoo`, `Hair Oil`, `Hair Care Duo`). The first category powers product breadcrumbs and `/collections/<slug>` listings.
7. **Product Images (`images`) & Image ALT Text**: Upload clear product images and fill descriptive `alt` text on every image in Media (`Media` collection or gallery item `alt`).
8. **SEO Tab (`seo.*` and/or `meta.*`)**:
   - **SEO Title (`seo.metaTitle`)**: 50–60 characters, unique per product. Note: if `"LOVIXA"` is already in your title, the storefront omits the duplicate `| LOVIXA COSMETIC` suffix automatically.
   - **Meta Description (`seo.metaDescription`)**: 140–160 characters highlighting natural herbal ingredients, size, and usage without medical/guaranteed hair-growth claims.
   - **Open Graph Image (`seo.ogImage`)**: Optional 1200×630 share image (falls back to the primary product image if left empty).
   - **Canonical URL (`seo.canonicalUrl`)**: Leave blank unless consolidating duplicate variants; defaults to `https://www.lovixacosmetic.com/products/<slug>`.
   - **No Index (`seo.noIndex`)**: Keep unchecked for live products. Check only to hide a live page from search engines and `/sitemap.xml`.

---

## 2. Managing Category / Collection SEO (Payload CMS -> Categories)

Under `/admin/collections/categories`:
- Fill **Name**, **Slug** (`hair-care`, `shampoo`, `hair-oil`, `bundles`), and **Description**.
- Complete `seo.metaTitle`, `seo.metaDescription`, optional `seo.ogImage`, and `seo.canonicalUrl` under the SEO tab.
- Active categories appear on `/collections/<slug>` and `/sitemap.xml`. Keep **Is Active** (`isActive`) enabled for live categories.

---

## 3. Managing Hair Wellness Journal / Blog Posts (Payload CMS -> Blog Posts)

Under `/admin/collections/blog-posts`:
- Set **Status** to `published` when ready for indexing (`draft` / `archived` posts stay out of `/blog` and `/sitemap.xml`).
- Upload a **Featured Image** with descriptive **Image ALT Text** (`Media` alt text).
- Fill **Author Name** (team names like `LOVIXA Botanical Research Team` automatically emit `Organization` author schema; individual names emit `Person` schema).
- Add **Excerpt**, **Published Date**, **Category**, and SEO fields (`metaTitle`, `metaDescription`, `ogImage`, `canonicalUrl`).
- Avoid unverified medical or guaranteed hair-regrowth claims.

---

## 4. Global & Homepage SEO (`SEOSettings` Global)

Under `/admin/globals/seo-settings`:
- **Canonical Base URL**: Keep `https://www.lovixacosmetic.com`.
- **Site Title / Default Meta Description / OG Image**: Controls homepage `<title>`, `<meta name="description">`, and default Open Graph image.
- **Google Site Verification**: Holds your Google Search Console HTML verification `content` token when using HTML-tag verification.
- **Organization & Social Links**: Powers `Organization` JSON-LD on the homepage.

---

## 5. Creating Safe Redirects Before Changing Any URL Slug

Never rename an indexed product, category, or blog slug without creating a redirect:
1. Open `/admin/collections/redirects` (from `@payloadcms/plugin-redirects`).
2. Add **From** (`/products/old-slug`) and **To** (`/products/new-slug`).
3. Verify the old URL redirects cleanly (`301`/`308`) with no redirect chains or loops.

---

## 6. Genuine Customer Reviews Policy

- Approved customer reviews submitted via the verified-buyer review flow (`/api/reviews`) are aggregated into `Product` `aggregateRating` and `Review` JSON-LD automatically.
- **Never** insert synthetic reviews or hardcoded star counts into CMS or code; Google Rich Results guidelines prohibit fake or non-verified product review markup.

---

## 7. Routine Monthly SEO Checklist

- [ ] Check Google Search Console -> **Indexing -> Pages** for unexpected `404` or `Duplicate, Google chose different canonical` warnings.
- [ ] Verify `/sitemap.xml` includes newly published products/posts and excludes drafts.
- [ ] Run Google Rich Results Test after major product or blog template changes.
- [ ] Keep product/blog descriptions helpful, accurate, and free of placeholder text.
