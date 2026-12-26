# Marketing CLI

## Architecture

TypeScript + Bun CLI with zero runtime dependencies. Single entry point compiles to a standalone binary.

```
src/
  index.ts          — CLI entry, help text, command routing
  args.ts           — Argument parser (positionals + --options)
  config.ts         — Config read/write (~/.marketing-cli/config.json)
  oauth.ts          — Google, LinkedIn, Meta OAuth flows (localhost:8910 callback)
  http.ts           — Authenticated HTTP client with token refresh
  output.ts         — JSON/table/raw output formatting
  types.ts          — Shared TypeScript interfaces
  commands/
    auth.ts         — Login, logout, status, set-defaults
    ads.ts          — Google Ads (campaigns, assets, performance, keywords, geo)
    analytics.ts    — GA4 (reports, realtime, LLM referrals, top pages)
    gsc.ts          — Search Console (performance, inspect, quick wins, CTR)
    linkedin.ts     — LinkedIn (OAuth, post, traffic, draft-post)
    reddit.ts       — Reddit (search, opportunities, draft-comment)
    twitter.ts      — X/Twitter (compose, traffic, draft-post)
    youtube.ts      — YouTube (search, video, comments, traffic)
    meta.ts         — Meta Ads (OAuth, campaigns, insights)
    image.ts        — Image generation via OpenRouter
    plan.ts         — PMax campaign plan generator
    utils.ts        — Date range parsing utilities
```

## Development

```bash
bun install
bun run dev -- ads performance     # Run in dev mode
bun run check                       # TypeScript type check
bun run build                       # Compile standalone binary
```

## Key Patterns

- All commands return `Promise<unknown>` — output is formatted by `printOutput()`
- Global flags (`--format`, `--date-range`, `--verbose`) are extracted in `extractRuntimeOptions()`
- OAuth tokens auto-refresh 5 minutes before expiry
- Config is written atomically (tmp file + rename)
- Each command file exports a single `run<Command>` function
