---
name: research-and-factcheck
description: >-
  Unified deep research and independent fact-checking skill combining multi-source iterative web research with strict claim decomposition and primary-source verification.
---

# Research & Fact-Check Master

Conduct multi-source deep research and audit every statistic, date, quote, and citation against primary sources before publishing.

## Included Playbooks & Modules
Read the relevant reference module inside `references/` before executing specialized steps:

- **`deep-research`:** Read `references/deep-research.md`
- **`fact-checker`:** Read `references/fact-checker.md`

## Execution Standard
1. Load only the specific `references/<module>.md` needed for the active task to keep context lean.
2. Reuse any bundled `scripts/` inside this skill directory rather than reinventing ad-hoc scripts.
3. Verify outputs (visual QA for decks/UI, primary-source check for research/copy, live DOM check for publishing) before finishing.
