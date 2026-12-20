# Performance Marketing Agent Workspace (GEMINI.md)

Workspace instructions and rules for Antigravity AI pair programming.

See full rules and configuration:
- Project Rules: [.antigravity/rules](file:///C:/Users/test/.gemini/antigravity/scratch/digital-marketing/.antigravity/rules)
- Agent Rules: [.agents/rules/performance-marketing.md](file:///C:/Users/test/.gemini/antigravity/scratch/digital-marketing/.agents/rules/performance-marketing.md)
- Subagent Architecture: Media Buyer, Marketing Strategist, Growth Engineer, SEO Specialist, Analytics Analyst, Brand Guardian.
- Open Source Source: [digital-marketing-pro](https://github.com/indranilbanerjee/digital-marketing-pro)

Operating Constraints:
- Creation state: PAUSED
- Scaling cap: ≤ 20% budget swing / 72 hours
- Prospecting exclusions: 30-day purchasers, current customers
- PMax: Account-level brand negatives, first-party audience signals
- EU AI Act: Article 50 disclosure + C2PA provenance metadata

## Quality, Reconciliation & Windows Execution Gates
1. **Cross-Format Numerical Parity**: For any multi-file deliverable (PDF + DOCX + XLSX + MD/HTML), run an automated check ensuring KPIs, totals, YoY %, Gross vs. Net revenue definitions, and claims match 100% across all formats (zero leftover draft numbers).
2. **Publishing & Deployment Verification**: Never publish WordPress articles without a verified `featured_media > 0` and clean HTML formatting (`scripts/verify_blog_lines.py`); after web/portfolio deploys (GitHub Pages / cPanel), verify the live URL and index page reflect updates.
3. **Outbound Email Hygiene**: Validate email syntax/domains (`no .com1`, truncated TLDs) before exporting/sending outreach lists.
4. **Windows PowerShell 5.1 Hygiene**: Avoid complex nested quotes in `python -c "..."` (use temporary `.py` scripts in `scratch/` and delete after); set `$env:PYTHONIOENCODING="utf-8"` for Unicode/`₹` prints; check open ports before starting servers; run non-interactive git pushes in `C:\Users\test\.gemini\antigravity\scratch\antigravity-performance-marketing` with `$env:GIT_TERMINAL_PROMPT="0"` (`Personal` has an empty orphan `.git` without remote — do not run `git log`/`git push` there).
