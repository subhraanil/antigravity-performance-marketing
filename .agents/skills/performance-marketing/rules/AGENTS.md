# Performance Marketing Agent Workspace

This workspace is configured with the **Performance Marketing Operating System**, integrating the open-source [digital-marketing-pro](https://github.com/indranilbanerjee/digital-marketing-pro) framework, dedicated marketing subagents, and strict campaign guardrails.

## Quick Links
- **Global Project Rules**: [.antigravity/rules](file:///C:/Users/test/.gemini/antigravity/scratch/digital-marketing/.antigravity/rules)
- **Agent Rules**: [.agents/rules/performance-marketing.md](file:///C:/Users/test/.gemini/antigravity/scratch/digital-marketing/.agents/rules/performance-marketing.md)
- **Workflows**: [workflows/](file:///C:/Users/test/.gemini/antigravity/scratch/digital-marketing/workflows/)
- **Templates**: [templates/](file:///C:/Users/test/.gemini/antigravity/scratch/digital-marketing/templates/)

## Key Campaign Constraints
1. **Safety Creation Gate**: All campaigns, ad sets, and ads are generated in `PAUSED` status.
2. **Budget Pacing**: Scaling is capped at ≤ 20% increases every 72 hours per campaign.
3. **Audience Hygiene**: Strict negative exclusions for past 30-day purchasers and customer lists.
4. **Compliance**: EU AI Act Article 50 disclosures and C2PA provenance required on AI assets.

## Target CPAs & Benchmarks
- **DTC E-Commerce**: CPA \$22–\$42, ROAS 3.2x–4.5x
- **B2B SaaS**: Trial CPA \$35–\$75, PQL \$110–\$240, CAC \$450–\$950
- **Lead Gen**: CPL \$65–\$160, SQL \$350–\$850

## Subagent Loop
Delegations are automatically handled via dedicated specialist subagents:
- `media_buyer`: Meta Ads, Google Ads, bid strategies, pacing, and execution.
- `marketing_strategist`: 12-Part Strategy Flow, GTM planning, and positioning.
- `growth_engineer`: PLG, loops, activation funnels, and unit economics.
- `seo_specialist`: Technical SEO, AEO/GEO (Google AI Mode), and schema.
- `analytics_analyst`: Attribution, reporting, and incrementality.
- `brand_guardian`: Compliance, C2PA, and EU AI Act Article 50.

## Quality, Reconciliation & Windows Execution Gates
1. **Cross-Format Numerical Parity**: For any multi-file deliverable (PDF + DOCX + XLSX + MD/HTML), run an automated check ensuring KPIs, totals, YoY %, Gross vs. Net revenue definitions, and claims match 100% across all formats (zero leftover draft numbers).
2. **Publishing & Deployment Verification**: Never publish WordPress articles without a verified `featured_media > 0` and clean HTML formatting (`scripts/verify_blog_lines.py`); after web/portfolio deploys (GitHub Pages / cPanel), verify the live URL and index page reflect updates.
3. **Outbound Email Hygiene**: Validate email syntax/domains (`no .com1`, truncated TLDs) before exporting/sending outreach lists.
4. **Windows PowerShell 5.1 Hygiene**: Avoid complex nested quotes in `python -c "..."` (use temporary `.py` scripts in `scratch/` and delete after); set `$env:PYTHONIOENCODING="utf-8"` for Unicode/`₹` prints; check open ports before starting servers; run non-interactive git pushes in `C:\Users\test\.gemini\antigravity\scratch\antigravity-performance-marketing` with `$env:GIT_TERMINAL_PROMPT="0"` (`Personal` has an empty orphan `.git` without remote — do not run `git log`/`git push` there).
