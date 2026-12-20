# Slide Layout Specification (`client-portfolio-deck-builder`)

## 1. Canvas & Palette
- **Dimensions:** 16:9 Widescreen (`13.333"` × `7.5"`).
- **Colors:**
  - Pure White: `#FFFFFF` (Slide 1 background, cards)
  - Light Slate: `#F8FAFC` (Content slide background, Slide 1 right container)
  - Border Slate: `#E2E8F0`
  - Navy Text/Headers: `#0F172A`
  - Slate Body: `#475569`
  - Primary Emerald Accent: `#059669` / Light Pill `#ECFDF5`
  - Client Accent Colors: Sky `#0284C7`, Emerald `#059669`, Indigo `#4F46E5`, Amber `#D97706`, Violet `#7C3AED`, Blue `#1D4ED8`.

## 2. Slide Structure
- **Slide 1 — Pure-White Executive Split-Hero Cover:**
  - Top `0.09"` emerald accent bar.
  - **Left Column:** Emerald pill (`AUDITED PERFORMANCE MARKETING PORTFOLIO`), 40pt bold title (`Omnichannel Growth, Paid Media & SEO Case Studies`), 12.5pt summary paragraph, and `1.35"` × `0.06"` emerald underline bar. **No** bottom KPI strip and **no** URL line.
  - **Right Column:** Light-slate (`#F8FAFC`) rounded showcase container (`7 FEATURED CLIENT CASE STUDIES` or `N FEATURED CLIENT CASE STUDIES`) with crisp white rows, colored numbered badges (`01`, `02`, ...), and left-aligned client names + key metrics.
- **Slide 2 — Executive Summary Matrix:**
  - 6 top KPI cards + full comparison table (`Client`, `Vertical / Market`, `Core Channels`, `Headline Volume & Revenue`, `Peak Efficiency & SEO Wins`).
- **Client Deep Dives (2 Slides per Client):**
  - **Slide A:** 6 KPI cards + primary 260-DPI Matplotlib chart + 4-bullet quantitative breakthroughs panel (or table).
  - **Slide B:** Secondary chart + detailed table + SEO/GMB/Organic/Social insight panel.
- **No Closing Framework Slide:** The deck ends cleanly on the final client slide.

## 3. Overlap Prevention Rules
- All insight panels MUST set `tf.vertical_anchor = MSO_ANCHOR.TOP`.
- All tables MUST set explicit row heights (`0.32"` header, `0.28"` data rows) and compact vertical margins (`0.02"`–`0.03"`).
- When a table has 8+ rows on the right half, place any supporting panel beneath the left-hand chart (`left=0.55"`, `top=5.82"`, `width=5.95"`) instead of below the table.
