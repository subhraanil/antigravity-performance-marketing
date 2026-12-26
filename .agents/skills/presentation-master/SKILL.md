---
name: presentation-master
description: >-
  Unified presentation engineering skill combining native editable PowerPoint (pptx-native) generation, narrative & layout QA (pptx-deck-creation), multi-client portfolio PPTX+PDF deck building (client-portfolio-deck-builder), and Sheets-to-Slides KPI reporting.
---

# Presentation Master

End-to-end creation and editing of executive 16:9 PowerPoint (.pptx) and PDF (.pdf) decks with native charts, tables, icons, speaker notes, and visual QA.

## Included Playbooks & Modules
Read the relevant reference module inside `references/` before executing specialized steps:

- **`pptx-native`:** Read `references/pptx-native.md`
- **`pptx-deck-creation`:** Read `references/pptx-deck-creation.md`
- **`client-portfolio-deck-builder`:** Read `references/client-portfolio-deck-builder.md`
- **`slides-presentation-reporting-sop`:** Read `references/slides-presentation-reporting-sop.md`

## Execution Standard
1. Load only the specific `references/<module>.md` needed for the active task to keep context lean.
2. Reuse any bundled `scripts/` inside this skill directory rather than reinventing ad-hoc scripts.
3. Verify outputs (visual QA for decks/UI, primary-source check for research/copy, live DOM check for publishing) before finishing.
