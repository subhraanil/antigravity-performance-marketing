# Performance Marketing Agent Workspace (GEMINI.md)

Global workspace instructions and rules for Antigravity AI pair programming.

## Project Workspace Routing
All tasks, scripts, and reports must be scoped to the proper project folder:
- **Office**: `C:\Users\test\Videos\Office` (Client accounts, agency deliverables, enterprise proposals)
- **Personal**: `C:\Users\test\Videos\Personal` (Owned media, PaidMediaWorld, personal blogs, calculators)
- **Research**: `C:\Users\test\Videos\Research` (Market intelligence, competitor scraping, R&D experiments)

Operating Constraints:
- Creation state: PAUSED
- Scaling cap: ≤ 20% budget swing / 72 hours
- Prospecting exclusions: 30-day purchasers, current customers
- PMax: Account-level brand negatives, first-party audience signals
- EU AI Act: Article 50 disclosure + C2PA provenance metadata
- Prohibited paths: Never write to `TE-AI Agent`, `MY-AI Agent`, or `Freelancing-AI`. Always output to `Office/reports/`, `Personal/reports/`, or `Research/reports/`.

## Quality, Reconciliation & Windows Execution Gates
1. **Cross-Format Numerical Parity**: For any multi-file deliverable (PDF + DOCX + XLSX + MD/HTML), run an automated check ensuring KPIs, totals, YoY %, Gross vs. Net revenue definitions, and claims match 100% across all formats (zero leftover draft numbers).
2. **Publishing & Deployment Verification**: Never publish WordPress articles without a verified `featured_media > 0` and clean HTML formatting (`scripts/verify_blog_lines.py`); after web/portfolio deploys (GitHub Pages / cPanel), verify the live URL and index page reflect updates.
3. **Outbound Email Hygiene**: Validate email syntax/domains (`no .com1`, truncated TLDs) before exporting/sending outreach lists.
4. **Windows PowerShell 5.1 Hygiene**: Avoid complex nested quotes in `python -c "..."` (use temporary `.py` scripts in `scratch/` and delete after); set `$env:PYTHONIOENCODING="utf-8"` for Unicode/`₹` prints; check open ports before starting servers; run non-interactive git pushes in `C:\Users\test\.gemini\antigravity\scratch\antigravity-performance-marketing` with `$env:GIT_TERMINAL_PROMPT="0"` (`Personal` has an empty orphan `.git` without remote — do not run `git log`/`git push` there).
