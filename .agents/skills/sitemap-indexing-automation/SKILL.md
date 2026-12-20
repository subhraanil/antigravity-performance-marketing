---
name: sitemap-indexing-automation
description: >-
  Audit Google Search Console indexing status for sitemap URLs via URL Inspection API, sync sitemap.xml on cPanel publish, and guard Google Indexing API usage strictly to supported JobPosting and BroadcastEvent (VideoObject) pages.
---

# Sitemap Indexing Audit & Search Discovery Automation

> **Official Google Search Central Rule (Verified):** Google's **Indexing API** supports **ONLY** pages with `JobPosting` structured data OR `BroadcastEvent` embedded in `VideoObject` structured data. **Do NOT use `submit_indexing.py` or batch Indexing API pushes for blog posts, guides, service pages, or category hubs.**

This skill manages three compliant indexing workflows:
1. **Mode A (`check_and_index_sitemap.py --dry-run`)**: Audits all URLs in a sitemap against Google Search Console's **URL Inspection API** (`[INDEXED]` vs `[NOT INDEXED]`) and exports `reports/indexing_report.json`.
2. **Mode B (Supported Indexing API Only — `JobPosting` / `BroadcastEvent`)**: Uses `scripts/submit_indexing.py` strictly for valid `JobPosting` or livestream `BroadcastEvent` URLs (non-job/non-livestream URLs are blocked unless `--force-unsupported` is explicitly passed for edge cases). Optional `IndexNow` pings notify Bing/Yandex only.
3. **Mode C (Automatic Sitemap Sync on Publish — Default for PMW Blogs)**: Appends newly published indexable URLs to `sitemap.xml` (excluding 301-redirected URLs) via `python scripts/sync_sitemap.py`, paired with contextual internal links and manual **GSC URL Inspection > Request Indexing** for high-priority pages.

---

### Prerequisites & Google Cloud Setup

1. **Google Cloud Project**: Enable the **Google Search Console API** (and the **Indexing API** only if managing `JobPosting` / `BroadcastEvent` pages).
2. **Service Account Key**: Place `service_account.json` in the project root (or pass `--key-file`).
3. **Search Console Delegated Ownership**: Add the service account email in **Google Search Console > Settings > Users and permissions** as an **Owner** or **Full User**.

---

### Mode A: Sitemap Indexing Audit (Safe for All Sites)

Inspect indexing coverage across `sitemap.xml` without touching the Indexing API:

```powershell
python scripts/check_and_index_sitemap.py `
  --sitemap "https://paidmediaworld.com/sitemap.xml" `
  --site-url "https://paidmediaworld.com/" `
  --dry-run `
  --delay 1.5
```

**Outputs**:
- Console progress table: `[INDEXED]` vs `[NOT INDEXED]`.
- Summary statistics saved to `reports/indexing_report.json`.
- For non-indexed editorial posts, fix thinness/cannibalization, strengthen internal links, ensure canonical sitemap inclusion, and use **Search Console URL Inspection > Request Indexing**.

---

### Mode B: Google Indexing API (`JobPosting` / `BroadcastEvent` Only)

```powershell
# Only for valid JobPosting or VideoObject+BroadcastEvent pages:
python scripts/submit_indexing.py --url "https://example.com/jobs/ppc-lead" --eligible-schema JobPosting

# Remove a deleted JobPosting / BroadcastEvent URL:
python scripts/submit_indexing.py --url "https://example.com/jobs/closed-role" --action URL_DELETED --eligible-schema JobPosting
```

---

### Mode C: Automatic PMW Sitemap Sync

```powershell
python C:\Users\test\Videos\Personal\scripts\sync_sitemap.py
```

---

### Troubleshooting
- **403 Permission Denied**: Service account email is not added as Owner/Full User in Google Search Console for that property.
- **Non-Job/Non-Livestream Refusal**: `submit_indexing.py` blocks standard blog URLs by default to protect API compliance per Google Search Central docs.
