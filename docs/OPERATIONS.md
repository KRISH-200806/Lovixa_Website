# LOVIXA COSMETIC — Operations, Security & Deployment Runbook

> Last updated: 2026-12-16

## 1. Environment Variables Reference

Copy `.env.example` to `.env` (or configure in hosting environment). **Never commit real secrets.**

### Core & Database (Required in Production)
- `MONGODB_URI` — MongoDB Atlas SRV connection string (`mongodb+srv://...`)
- `PAYLOAD_SECRET` — Strong 32+ character cryptographic signing secret (app fails fast in production if missing or placeholder)
- `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_APP_URL` — Canonical public origin (`https://www.lovixacosmetic.com`)
- `REVALIDATE_SECRET` — Dedicated 32-byte hex secret for `/api/revalidate` and detailed `/api/health`
- `SETUP_SECRET` — Dedicated 32-byte hex secret protecting admin backup/ops endpoints alongside role checks

### Media Storage (Cloudflare R2 via S3 Adapter)
- `R2_BUCKET` — Bucket name (`lovixa`)
- `R2_ENDPOINT` — S3-compatible R2 endpoint (`https://<account-id>.r2.cloudflarestorage.com`)
- `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` — R2 API tokens
- `R2_REGION` — `auto`
- `R2_PUBLIC_URL` (optional) — Custom CDN origin (`https://cdn.lovixacosmetic.com`); when unset, media serves via `/media/[...path]` proxy with `next/image` optimization support

### Checkout & Communications
- `WHATSAPP_NUMBER` / `NEXT_PUBLIC_WHATSAPP_NUMBER` — Official WhatsApp order concierge number (international digits without `+`)
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` (optional) — Signature verification & idempotent webhook handler (`crypto.timingSafeEqual`)
- `RESEND_API_KEY` or SMTP vars (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) — Transactional password-reset OTP & notification emails

### Monitoring, Privacy & Search Console (Optional)
- `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` — Enables `@sentry/nextjs` exception capture in `global-error.tsx` and `(store)/error.tsx`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_META_PIXEL_ID` — Gated behind explicit user Accept consent (DPDP Act)
- `NEXT_PUBLIC_REQUIRE_COOKIE_CONSENT` — Defaults to enabled (`!== 'false'`) for India DPDP Act 2023 compliance
- `ENABLE_BACKUP_RESTORE` — Set `'true'` ONLY during controlled admin dashboard restore windows; keep `'false'` in routine production

---

## 2. Backup & Restore Runbook

### Pre-Change Snapshot (Recommended Before Migrations or Schema Updates)
```bash
pnpm run backup
```
Creates a timestamped JSON snapshot of every MongoDB collection & global in `backups/snapshot-<timestamp>/`. Keep snapshots encrypted/offsite before retention cleanup.

### Restore From Snapshot
1. **CLI Restore (preferred during maintenance window):**
   ```bash
   pnpm run restore
   ```
   Follow the interactive snapshot selection prompt, or restore individual collections carefully.
2. **Admin Backup Manager UI:**
   Set `ENABLE_BACKUP_RESTORE=true` temporarily -> sign in as `admin` -> perform backup/restore -> immediately revert `ENABLE_BACKUP_RESTORE=false`.

---

## 3. MongoDB Atlas Index Rollout

Query performance indexes (`index: true` on `Products.isPublished`, `Pages.isPublished`, `BlogPosts.status`/`isPublished`, `Reviews.product`/`status`, `Orders.customerEmail`/`orderStatus`, `FormSubmissions.status`) are ensured automatically by Payload's Mongoose adapter on server boot (`ensureIndexes`).
- **Timing note:** Creating indexes on existing empty/small collections takes < 2s. If the collection later grows past 100k documents, create new indexes in Atlas UI with `{ background: true }` during off-peak hours before deploying schema changes.

---

## 4. Health Check & Monitoring

### `/api/health`
- **Public request:** Returns `{ status: 'ok', timestamp }` (`200 OK`) — safe for UptimeRobot / BetterStack / Cloudflare health checks without exposing database, R2, email, or environment metadata.
- **Authenticated telemetry:** Pass header `x-health-secret: <SETUP_SECRET or REVALIDATE_SECRET>` OR sign in as Payload `admin` to receive full database latency and R2/Email readiness checks.

### Error Tracking (Sentry)
- Both `src/app/global-error.tsx` and `src/app/(store)/error.tsx` dynamically capture unhandled runtime exceptions when `NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_DSN` is set (zero client bundle impact when unset).

---

## 5. Rate Limiting & Serverless Note

`src/lib/rateLimit.ts` uses an in-memory fixed/sliding window map per Node instance.
- **Single-instance Node / VPS (`next start`):** Works immediately across login, register, password-reset OTP (`send-otp`, `verify-otp`, `reset-password`), coupon validation, reviews, contact form, and newsletter.
- **Multi-instance Serverless (Vercel Functions / AWS Lambda):** Memory is not shared across warm lambdas. Configure **Cloudflare WAF Rate Limiting Rules** in front of `/api/auth/*`, `/api/checkout`, `/api/coupons/validate`, `/api/newsletter`, OR replace `src/lib/rateLimit.ts` backing store with **Upstash Redis (`@upstash/ratelimit`)**.

---

## 6. India DPDP Act 2023 Cookie & Consent Compliance

- Non-essential trackers (`Google Analytics GA4` and `Meta Pixel`) are **blocked on SSR and initial hydration** inside `src/components/consent/ConsentBannerAndScripts.tsx`.
- Trackers load (`strategy="lazyOnload"`) ONLY after the visitor explicitly clicks **Accept** in the floating banner (stored under `localStorage['cookie-consent']`).
- Clicking **Reject** remembers `'denied'` and suppresses all optional analytics scripts with zero layout shift (CLS).
- Cart state uses browser `localStorage` and session cookies strictly necessary for storefront functionality.

---

## 7. Security Headers & CSP

Configured in `next.config.mjs`:
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN`, `Strict-Transport-Security`.
- `Content-Security-Policy-Report-Only` is currently active. Before switching to enforcing `Content-Security-Policy`, inspect browser console / telemetry for 48–72 hours across Payload `/admin`, checkout, Google Maps facade, GA4, Meta Pixel, and R2 media URLs to confirm zero false-positive violations.

---

## 8. Pre-Deployment Checklist & Rollback Plan

### Pre-Deploy Verification
1. Back up production MongoDB: `pnpm run backup`.
2. Verify env vars (`PAYLOAD_SECRET`, `MONGODB_URI`, `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET`, `R2_*`, `WHATSAPP_NUMBER`).
3. Run quality gates cleanly on CI / staging:
   - `pnpm exec tsc --noEmit`
   - `pnpm run lint`
   - `pnpm test`
   - `pnpm build`
4. Verify `/api/health` returns `200`, `/api/products` hides unpublished items, `/api/coupons` returns `401`/`403` to anonymous callers, and `GET /sitemap.xml` + `GET /llms.txt` contain only published indexable URLs.

### Rollback Plan
1. Re-deploy the previous known-good Git tag / Vercel deployment / container image.
2. If any DB migration ran and needs reversal, restore the pre-deploy `backups/snapshot-<timestamp>/` via `pnpm run restore`.
3. Trigger cache purge via `GET /api/revalidate?all=1&secret=$REVALIDATE_SECRET`.
