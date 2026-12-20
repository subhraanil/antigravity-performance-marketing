# EuphoriaGenX Portfolio Implementation Plan

## Goal Description
Create a dedicated, single-page white executive HTML portfolio case study for **EuphoriaGenX** (`https://euphoriagenx.com/`, an EdTech & IT Career Training Institute in Sector V, Salt Lake, Kolkata), add it to the Master Portfolio Showcase (`index.html`), and deploy both to the live GitHub Pages repository (`subhranil-TE/portfolio`).

The portfolio will unify and showcase audited 18-month **Google Ads** data (`Ads Sales Data` & `Performance Dashboard`), 5-month **Meta Ads** lead-to-admission performance (`Performance Dashboard`), and 6-month **Google Business Profile (GMB)** local discovery metrics + 4 proof screenshots, matching the exact design system, responsiveness, and compact A4 `@media print` CSS of the existing 7 client portfolios.

---

## User Review Required

> [!IMPORTANT]
> **Data Scope & Positive Growth Framing**
> - **Google Ads (`Ads Sales Data`, Jun 2025 – Nov 2026)**: **₹30,14,498 (₹30.14L)** total sales revenue on **₹10,54,833.85** ad spend (**2.86x overall ROAS**), with recent 6-month `Performance Dashboard` (Jun–Nov 2026) delivering **₹13,76,999** on **₹3,83,347.85** (**3.59x ROAS**, **348 leads**, **74 MQLs**, **26 admissions**, **35.1% MQL-to-Admission rate**, peaking at **8.52x ROAS** in Nov 2026 and **32.10x** in Oct 2025).
> - **Meta Ads (`Performance Dashboard`, Jun – Oct 2026)**: **₹5,10,000 (₹5.10L)** revenue on **₹1,07,968.86** ad spend (**4.72x overall Meta ROAS**), generating **678 leads**, **94 MQLs**, and **12 admissions** at **₹123.11 – ₹262.50 CPL** (peaking at **12.41x ROAS** in Jun 2026 and **7.00x ROAS** in Oct 2026).
> - **Combined Paid Media**: **₹35,24,498 (₹35.24L)** total attributed course revenue on **₹11,62,803** spend (**3.03x blended ROAS**; **3.84x** across Jun–Nov 2026).
> - **GMB Local Discovery (Jun – Nov 2026)**: **16,199 profile views**, **3,875 search appearances**, **2,781 interactions**, **1,987 direction requests**, and **214 direct calls**, with all 4 GMB PNG screenshots embedded as base64 in an interactive lightbox gallery.

---

## Open Questions

> [!NOTE]
> Please confirm if you'd like any adjustments before execution:
> 1. **Course Highlights**: Should we highlight the flagship job-oriented courses visible in the data (e.g., *AI-Enhanced Full Stack / MERN*, *Data Analytics*, *Digital Marketing*, *Cloud / AWS*, *UI/UX*, *Software Testing & QA*) as a 4-card catalog section?
> 2. **Monthly Table Granularity**: In the Google Ads section, we plan to show the full 18-month `Month | Sales Revenue | Ads Spend | ROAS` table (Jun 2025 – Nov 2026) plus the Jun–Nov 2026 MQL/Admission funnel table. Let us know if you prefer only the last 12 months or all 18 months.

---

## Proposed Changes

### Portfolio Generator & Output Files

#### [NEW] `build_euphoriagenx_portfolio.py` (in scratch)
Python generator script that:
1. Reads the 4 GMB PNG screenshots (`GMB.png`, `GMB (1).png`, `GMB (2).png`, `GMB (3).png`) from `C:\Users\test\Videos\Office\data\euphoria\Performance Data\` and encodes them as base64 data URIs.
2. Generates `EuphoriaGenX_Portfolio.html` in:
   - `C:\Users\test\Videos\Office\data\euphoria\Performance Data\EuphoriaGenX_Portfolio.html`
   - `C:\Users\test\.gemini\antigravity\scratch\portfolio\EuphoriaGenX_Portfolio.html`
   - `C:\Users\test\.gemini\antigravity\scratch\portfolio_repo\EuphoriaGenX_Portfolio.html`

```mermaid
flowchart LR
    A["Google Ads Excel (18-Mo)"] --> D["build_euphoriagenx_portfolio.py"]
    B["Meta Ads Excel (5-Mo)"] --> D
    C["4 GMB Screenshots (Base64)"] --> D
    D --> E["EuphoriaGenX_Portfolio.html"]
    E --> F["index.html (8th Card)"]
    E --> G["GitHub Pages (main)"]
    F --> G
```

#### [NEW] `EuphoriaGenX_Portfolio.html`
Single-page white corporate HTML document with:
- **Sticky Responsive Header**: Smooth anchor links (`#overview`, `#courses`, `#google-ads`, `#meta-ads`, `#gmb-proof`, `#takeaways`), Visit Site (`euphoriagenx.com`), `Export / Print` button, and mobile hamburger drawer.
- **Section 1 — Executive Overview (`#overview`)**: Brand story (Sector V, Kolkata IT Training & Placement), 6 Hero KPI cards (**₹35.24L** Combined Revenue, **3.03x** Blended Paid ROAS, **4.72x** Meta ROAS, **8.52x** Peak Google ROAS, **16,199** GMB Views, **1,987** Campus Directions).
- **Section 2 — Flagship Career Programs (`#courses`)**: 4-card showcase (Full Stack / MERN with AI, Data Analytics & AI/ML, Digital Marketing & UI/UX, Cloud AWS & QA Testing).
- **Section 3 — Google Ads 18-Month Revenue & ROAS (`#google-ads`)**: Chart.js dual-axis bar/line chart (Monthly Revenue vs. ROAS) + 18-month `Ads Sales Data` table + Jun–Nov 2026 MQL-to-Admission funnel metrics (**35.1% MQL-to-Admission**).
- **Section 4 — Meta Ads Lead & Admission Engine (`#meta-ads`)**: Chart.js chart + `Performance Dashboard` monthly table (Jun–Oct 2026: **678 Leads**, **94 MQLs**, **12 Admissions**, **₹5.10L Revenue**, **4.72x ROAS**, **₹123–₹135 CPL**).
- **Section 5 — GMB Local Discovery & Proof Gallery (`#gmb-proof`)**: 4 KPI highlights + 4 embedded base64 GMB screenshots with click-to-zoom lightbox modal.
- **Section 6 — Strategic Takeaways (`#takeaways`)** + compact `@media print` A4 CSS.

---

### Master Hub Integration

#### [MODIFY] `index.html` (in `portfolio_repo` and `scratch/portfolio`)
- Update badge from `7 Verified Case Studies` to `8 Verified Case Studies`.
- Add the **EuphoriaGenX** case study card linking to `EuphoriaGenX_Portfolio.html` with key metrics (**₹35.24L Paid Revenue**, **4.72x Meta ROAS**, **16,199 GMB Views**).

---

## Verification Plan

### Automated Tests
1. Run `python` validation across `EuphoriaGenX_Portfolio.html` and `index.html` to verify:
   - Balanced `<main>` / `<body>` tags, Chart.js, Tailwind CSS, Lucide icons, and `@media print` rules present.
   - All 4 base64 GMB images embedded cleanly with non-zero length.
   - Zero raw LaTeX artifacts (`\rightarrow`, `ightarrow`) or unreplaced template placeholders.
2. Push to `origin/main` and verify `git status -sb` shows clean working tree synced with `origin/main`.

### Manual Verification
- Open `https://subhranil-te.github.io/portfolio/` and `https://subhranil-te.github.io/portfolio/EuphoriaGenX_Portfolio.html` after GitHub Pages rebuild (30–60s) to confirm charts render, GMB screenshots open in the lightbox modal, and `Ctrl+P` PDF preview formats cleanly.
