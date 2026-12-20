---
name: token-optimization
description: >-
  Minimize LLM token usage, context bloat, and redundant tool calls without
  losing accuracy. Use when auditing prompts, reading large codebases, running
  multi-step workflows, or when the user asks to optimize token usage, reduce
  context size, or speed up execution.
---

# Token Optimization

## Core Rules
1. **Locate Before Reading:** Never read whole files blindly. Search first (`rg -n`, `Select-String`, `grep`), then `read_file` only the exact `StartLine`–`EndLine` window needed (<= 150 lines).
2. **Filter Tool Output at the Source:** Pipe verbose CLI output through `Select-Object -First`, `jq`, or summary Python one-liners. Never dump raw JSON/logs into context; write large outputs to scratch files and inspect only required keys.
3. **Batch Independent Calls:** Issue parallel read-only lookups and edits in a single turn instead of serial back-and-forth turns.
4. **Delegate Broad Exploration:** Offload multi-file surveys or noisy log parsing to a `research` subagent so only a concise synthesis enters the main context.
5. **Compact Prompts & Responses:** Strip filler prose, redundant restatements, and unused boilerplate from system prompts, skills, and replies.
6. **Cache & Reuse:** Save intermediate parsed JSON/extracts to scratch files instead of re-parsing PDFs, XLSX, or HTML across turns.
