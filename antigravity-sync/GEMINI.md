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

## Learned Execution Guardrails (Windows, Git, Decks & Portfolios)
1. **Git Push on Windows:** Always set `$env:GIT_TERMINAL_PROMPT='0'` and use `git -c credential.helper= -c http.postBuffer=524288000 push ...` (`2>&1`) to prevent Windows Git credential/HTTP buffer hangs on large HTML/base64 pushes. Use `$env:GITHUB_TOKEN_SUBHRAANIL` for `subhraanil` repos and `$env:GITHUB_TOKEN_SUBHRAANIL_TE` for `subhranil-TE` repos; never commit or print raw tokens.
2. **PowerShell 5.1 Safety:** Never use `&&`/`||` (use `;` and check `$LASTEXITCODE`). Never pass regex brackets `[...]` inside double-quoted `python -c "..."`—write multi-line Python to a script file instead. Use `npm.cmd`/`npx.cmd` instead of `.ps1` shims when ExecutionPolicy blocks scripts.
3. **Portfolio Hub (`index.html`) Integrity:** Never insert client cards inside the Hero KPI strip (`4 Master Portfolio Highlights`). Keep all client cards inside `#case-grid`, and validate after every edit that all `*_Portfolio.html` links are unique, match the card count, and exist on disk.
4. **PPTX & PDF Visual QA:** Set `tf.vertical_anchor = MSO_ANCHOR.TOP` on text panels and explicit row heights (`0.32"` header, `0.28"` data) on tables. When a right-hand table has 8+ rows, place supporting panels below the left-hand chart. Always export PDF via PowerPoint COM and visually inspect Slide 1 and table-heavy slides via `pymupdf` + `read_file` before delivering.
5. **Test New Scripts & Inspect Target Repos:** Smoke-test every newly created CLI/script end-to-end with the installed runtime (`python`) before finishing. Inspect external GitHub repos (`package.json`, `README.md`, Open VSX) before assuming `.gemini/config/plugins/` format.
6. **Safe Cleanup Protocol:** Audit directory sizes first; clean only safe temp/cache/logs automatically, and always confirm via `ask_question` before deleting historical brain/conversation folders or scratch projects.
7. **Windows CLI & Python Compatibility:** Check PyPI `requires-python` and available wheels before `pip install`: use `uvx --python 3.13` for `>=3.13` MCP servers (`colab-mcp`), `facebook-business` + `meta_ads_cli.py` natively on Windows (since `meta-ads` has no `win_amd64` wheel), and `bun` for TypeScript CLIs (`marketing-cli`).
8. **Responsive Mobile UI & Gemini App Exports:** Always verify `390px` mobile headers use `min-w-0 flex-1` + `truncate` (never `flex-shrink-0` on titles). When exporting skills for Gemini App upload, filter strictly to `.md/.py/.txt/.csv/.pdf` and bundle large folders (`performance-marketing`, `hallmark`) into `<= 7` files.
