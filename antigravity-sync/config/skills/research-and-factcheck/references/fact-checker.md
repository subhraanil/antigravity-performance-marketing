---
name: fact-checker
description: >-
  Independently verify claims, statistics, dates, quotes, code behavior, and
  citations against primary sources before publishing or presenting. Use when
  auditing reports, blog posts, client pitch decks, or research outputs for
  factual accuracy.
---

# Fact Checker

## Verification Protocol
1. **Decompose Claims:** Extract every concrete number, percentage, date, attribution, URL, and causal claim into a checklist.
2. **Verify Against Primary Sources:**
   - Local data/code: Inspect actual CSV/XLSX/HTML/DB outputs or run verification commands; never trust memory or summaries alone.
   - Web claims: Cross-check via `search_web` against official docs, filings, or primary studies (prefer >= 2 independent sources).
3. **Classify Each Claim:**
   - `VERIFIED`: Exact match to primary source (cite file/line or URL).
   - `NEEDS_CORRECTION`: Discrepancy found (state exact observed value vs. claimed value).
   - `UNVERIFIED`: No primary source found; mark explicitly or remove before publishing.
4. **Zero Extrapolation:** Never round silently in conflicting ways, extrapolate unprinted metrics, or present inferred estimates as observed facts.
