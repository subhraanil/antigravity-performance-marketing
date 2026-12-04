---
name: wordpress-blog-publishing-sop
description: >-
  End-to-end SOP to research, outline, write, format, publish via WordPress REST API or Admin UI, and immediately submit articles for Google Search Console indexing across Paid Media World and client sites.
---

# Automated WordPress Blog Publishing & Indexing SOP

## Overview
A production standard operating procedure to research, outline, write, format, publish via the WordPress REST API (or Admin UI fallback), verify featured images & DOM formatting, and submit new articles for immediate Google Search Console indexing.

---

## Trigger Conditions
- Weekly content publishing schedule.
- High-priority trending keyword or industry breaking news ("Information Gain" opportunity).
- Pillar-and-spoke topical cluster expansion.

---

## Step-by-Step SOP

### Step 1: Trending Research & Topic Discovery
1. **Source Discovery**: Audit recent posts and trending topics from industry RSS feeds and authoritative blogs:
   - Google Search Central Blog (`https://blog.google/rss/`)
   - Search Engine Land (`https://searchengineland.com/feed/`)
   - Search Engine Journal (`https://www.searchenginejournal.com/feed/`)
   - Ahrefs Blog (`https://ahrefs.com/blog/feed/`)
2. **Information Gain Filter**: Propose 3–5 expert topic angles that add original data, fresh commentary, or proprietary workflows not already saturated in the SERP.
3. **Keyword Selection**: Pair each concept with 1 primary intent keyword and 3–5 semantic secondary keywords.

---

### Step 2: Content Architecture & Formatting Validation
1. **Structure & Formatting Requirements**:
   - **Catchy, Keyword-Rich Title**: H1 containing the primary keyword.
   - **Meta Description**: 150–160 characters, high-CTR hook with primary keyword.
   - **Word Count**: Comprehensive long-form (1,200–2,500+ words) tailored to search intent.
   - **Heading Hierarchy**: Semantic H2/H3 tags with direct answers placed in first 50 words under each H2.
   - **Key Takeaways Box**: Placed directly after the introduction.
   - **Comparison Table / Steps**: At least one clean HTML `<table>` or ordered checklist.
   - **Call-to-Action (CTA)**: Contextual hyperlinked CTA pointing to contact or lead capture page.
   - **Taxonomy**: 1–2 primary Categories and 5–8 relevant Tags.
2. **Pre-Publish Formatting Gate**:
   - Ensure zero raw Markdown artifacts (`**bold**`, `### `) or hard line wraps (`\n`) inside `<p>`, `<li>`, `<td>`, `<h2>`, or `<h3>` tags (`python scripts/verify_blog_lines.py`).

---

### Step 3: Mandatory Featured Image Generation & Upload
**Never publish a post without a verified `featured_media` ID (`> 0`).**
1. Generate or stage a clean 16:9 header image (`1200x675` or `1200x630` WebP/PNG).
2. Upload to `/wp-json/wp/v2/media` with `Content-Disposition: attachment; filename="..."` and descriptive `alt_text`.
3. Capture the returned `media_id` and assert `isinstance(media_id, int) and media_id > 0`.

---

### Step 4: WordPress Publishing

#### Method A: Headless REST API (Recommended)
1. Read target credentials from `.env` (`WP_URL`, `WP_USER`, `WP_APP_PASSWORD`).
2. Post article with verified `featured_media`:
   ```python
   import requests

   headers = {'Content-Type': 'application/json'}
   payload = {
       'title': article_title,
       'content': html_body,
       'status': 'publish',
       'featured_media': media_id,
       'categories': [category_id],
       'tags': tag_ids,
       'meta': {'_yoast_wpseo_metadesc': meta_description}
   }
   res = requests.post(f"{wp_url}/wp-json/wp/v2/posts", json=payload, auth=(wp_user, wp_app_pass), headers=headers)
   live_url = res.json().get('link')
   ```

#### Method B: Browser Admin UI (Fallback)
1. Navigate to `/wp-admin/` and authenticate.
2. Go to **Posts > Add New**, inject Title, clean HTML/Gutenberg blocks, Categories, Tags, Meta Description, and **Featured Image**.
3. Click **Publish** and capture the live permalink URL.

---

### Step 5: Post-Publish Verification & Instant Indexing
1. **Live DOM & Media Check**: Fetch `live_url` and confirm HTTP 200, `<img` featured image present, and clean semantic `<p>`/`<h2>` HTML without raw markdown tokens.
2. **Instant Indexing Submission**:
   ```powershell
   python scripts/submit_indexing.py --url "LIVE_POST_URL"
   ```
3. **Social Syndication**: Queue snippet for LinkedIn lead generation and newsletter syndication.
