---
name: harness2
description: >-
  Apply or run Google Research's Harness² recursive agent harnessing framework
  (Propose-Probe-Compose task-level recursion + Experience Reflector
  harnessing-level recursion) across 8 editable harness components: system
  prompt, guardrails, memory, tool guidance, subagents, skills, scripts, and
  plugins.
---

# Harness² (Recursive Agent Harnessing)

Framework from `google-research/harness2` (`v0.1.0`, Apache-2.0) for optimizing an agent's surrounding harness without changing model weights.

## Core Architecture
1. **Task-Level Recursion (`Propose–Probe–Compose`):**
   - **Propose:** Harness editor proposes invariant + domain edits to the current harness.
   - **Probe:** Candidate probes execute in parallel or sequentially on the same task.
   - **Compose:** Harness composer synthesizes a refined harness from behavioral contrasts—without needing ground-truth feedback.
2. **Harnessing-Level Recursion (`Experience Reflector`):**
   - Updates a persistent *improvement harness* with adopted edits and evidence-supported lessons to guide future tasks.
3. **8 Editable Harness Components:**
   - Context: `system prompt`, `guardrails`, `memory`, `skills`
   - Tool Interface: `tool guidance`, `scripts`
   - Orchestration & Middleware: `subagents`, `plugins`

## CLI & Runtime Requirements
- **OS & Python:** Designed for **Linux / POSIX** (or WSL Ubuntu on Windows) with **Python 3.12** (`>=3.12,<3.14`) and `uv`.
- **Install & Offline Demo:**
  ```bash
  git clone https://github.com/google-research/harness2.git
  cd harness2
  uv venv --python 3.12 .venv && source .venv/bin/activate
  uv pip install -e '.[render]'
  harness2-demo --output runs/demo --k 2
  ```
- **Model-Backed Sweeps (`JobBench`, `LAB`, `WorkBuddy-Bench`):**
  - Requires Node.js 20+, Google Cloud CLI (`gcloud auth application-default login`), and `.env` configured from `.env.example`.
  - Commands: `harness2-setup <bench>`, `harness2-check --bench <bench>`, `harness2 --bench <bench> --k 1 --mode parallel`, `harness2-judge`, `harness2-report`.

## References
- Official `README.md` and `docs/` (`SETUP.md`, `BENCHMARKS.md`, etc.) are bundled in `references/`.
