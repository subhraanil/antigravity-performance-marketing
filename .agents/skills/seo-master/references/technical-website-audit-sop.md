---
name: technical-website-audit-sop
description: >-
  Standard Operating Procedure (SOP) | TechnoExponent Digital Marketing & SEO Practice
---

# Comprehensive Technical SEO & Website Audit SOP
**Standard Operating Procedure (SOP) | TechnoExponent Digital Marketing & SEO Practice**  
*Version 3.0 | Verified, Scope-Controlled Framework for Evidence-Based Website Audits*

---

## 1. Executive Overview & Purpose

This standard operating procedure operationalizes an evidence-based, field-verified Technical SEO and Conversion Audit protocol for WordPress/Elementor, Shopify, Webflow, and modern JavaScript frameworks (Next.js, Nuxt, SvelteKit, React). Every client audit must be:
- **Strictly Verified & Non-Fabricated:** Every finding names the exact URL(s), observed HTTP/DOM/CSS/PSI output, verified status, business impact, and severity. Never place crawl stats under an `"Off-Page DA"` label; state explicitly *"Not verified (requires Ahrefs/Semrush & GSC access)"* whenever paid off-page APIs are absent.
- **Mathematically & Scope-Consistent:** Scorecard weights must sum exactly (`sum(category_scores) == health_score`), and any projected exit ceiling must account for categories capped by excluded scopes (e.g., UI/UX capped if redesign is out of scope; Content capped if copywriting is excluded; shared hosting/server-header limits noted explicitly).
- **Client-Ready & Clean ("Issues-Only"):** Use plain executive severity labels (**Critical**, **High**, **Mixed**, **Low**)—never internal engineering tier codes (`P0`, `P1`, `P2`, `"Tier"`)—and never dump raw code or internal agency working filenames (`01_url_inventory.csv`, etc.) into the client-facing Audit Report unless requested.
- **Dual Deliverable Formats:** Compiled into presentation-grade **PDF** (Playwright headless Chromium) and editable **DOCX** reports with verified page parity and zero stale numbers.

```mermaid
flowchart TD
    A["Phase 1: Full Discovery & Dual-Sitemap Audit\n(robots.txt saved, ALL sitemaps, REST APIs, canonical host)"] --> B["Phase 2: Complete Per-Page Extraction & Provenance\n(100% SF/crawl + sitemap parity, H1-H6, nofollow, #, dims, CSS 404s)"]
    B --> C["Phase 3: Stack, Plugins & JS Hydration Audit\n(Apache/LiteSpeed/Nginx, AWSM/Yoast/CF7/Newsletter deps, SSR vs JS)"]
    C --> D["Phase 4: Privacy/Consent, Security & Host Governance\n(Consent Mode v2, CASL, HSTS scope, CSP Report-Only, subdomain checks)"]
    D --> E["Phase 5: Multi-Run PSI (3-Run Min/Med/Max) & Visual UX\n(3-run lab medians, CrUX check, LCP element ID, hero CTA & widget overlaps)"]
    E --> F["Phase 6: Single-Graph Schema, Locale & AI Policy (GEO/AEO)\n(Yoast php filters, sameAs vs subjectOf, hasMap, Search vs Training bots)"]
    F --> G["Phase 7: Report Generation & Automated QA Gate\n(DOCX + PDF + zero P0/P1/P2 jargon + math & placeholder verification)"]
```

---

## 2. Core Reporting Standard: The "Issues-Only" Executive Report

To maximize executive clarity and avoid dev/scope confusion, all standalone client audit reports follow these non-negotiable standards:

### 2.1 Severity Labeling & Anti-Inflation Standard
- Use plain severity labels only: **Critical**, **High**, **Mixed**, **Low**. Never output engineering triage labels (`P0`, `P1`, `P2`, `"Tier"`, `"tiered"`).
- Avoid labeling 9 of 10 categories "Critical". Reserve **Critical** for active indexing failures, missing/dead core templates, broken primary navigation (`#` footer links), live 404 staging assets, or failing Core Web Vitals. Put missing optional image `title` tooltips and modern-browser `target="_blank"` `noopener` hardening strictly under **Low**.

### 2.2 Scope & Audience Boundary Rules (Zero Clutter)
- **No Unrequested Implementation Code:** Never paste raw PHP filters, `.htaccess` snippets, or JSX into an executive client Audit Report.
- **No Internal Working-File Clutter in the Audit Report:** Do not print a table of internal engineering CSV/JSON filenames (`01_url_inventory.csv`, `03_issues_log.csv`, etc.) inside a standalone client-facing Audit PDF unless the client requested a technical handoff manifest there; keep companion blueprints mapped inside the Strategy/SOW or internal audit folder. Keep `"Scope of Improvement"` in the Audit Report focused on high-level SEO & AI pillars rather than low-level DevOps/analytics implementation tasks when the engagement separates them.
- **Each Issue Entry Includes:** `Title`, `Severity` (`Critical` / `High` / `Mixed` / `Low`), `Affected URL(s) / Scope`, and `Observed Defect & Impact`.

### 2.3 Timeline, Calendar Day & Post-Handover Math
- Always use a single consistent day unit (**calendar days** preferred: e.g., `Week 1: Days 1–7`, `Weeks 2–3: Days 8–21`, `Weeks 4–7: Days 22–49`, `Weeks 8–10: Days 50–70`). Never mix business days (`Days 1–5`) with calendar-day phases.
- Clearly distinguish **Handover Day** (e.g., Day 70), **Post-Handover Support Window** (e.g., 30 days to ~Day 100), and **Post-Handover KPI Review** (e.g., 90 days *after handover* = ~Day 160, never mislabeled as `"Day 90"` from start!).

---

## 3. The 10-Phase Technical Audit Protocol (Hardened)

### Phase 1: Discovery, `robots.txt` & Dual-Sitemap Governance
1. **`robots.txt` Probing (MANDATORY LIVE CAPTURE):** Fetch `https://domain.com/robots.txt` verbatim (with `allow_redirects=False`). Record HTTP status, all `User-agent`, `Allow`, `Disallow`, `Sitemap:` directives, whether CSS/JS/uploads are blocked, whether a retired static sitemap is referenced, and exact bot rules (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Google-Extended`). Never leave a placeholder `[paste robots.txt here]`.
2. **Exhaustive Sitemap Discovery (NEVER STOP ON FIRST HIT):** Probe **all** of `/sitemap.xml`, `/sitemap_index.xml`, `/wp-sitemap.xml`, and sub-sitemaps *without breaking on the first 200 response*. Catch dual conflicting sitemaps (e.g., an outdated static `/sitemap.xml` containing 404 URLs alongside Yoast's `/sitemap_index.xml`). Log exact URL counts per sub-sitemap (`posts`, `pages`, custom post types, builder templates like `elementor-hf`, `uncategorized`, job/product taxonomies).
3. **Exact Sitemap Clean-Target Formula:** Verify math explicitly (e.g., `99 total -> 27 core [19 pages + 8 posts] + N active jobs [+ /jobs/ archive if N >= 1]`). Account for `N = 0` active items explicitly.
4. **CMS, Stack, REST API & Host Probes:** Inspect actual HTTP response headers (`Server`, `X-Powered-By`, `CF-Ray`, `X-Cache`, `Cache-Control`), WP REST API (`/wp-json/wp/v2/pages`, custom post types), and sensitive exposures (`/.env`, `/.git/config`). Never recommend `LiteSpeed Cache` on Apache or Nginx servers.
5. **Canonical Host Check (`www` vs non-`www`):** Compare client brief/RFP URL against live `http://` -> `https://` -> canonical 301 chains. Flag discrepancies for GSC verification + client sign-off before editing DNS or `.htaccess`.

### Phase 2: Complete Per-Page Extraction & Screaming Frog Parity
1. **Crawl Mode Disclosure:** Always state whether Screaming Frog / automated crawl ran in **HTTP/HTML (non-JS) mode** or **JavaScript-rendered mode**, and schedule JS rendering / GSC URL Inspection when carousels, sliders, or SPA hydration drive CLS/rendering.
2. **100% CSV Row Parity (`01_url_inventory.csv` & `02_page_data.csv`):**
   - `01_url_inventory.csv` MUST include **every** URL across all discovered sitemaps PLUS **every** crawled URL (tagging `Yoast/Static Sitemap`, `Screaming Frog Crawl`, or `Orphan/Unlinked`). Never drop unlinked sitemap-only URLs or use shortened sample slices.
   - `02_page_data.csv` MUST include **every** crawled HTML row with: URL, HTTP Status, Indexability, Title + length + pixel width, Meta Description + length, `H1` count & text, `H2` count & first H2, Word Count, Flesch Readability, Crawl Depth, Canonical, Meta Robots, **Internal `rel="nofollow"` count**, and **dead `#` link count**.
3. **CSS Asset 404 & Inline Style Scan:** Inspect active child-theme stylesheets (`style.css`) and Elementor post CSS for hardcoded staging paths (`/staging/`, `/child-theme/wp-content/...`) causing 404s, and count global `text-transform: capitalize` rules forcing Title Case on body paragraphs.

### Phase 3: Remediation Conflict & Custom Post Type Verification
1. **Verify Native Plugin Schema Before Recommending Custom Markup:** Check whether job/product/SEO plugins (`AWSM WP Job Openings`, WooCommerce, Yoast SEO) *already* emit `JobPosting`, `Article`, or `BreadcrumbList` JSON-LD before flagging them missing. Inspect for missing required/recommended properties (`validThrough`, pricing, availability).
2. **Expired Time-Sensitive Listings (`410` vs `301` vs `noindex`):** Never bulk-`301` expired jobs/products to a generic hub/listing page (Google classifies bulk off-topic redirects to a parent archive as **Soft 404s**). Recommend **HTTP `410 Gone`** (or a dedicated "Position Closed" state) for expired listings, reserving `301` strictly for true 1:1 replacements. If active count `N = 0`, `noindex` the empty archive.
3. **Orphan Stubs & Duplicate URLs (GSC-First Rule):** Never blindly unpublish live orphan stubs (risks creating sudden 404s if already indexed), and never recommend `301`-redirecting a duplicate URL into a stub that is simultaneously being `noindex`ed. Mandate: *Check GSC indexation first -> apply `noindex, follow` + exclude from sitemaps -> defer `301` until the final replacement page launches.*

### Phase 4: Privacy, Consent Mode v2, Security & Script Dependency Checks
1. **Consent & Marketing Compliance Audit:** Inspect live network requests / DOM for GA4 (`google-analytics.com/g/collect`), Google Site Kit, GTM, or newsletter forms (`Email Subscribers`, Mailchimp, etc.). If GA4/marketing events fire with **zero cookie banner / Consent Mode v2**, flag DPDP (India), PIPEDA/CASL (Canada), or GDPR compliance gaps cleanly (and note legal review boundaries).
2. **Non-Form Script Dependency Check:** Before advising dequeuing global reCAPTCHA or JS assets on non-contact pages, verify whether footer newsletter forms or global popups depend on them.
3. **Safe Security Header Rollout:** Verify missing headers server-wide across both HTML documents and static assets. Always advise rolling out `Strict-Transport-Security` with a **short `max-age`** and **no `includeSubDomains` or `preload`** until sister domains/subdomains are verified; roll out `Content-Security-Policy` in **`Report-Only`** mode first on WordPress/Elementor sites due to inline scripts. Note host-level `Server`/`PHP` header suppression dependencies.

### Phase 5: Multi-Run PageSpeed Insights (PSI) & Visual UX Inspection
1. **3-Run PSI Protocol (Min / Median / Max):** Run authenticated PageSpeed Insights v5 API **3 times** per measured URL/device (e.g., Home Mobile, Home Desktop, Primary Service(s)). Record every run (`Run 1`, `Run 2`, `Run 3`) plus `Min`, `Median`, and `Max` in a dedicated run log (`09_psi_run_log.csv`). Report the **Median + Observed Range** (e.g., `LCP 6.6s [range 6.6–13.8s]`). Never quote a single volatile run as steady state.
2. **CrUX Check & Re-Scoring Rule:** Record `loadingExperience` CrUX status (state explicitly when `CrUX_keys: []` due to insufficient Chrome traffic). Define re-scoring upfront: same URLs, same 3-run PSI median, lab data; an improvement counts when the new median falls outside the baseline's run-to-run range.
3. **Visual DOM Inspection:** Check desktop (`1440px`) and mobile (`390px`) screenshots/DOM for floating widget collisions (e.g., dark box overlapping WhatsApp CTA), hero CTA routing mistakes, counters frozen at `0`, and image `width`/`height` omissions causing CLS. Note whether filenames can only be fixed on *new uploads* to avoid breaking production asset links.

### Phase 6: Single-Graph Schema, Locale & AI Search Policy (AEO/GEO)
1. **Single `@graph` Rule (Zero Parallel Scripts):** On Yoast SEO / RankMath sites, NEVER inject a second standalone JSON-LD `<script>` block beside Yoast—this creates split `Organization` / `WebSite` nodes. Extend Yoast's native `@graph` via PHP filters (`wpseo_schema_graph_pieces`, `wpseo_schema_organization`). Disable duplicate builder toggles (such as Elementor Accordion's native FAQ schema toggle) so a single documented source drives one `FAQPage` node.
2. **Accurate Schema Semantics:**
   - `sameAs`: Official entity identity & social profiles ONLY (LinkedIn, X, Facebook, Instagram, YouTube, Wikidata, Crunchbase)—never `share.google` short links and never third-party press articles.
   - `subjectOf` / `mentions`: Verified live HTTP-200 press articles / editorial coverage.
   - `hasMap`: Canonical Google Maps URL resolved from each verified GBP (`ProfessionalService` / `LocalBusiness` for multi-office businesses when paid Local SEO plugins aren't used).
   - `FAQPage`: Position for AEO/GEO and structured Q&A clarity—never promise Google FAQ rich results for commercial B2B sites (Google restricts those to authoritative government/health sites).
3. **Locale Precision (e.g., India `en-IN`):** Remember WordPress lacks an `en-IN` core site-language setting (defaults to `en-US`). Specify implementing `en-IN` via `language_attributes` (`<html lang>`), Yoast `wpseo_locale` (`og:locale`), and schema `inLanguage` filters. Defer `hreflang` (`en-IN` / `en-CA` / `x-default`) until destination international pages actually exist with real content (and settle URL convention like `/ca/` early).
4. **AI Search Strategy (`Week 1 Policy Decision`):** Separate **AI Search Bots** (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`), **AI Training Bots** (`GPTBot`, `ClaudeBot`, `Google-Extended` — affects Gemini training only, not Search/AI Overviews), and **User-Triggered Fetchers** (`ChatGPT-User`, `Claude-User`). Present this as an explicit **Week 1 Client Policy Decision** (and remember Cloudflare AI-bot settings override `robots.txt`). Include **Bing Webmaster Tools** setup for ChatGPT Search/Copilot coverage, and rank `/llms.txt` strictly as low-priority hygiene below content structure and schema (disclose that no major AI engine confirms reading it).

---

## 4. Automated Tooling & Scripts Reference

- **Crawl & Full Discovery:** `scripts/run_website_audit.py` (probes `robots.txt` verbatim, **all** sitemaps without stopping on first hit, WP REST API, security headers, HTML extraction, internal/external `nofollow` + `#` links, JSON-LD `@type` inventory, and missing `<img>` dimensions into 100%-complete `01_url_inventory.csv`, `02_page_data.csv`, and `03_link_graph.csv`).
- **Multi-Run PSI Probe:** Execute 3 runs per priority URL/device via Google PageSpeed Insights v5 API and record `Min`, `Median`, `Max`, and CrUX status in `09_psi_run_log.csv`.
- **Report Builder:** Compile verified findings into `audit_data.json` (or dedicated client script / `scripts/generate_issue_only_report_engine.py`) ensuring zero placeholder fields. Never invent a `"Domain Authority"` field if unverified; label off-page metrics explicitly as pending Ahrefs/Semrush/GSC verification.

---

## 5. Mandatory Pre-Delivery QA Verification Gate (Automated + Manual)

Before delivering any Audit Report (PDF/DOCX) or companion CSV/JSON files, run an automated Python verification check confirming **100% pass** on every item:
- [ ] **Zero Placeholders & Unverified Claims:** Zero `[paste...]`, `[TBD]`, fabricated DA/traffic numbers, or assumed `robots.txt` contents; every stat/header/PSI figure matches logged tool output.
- [ ] **Arithmetic & Scope Ceiling Verified:** Category scores sum exactly to `health_score`; `scope_ceiling` reflects mathematical category caps for out-of-scope work; issue severity counts match the exact rows in `03_issues_log.csv`.
- [ ] **Clean Severity Labels Only:** Zero `P0`, `P1`, `P2`, `tier`, or `tiered` matches inside client-facing PDF/DOCX deliverables (use `Critical`, `High`, `Mixed`, `Low`).
- [ ] **100% CSV Parity & Sequential File Integrity:** `01_url_inventory.csv` includes all sitemap + all crawled URLs; `02_page_data.csv` matches 100% of crawled HTML rows; metadata title recommendations verified `<= 60` chars programmatically.
- [ ] **Timeline & Conflict Consistency:** Consistent calendar-day windows (`Week 1: Days 1–7`, etc.), handover vs `+30d` support vs `+90d` post-handover review (`~Day 160`) math verified; zero contradictions between job pruning vs `JobPosting`, stub `noindex` vs `301`, or single-graph schema vs plugin toggles.
- [ ] **DOCX & PDF Visual / File Parity:** Both `.pdf` and `.docx` open cleanly, share identical numbers/sections (no internal file-dump tables in client Audit PDFs unless requested), and links use clickable `file:///...` URIs.
