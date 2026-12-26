---
name: marketing-cli
description: Marketing CLI for Google Ads, GA4, GSC, LinkedIn, Reddit, X, YouTube, Meta, and image generation. Use when asked about ad performance, analytics, search console data, social media, or campaign planning.
---

# Marketing CLI

Binary: `marketing-cli` (or `bun run src/index.ts` for dev)

## Google Ads

```bash
marketing-cli ads accounts list
marketing-cli ads campaigns list [--status ENABLED|PAUSED]
marketing-cli ads campaigns get <campaign-id>
marketing-cli ads campaigns update <id> [--status ENABLED|PAUSED] [--budget N]
marketing-cli ads campaigns create --from-plan plan.json
marketing-cli ads ad-groups list [--campaign C]
marketing-cli ads ad-groups ads <campaign-id>
marketing-cli ads ad-groups keywords <campaign-id>
marketing-cli ads assets list <campaign-id>
marketing-cli ads assets add <campaign-id> --type HEADLINE --value "text"
marketing-cli ads assets remove <resource-name>
marketing-cli ads performance [--date-range last_7d]
marketing-cli ads search-terms [--campaign C] [--limit N]
marketing-cli ads wasted-spend [--threshold 500]
marketing-cli ads asset-performance <campaign-id>
marketing-cli ads geo-performance [--campaign C]
marketing-cli ads device-performance [--campaign C]
marketing-cli ads compare [--campaign C]
marketing-cli ads recommendations [--type T]
marketing-cli ads keywords ideas --seed "keyword" [--url U] [--geo US]
marketing-cli ads keywords volume --keywords "k1,k2" [--geo US]
marketing-cli ads geo list <campaign-id>
marketing-cli ads geo set <campaign-id> --locations IN,US
marketing-cli ads geo add <campaign-id> --location IN
marketing-cli ads geo remove <campaign-id> --location US
```

## GA4 Analytics

```bash
marketing-cli analytics properties list
marketing-cli analytics report [--metrics sessions,totalUsers] [--dimensions date]
marketing-cli analytics realtime
marketing-cli analytics llm-referrals
marketing-cli analytics top-pages [--limit 25]
marketing-cli analytics sources
marketing-cli analytics conversions
marketing-cli analytics landing-pages [--limit 25]
marketing-cli analytics countries [--limit 25]
marketing-cli analytics compare
```

## Google Search Console

```bash
marketing-cli gsc sites list
marketing-cli gsc performance [--site https://example.com]
marketing-cli gsc inspect <url> [--site S]
marketing-cli gsc request-indexing <url>
marketing-cli gsc sitemaps list [--site S]
marketing-cli gsc top-keywords [--limit 10]
marketing-cli gsc top-pages [--limit 10]
marketing-cli gsc rank-keyword <keyword>
marketing-cli gsc rank-page <url>
marketing-cli gsc compare [--dimension query]
marketing-cli gsc quick-wins [--limit 25]
marketing-cli gsc ctr-opportunities [--limit 25]
marketing-cli gsc new-keywords [--limit 25]
marketing-cli gsc coverage
```

## LinkedIn

```bash
marketing-cli linkedin login --client-id ID --client-secret SECRET
marketing-cli linkedin logout
marketing-cli linkedin status
marketing-cli linkedin profile
marketing-cli linkedin post "Your post text here"
marketing-cli linkedin posts [--limit 10]
marketing-cli linkedin traffic
marketing-cli linkedin pages [--limit 25]
marketing-cli linkedin compare
marketing-cli linkedin draft-post "topic" [--type educational] [--tone professional]
```

## Reddit

```bash
marketing-cli reddit search "query" [--subreddit SEO] [--sort new] [--limit 25]
marketing-cli reddit opportunities [--keywords "AI SEO,GEO"]
marketing-cli reddit subreddit SEO [--sort hot] [--limit 25]
marketing-cli reddit post <url-or-permalink>
marketing-cli reddit submit [subreddit] [--title T] [--text T]
marketing-cli reddit draft-comment <url>
```

## Twitter / X

```bash
marketing-cli twitter post "tweet text"
marketing-cli twitter traffic
marketing-cli twitter pages [--limit 25]
marketing-cli twitter compare
marketing-cli twitter draft-post "topic" [--type thread|hot-take] [--tone witty]
```

## YouTube

```bash
marketing-cli youtube traffic
marketing-cli youtube search "query" [--limit 10]
marketing-cli youtube video <id-or-url>
marketing-cli youtube comments <id-or-url> [--limit 20]
```

## Meta Ads

```bash
marketing-cli meta login --app-id ID --app-secret SECRET --ad-account-id act_XXX
marketing-cli meta logout
marketing-cli meta status
marketing-cli meta campaigns
marketing-cli meta insights [--date-range last_7d]
```

## Image Generation

```bash
marketing-cli image generate "prompt" [--output file.png] [--model google/gemini-2.0-flash-exp:free]
```

## Campaign Planning

```bash
marketing-cli plan campaign --vertical saas --landing-page https://example.com [--geos US,UK] [--budget 500]
```

## Global Flags

- `--format json|table|raw` — Output format (default: json)
- `--date-range last_7d|last_30d|last_90d|YYYY-MM-DD:YYYY-MM-DD` — Date range
- `--verbose` — Debug HTTP requests
- `--help` — Show help
