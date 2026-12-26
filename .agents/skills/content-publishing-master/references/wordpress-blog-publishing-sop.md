---
name: wordpress-blog-publishing-sop
description: >-
  Deployment-only runbook for external client WordPress sites via WP REST API or Admin UI (`featured_media > 0`, client authorship, live DOM check). Content & editorial rules live in content-production-sop-v6.md.
---

# Client WordPress Deployment Runbook (REST API / Admin UI)

> **Content & editorial rules live in [content-production-sop-v6.md](file:///C:/Users/test/.gemini/antigravity/scratch/paidmediaworld/docs/content-production-sop-v6.md).**  
> This skill is a deployment-only runbook for external **Client WordPress** sites (apply SOP Sections 3–6 using the client's real author and signed `reports/fact-check-log-<slug>.md` + `reports/scorecard-<slug>.md >= 85/100` before deploying). For Paid Media World static publishing, use [nextjs-static-blog-publishing](file:///C:/Users/test/.gemini/config/skills/nextjs-static-blog-publishing/SKILL.md).

---

## Step 1: Mandatory Featured Image Upload (`featured_media > 0`)
**Never publish a WordPress post without a verified `featured_media` ID (`> 0`).**
1. Stage or create a clean 16:9 hero image (`1200x630` or `1200x675` WebP/PNG/JPG).
2. Upload to `/wp-json/wp/v2/media` with `Content-Disposition: attachment; filename="..."` and descriptive `alt_text` (not repeating the page title).
3. Assert `isinstance(media_id, int) and media_id > 0`.

---

## Step 2: WordPress Deployment

### Method A: Headless REST API (Recommended)
1. Read credentials from `.env` (`WP_URL`, `WP_USERNAME` / `WP_USER`, `WP_APP_PASSWORD`).
2. `POST /wp-json/wp/v2/posts` with `status: "publish"`, verified `featured_media`, categories, tags, real client author ID, and SEO-plugin meta description (`_yoast_wpseo_metadesc` or `rank_math_description`).

### Method B: Browser Admin UI (Fallback)
1. Log into `/wp-admin/` -> **Posts > Add New**.
2. Paste clean semantic HTML/Gutenberg blocks (zero raw Markdown artifacts, explicit image dimensions, descriptive alt text), set Categories, Tags, SEO Meta Description, real Author, and **Featured Image**, then **Publish** and capture the live URL.

---

## Step 3: Live Verification & Discovery
1. Confirm `HTTP 200` on `live_url`, featured `<img>` rendered, zero broken internal/external links, and clean mobile layout.
2. Confirm the post appears in the client XML sitemap (`post-sitemap.xml` / `sitemap_index.xml`), add contextual internal links from existing posts, and request indexing via **Google Search Console URL Inspection** if priority. Do **not** submit articles to the Google Indexing API.
3. Log the URL in `reports/content-review-log.md` for Day 30/60/90 review.
