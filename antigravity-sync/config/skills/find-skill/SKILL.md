---
name: find-skill
description: >-
  Discover and match the best installed skill, builtin skill, plugin, or
  Marketplace entry for a user's task. Use when the user asks "is there a skill
  for...", "find a skill", "what skill should I use", or before starting a
  specialized workflow.
---

# Find Skill

## Discovery Order
1. **Installed Local & Plugin Skills:** Check the `<skills>` block in context and scan `C:\Users\test\.gemini\config\skills\`, `C:\Users\test\.gemini\config\plugins\*\skills\`, and `C:\Users\test\.gemini\antigravity\builtin\skills\` for exact or partial capability matches.
2. **Agent Marketplace:** Call `search_marketplace` with 2–3 short keyword variants (`kind="all"`).
3. **Recommend Cleanly:**
   - If an installed skill matches, name it and read its `SKILL.md` immediately if executing the task.
   - If a Marketplace plugin/skill matches and is not installed, explain why in one sentence and emit `<plugin-card catalog-id="<id>"></plugin-card>` on its own line.
   - If nothing exists, offer to build one using `skill-creator` or `workflow-skill-creator`.
