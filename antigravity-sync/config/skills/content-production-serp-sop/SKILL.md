---
name: content-production-serp-sop
description: >-
  Version: 6.3.0 — 1-page execution checklist for Paid Media World bulk and pillar content (SOP v6.3.0 Automated Quality + Technical Gates). Canonical rulebook: content-production-sop-v6.md.
---

# Content Production & Quality Checklist (v6.3.0)

> **Canonical Rulebook:** [content-production-sop-v6.md](file:///C:/Users/test/.gemini/antigravity/scratch/paidmediaworld/docs/content-production-sop-v6.md)  
> Do not duplicate full rules here. Every rule and reference source lives in `content-production-sop-v6.md`.
> **Honesty Rule:** Never invent `"Reviewed by ..."` claims or fabricate human scorecard files; bulk builds omit review badges automatically and include primary sources + `"How this was made:"` disclosures.

## 1. Pre-Publish Pipeline (Bulk-Compatible, In Order)
1. **Topic & Intent Brief (`Sec. 3.1`)**: Primary query + related GSC/PAA queries, target reader, intent, duplicate/cannibalization check (`sitemap.xml` + GSC), site-fit check.
2. **SERP Gap Analysis (`Sec. 3.2`)**: Inspect top results and define what this post adds above them.
3. **Original-Asset Plan (`Sec. 3.3`)**: Include at least 1 net-new element (real anonymized account/GSC data, tested script/prompt, calculator, or teardown). Label hypothetical scenarios `"Illustrative example"`.
4. **Flexible Blueprint Draft (`Sec. 4`)**: Answer-first opening, clear subheadings, scannable tables/lists, zero word-count quotas or padding, verified `http(s)` primary source citations, FAQs only from real questions (`FAQPage` JSON-LD optional).
5. **Template Build & Escaping (`Sec. 7–8`)**: Build via `pmw_article_template.py` (enforces `featured_image`, non-title `featured_image_alt`, `_esc()` HTML/JSON-LD safety, `<pre>`/`<td>` tag guard, `what_changed` on updates, `en_counterpart_url` on ES posts). Optional signed `fact-check-log-<slug>.md` + `scorecard-<slug>.md` are used only when spot-checking P0/pillar posts.
6. **Automated Verification Gate (`Sec. 7–8`)**: Run `verify_blog_lines.py` (`noDim == 0`, `"Advertisement"`/`"Publicidad"` ad labels, schema `jobTitle` == visible title, `FAQPage` visibility, `"Illustrative"` labels, strict USD on US/global posts, `--check-links` HTTP 200, single-source `.xlsx`/`.pdf`/`.docx`/PNG parity).
7. **Publish & Discovery (`Sec. 8`)**: Deploy via [nextjs-static-blog-publishing](file:///C:/Users/test/.gemini/config/skills/nextjs-static-blog-publishing/SKILL.md) (PMW) or [wordpress-blog-publishing-sop](file:///C:/Users/test/.gemini/config/skills/wordpress-blog-publishing-sop/SKILL.md) (client WP). Run live `verify_blog_lines.py --url "LIVE_URL" --check-dom --forbid-inr --check-links --check-sitemap`, purge Cloudflare if stale `HIT`, sync `sitemap.xml`, and use **Search Console URL Inspection > Request Indexing** (**never** Google Indexing API for blogs).
8. **30/60/90-Day Review (`Sec. 9`)**: Classify posts (`Win` / `Near-miss` / `Weak` / `Cannibalizing`) and log actions in [content-review-log.md](file:///C:/Users/test/Videos/Personal/reports/content-review-log.md).
