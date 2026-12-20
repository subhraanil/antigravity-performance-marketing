---
name: client-portfolio-deck-builder
description: >-
  Build executive 16:9 PowerPoint (.pptx) and PDF (.pdf) portfolio decks in
  C:\Users\test\Videos\Office\reports\ by extracting verified metrics and
  chart data from selected client HTML portfolios in subhranil-TE/portfolio
  (with live GitHub Pages fallback).
---

# Client Portfolio Deck Builder

## Overview
Generates combined, executive-grade 16:9 PowerPoint (`.pptx`) and PDF (`.pdf`) portfolio presentations from selected individual client HTML case studies in `C:\Users\test\.gemini\antigravity\scratch\portfolio_repo` (falling back automatically to `https://subhranil-te.github.io/portfolio/`). All deliverables are saved to `C:\Users\test\Videos\Office\reports\`.

## Dependencies
- `slides-presentation-reporting-sop`: Referenced for executive scorecard, table formatting, and reporting standards.

## Quick Start
1. Extract structured data from selected client portfolios:
   ```powershell
   uv run --with beautifulsoup4 --with python-pptx --with matplotlib --with pymupdf python "C:\Users\test\.gemini\config\skills\client-portfolio-deck-builder\scripts\portfolio_deck_cli.py" extract-clients --clients "Share_Samadhan_Portfolio.html,IAOL_Portfolio.html,JP_Sports_Portfolio.html" --output "clients_extracted.json"
   ```
2. Build the 16:9 `.pptx` deck (using the extracted JSON or an enriched JSON):
   ```powershell
   uv run --with beautifulsoup4 --with python-pptx --with matplotlib --with pymupdf python "C:\Users\test\.gemini\config\skills\client-portfolio-deck-builder\scripts\portfolio_deck_cli.py" build-pptx --data "clients_extracted.json" --output "C:\Users\test\Videos\Office\reports\Performance_Marketing_Portfolio_Deck.pptx"
   ```
3. Export to `.pdf` via PowerPoint COM and render QA previews:
   ```powershell
   uv run --with beautifulsoup4 --with python-pptx --with matplotlib --with pymupdf python "C:\Users\test\.gemini\config\skills\client-portfolio-deck-builder\scripts\portfolio_deck_cli.py" export-pdf --pptx "C:\Users\test\Videos\Office\reports\Performance_Marketing_Portfolio_Deck.pptx" --output "C:\Users\test\Videos\Office\reports\Performance_Marketing_Portfolio_Deck.pdf" --preview-slides "1,2,3"
   ```

## Utility Scripts (`scripts/portfolio_deck_cli.py`)
- `extract-clients`: Reads local `*_Portfolio.html` files from `--repo-dir` (default `C:\Users\test\.gemini\antigravity\scratch\portfolio_repo`), falling back to `https://subhranil-te.github.io/portfolio/` with 1 req/s rate limiting and exponential backoff. Outputs structured JSON (`title`, `subtitle`, `kpis`, `tables`, `chart_datasets`, `takeaways`).
- `build-pptx`: Generates 260-DPI Matplotlib charts and builds the 16:9 `.pptx` following `references/slide_layout_spec.md` (pure-white Split-Hero Cover, Executive Summary Matrix, and 2-slide deep dives per client, with no closing framework slide).
- `export-pdf`: Uses Microsoft PowerPoint COM (`SaveAs(..., 32)`) to export a pixel-identical `.pdf`, verifies page count via `pymupdf`, and optionally renders preview PNGs (`--preview-slides`) for visual QA.

## Workflow & Visual QA Rules
1. Always extract real metrics directly from the target HTML files—never invent or extrapolate numbers.
2. Follow `references/slide_layout_spec.md` for pure-white Slide 1, top-aligned panels (`MSO_ANCHOR.TOP`), and explicit table row heights (`0.28"` data / `0.32"` header) to prevent overlap.
3. Always inspect Slide 1 and any table-heavy slides via `read_file` on the rendered preview PNGs before delivering the final `.pptx` and `.pdf` to the user.
