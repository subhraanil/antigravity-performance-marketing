---
name: content-publishing-master
description: >-
  Unified content production, humanization, and multi-CMS publishing skill combining SERP-grade article production (SOP v6.3), natural human rewriting (humanizer), Next.js + cPanel static blog publishing, and WordPress REST/UI publishing.
---

# Content & Publishing Master

Draft, humanize, verify, and publish production articles across Next.js/cPanel and WordPress with full sitemap sync and cache purge.

## Included Playbooks & Modules
Read the relevant reference module inside `references/` before executing specialized steps:

- **`content-production-serp-sop`:** Read `references/content-production-serp-sop.md`
- **`humanizer`:** Read `references/humanizer.md`
- **`nextjs-static-blog-publishing`:** Read `references/nextjs-static-blog-publishing.md`
- **`wordpress-blog-publishing-sop`:** Read `references/wordpress-blog-publishing-sop.md`

## Execution Standard
1. Load only the specific `references/<module>.md` needed for the active task to keep context lean.
2. Reuse any bundled `scripts/` inside this skill directory rather than reinventing ad-hoc scripts.
3. Verify outputs (visual QA for decks/UI, primary-source check for research/copy, live DOM check for publishing) before finishing.
