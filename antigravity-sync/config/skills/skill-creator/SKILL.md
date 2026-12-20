---
name: skill-creator
description: >-
  Create a new reusable Antigravity skill from scratch (SKILL.md, optional
  scripts/, references/, assets/). Use when building a brand-new capability
  from requirements rather than distilling a past session (use
  workflow-skill-creator for completed workflows, or plugin to bundle skills).
---

# Skill Creator

## Authoring Rules
1. **Naming & Frontmatter:** Directory and `name:` must be lowercase + hyphens (`<= 64` chars). `description:` (`<= 1024` chars) must clearly state *what* the skill does and *when* to trigger it.
2. **Keep `SKILL.md` Lean:** Aim for under 150–250 lines. Move long schemas, templates, or lookup tables into `references/`. Put deterministic, repeatable logic into `scripts/`.
3. **Reference Existing Skills:** Never duplicate installed skills; link to them by name in a `Dependencies` section.
4. **Save Location:** Write standalone user skills to `C:\Users\test\.gemini\config\skills\<skill-name>\SKILL.md`. If packaging multiple related skills/MCPs, use `plugin`.
5. **Validate:** Test any included scripts end-to-end and verify YAML frontmatter parses cleanly.
