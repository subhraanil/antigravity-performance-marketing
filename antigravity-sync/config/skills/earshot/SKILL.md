---
name: earshot
description: >-
  Generate custom sound effects for UIs, motion videos, games, and films from
  plain-English descriptions using the local CPU-only earshot CLI (922+ designs,
  procedural synthesis, no internet or audio model required).
---

# Earshot (Local Sound Effects CLI)

CPU-only procedural sound-effect generator installed as `earshot` (`v1.0.0`, `Leonxlnx/earshot`).

## Common Commands
```powershell
# Generate a sound effect (or multiple variations) from words
earshot make "three variations of a subtle UI click" -o click.ogg
earshot make "whoosh transition for product reveal" -o whoosh.wav

# Browse available sound designs in the 922-item catalog
earshot sounds --help
earshot recipe --help
earshot pack --help
```

## Notes
- Runs 100% locally on CPU (`numpy`, `scipy`, `soundfile`, `soxr`, `numba`) with no API calls.
- Output files are yours to use across video edits, web apps, and motion graphics.
