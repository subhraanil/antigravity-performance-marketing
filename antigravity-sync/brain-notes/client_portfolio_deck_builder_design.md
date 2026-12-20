# Skill Design Document: `client-portfolio-deck-builder`

## 1. Skill Identity
- **Name:** `client-portfolio-deck-builder`
- **Location:** `C:\Users\test\.gemini\config\skills\client-portfolio-deck-builder\`
- **Description:** Build executive 16:9 PowerPoint (`.pptx`) and PDF (`.pdf`) portfolio decks in `C:\Users\test\Videos\Office\reports\` by extracting verified metrics and chart data from selected individual client HTML portfolios in `subhranil-TE/portfolio` (with live GitHub Pages fallback).

## 2. Planned Directory Structure
```text
C:\Users\test\.gemini\config\skills\client-portfolio-deck-builder\
├── SKILL.md
├── scripts\
│   └── portfolio_deck_cli.py
└── references\
    └── slide_layout_spec.md
```

## 3. Existing Skills Referenced
- `slides-presentation-reporting-sop`: Referenced for executive scorecard, table, and visual presentation standards.

## 4. CLI Helper Script (`scripts/portfolio_deck_cli.py`)
Multi-command `argparse` CLI using `uv run` (or Python with `python-pptx`, `matplotlib`, `beautifulsoup4`, `pymupdf`):
1. `extract-clients`
   - **Inputs:** `--clients` (comma-separated HTML filenames or `subhranil-te.github.io/portfolio/...` URLs), `--repo-dir` (default `C:\Users\test\.gemini\antigravity\scratch\portfolio_repo`), `--output` (JSON path).
   - **Behavior:** Reads each HTML locally from `--repo-dir`; if missing locally, fetches from `https://subhranil-te.github.io/portfolio/<filename>` with a 1 req/s rate limit and exponential backoff on 5xx/429. Extracts KPIs, tables, Chart.js datasets, and takeaways into structured JSON.
2. `build-pptx`
   - **Inputs:** `--data` (JSON from `extract-clients` or custom structured spec), `--output` (`.pptx` path in `C:\Users\test\Videos\Office\reports\`), `--title` (optional deck title).
   - **Behavior:** Generates 260-DPI Matplotlib charts and builds the 16:9 `.pptx` using the pure-white Split-Hero Cover (numbered color-coded client cards, no bottom KPI strip/URL line), Executive Summary Matrix, and 2-slide deep dives per client (no closing framework slide).
3. `export-pdf`
   - **Inputs:** `--pptx` (`.pptx` path), `--output` (`.pdf` path in `C:\Users\test\Videos\Office\reports\`), `--preview-slides` (optional comma-separated 1-based slide numbers to render as PNGs for visual QA).
   - **Behavior:** Exports `.pptx` to `.pdf` via PowerPoint COM (`SaveAs(..., 32)`), verifies PDF page count matches slide count, and renders requested QA preview PNGs via `pymupdf`.

## 5. Rate Limiting & Error Handling Strategy
- **GitHub Pages Fallback:** `time.monotonic()` 1.0 req/s throttle, exponential backoff on HTTP 429/5xx, clear error with URL and HTTP status/body on 4xx.
- **PowerPoint COM Export:** Checks `POWERPNT.EXE` availability and cleanly releases COM objects; exits with code 1 and clear stderr message if export fails.
- **Visual QA:** Always inspect rendered slide 1 and table-heavy slides via `read_file` before finalizing.
