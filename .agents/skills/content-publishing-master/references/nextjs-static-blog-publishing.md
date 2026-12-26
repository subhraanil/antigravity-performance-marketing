---
name: nextjs-static-blog-publishing
description: >-
  Publish, verify, sync sitemaps, and purge Cloudflare cache for static Next.js + cPanel articles on Paid Media World (`paidmediaworld.com`).
---

# Paid Media World: Next.js Static + cPanel Publishing SOP

> **Editorial Standard:** Follow [content-production-sop-v6.md](file:///C:/Users/test/.gemini/antigravity/scratch/paidmediaworld/docs/content-production-sop-v6.md) (v6.3.0 automated quality + technical gates). Signed `reports/fact-check-log-<slug>.md` + `reports/scorecard-<slug>.md` are **optional** for pillar/P0 spot-checks; bulk articles build directly without manual file sign-offs, omit unverified `"Reviewed by"` badges, and have zero word-count or 11-section quotas.

## Scope
Applies strictly to **Paid Media World** (`https://paidmediaworld.com`), a static Next.js build + standalone HTML publisher on cPanel behind Cloudflare. For external **Client WordPress** sites, use [wordpress-blog-publishing-sop](file:///C:/Users/test/.gemini/config/skills/wordpress-blog-publishing-sop/SKILL.md).

---

## Step-by-Step Deployment

### 1. Build Canonical HTML (v6.3 Automated + Optional Spot-Check Gates)
`build_pmw_article_html` enforces `featured_image`, descriptive non-title `featured_image_alt`, escaping, lowercase `hreflang`, and `what_changed` (on updates). If optional signed `reports/scorecard-<slug>.md` + `fact-check-log-<slug>.md` exist (or `require_signed_review=True`), it validates them and prints `Reviewed by`; otherwise it cleanly omits review badges:

```python
from pmw_article_template import build_pmw_article_html

html = build_pmw_article_html(
    title, slug, primary_kw, category, description, read_time, publish_date, body,
    featured_image="/uploads/2026/12/cost-cap-vs-bid-cap.jpg",
    featured_image_alt="Meta Ads Manager showing cost cap and bid cap settings side by side",
    es_counterpart_url="https://paidmediaworld.com/es/meta-ads-cost-cap-vs-bid-cap-estrategia-escala/",
)
```

- `en_counterpart_url` is **required** when `lang="es"`.
- For `lang="en"`, pass `es_counterpart_url` whenever a Spanish version exists so reciprocal `hreflang` links emit.
- `what_changed` is **required** whenever `updated_date` is supplied; use `ai_assisted=False` if no AI drafting tool helped.

### 2. Local Technical Pre-Flight Gate (`Sec. 7`)
```powershell
$env:PYTHONIOENCODING="utf-8"
python C:\Users\test\Videos\Personal\scripts\verify_blog_lines.py --file "PATH_TO_HTML" --forbid-inr
```
Verify:
- `integrity_issues=0`: escaped `<pre>` and `<td>`/`<th>` HTML tags, `noDim == 0` + non-title `alt` on every `<img>`, clean JS in `#pmw-adsense-deferred`, `"Advertisement"`/`"Publicidad"` ad labels, JSON-LD `author.jobTitle` == visible title, `"How this was made:"`, `Published:`/`Updated:` + `What changed:`, canonical/hreflang parity, `"Illustrative"` labels on hypothetical scenarios, zero INR tokens on US/global posts.
- Word count is logged as `[INFO]` only — never a pass/fail gate.

### 3. Upload & Sync Blog Index + Sitemap
Upload `index.html` to `public_html/paidmediaworld/<slug>/index.html` (or `/es/<slug>/index.html`) via cPanel `Fileman/upload_files`, or use `deploy_to_cpanel(..., auto_sync_blog=True)` which runs:
- `scripts/update_blog_index.py` (`/blog/` and `/es/blog/`)
- `scripts/sync_sitemap.py` (`sitemap.xml`)

> **Important:** After any Next.js `npm run deploy:diff` in `C:\Users\test\.gemini\antigravity\scratch\paidmediaworld`, always re-run `python C:\Users\test\Videos\Personal\scripts\sync_sitemap.py` so standalone cPanel posts stay in `sitemap.xml`.

### 4. Live DOM, Links, Sitemap & Edge Cache Verification
```powershell
python C:\Users\test\Videos\Personal\scripts\verify_blog_lines.py --url "https://paidmediaworld.com/<slug>/" --check-dom --forbid-inr --check-links --check-sitemap
```
Add `--check-hreflang` for posts with a language counterpart. Confirm `HTTP 200` on page + article images/links, `footerVisibleHeight > 0`, `sitemap.xml` presence, and inspect the printed `cf-cache-status` header (purge Cloudflare if updating an existing cached URL).

### 5. Search Discovery (No Blog Indexing API Misuse)
- **Primary:** Updated `sitemap.xml` + contextual internal links + **Google Search Console > URL Inspection > Request Indexing**.
- **Bing / Yandex:** Optional `IndexNow` ping.
- **Never call `submit_indexing.py` on articles/guides:** Google Indexing API supports `JobPosting` and `BroadcastEvent` (`VideoObject`) structured data only.
