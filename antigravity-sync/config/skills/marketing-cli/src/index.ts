#!/usr/bin/env bun
import { extractRuntimeOptions, parseArgs } from "./args";
import { runAds } from "./commands/ads";
import { runAnalytics } from "./commands/analytics";
import { runAuth } from "./commands/auth";
import { runGsc } from "./commands/gsc";
import { runImage } from "./commands/image";
import { runLinkedin } from "./commands/linkedin";
import { runMeta } from "./commands/meta";
import { runPlan } from "./commands/plan";
import { runReddit } from "./commands/reddit";
import { runTwitter } from "./commands/twitter";
import { runYoutube } from "./commands/youtube";
import { loadConfig } from "./config";
import { createAdsRequester, createGoogleRequester } from "./http";
import { printError, printOutput } from "./output";
import type { CliContext, MarketingConfig, OAuthTokens, ParsedArgs } from "./types";

function printHelp(): void {
  process.stdout.write("marketing-cli — Marketing CLI for Ads, Analytics, SEO, Social & Content\n\n");
  process.stdout.write("Usage:\n");
  process.stdout.write("  marketing-cli <command> [subcommand] [options]\n\n");

  process.stdout.write("Commands:\n\n");

  process.stdout.write("  auth\n");
  process.stdout.write("    login           Open browser for Google OAuth\n");
  process.stdout.write("    status          Show connection status\n");
  process.stdout.write("    logout          Clear tokens\n");
  process.stdout.write("    set-defaults    --ga-property --gsc-site --dashboard-url --dashboard-password --openrouter-api-key\n\n");

  process.stdout.write("  ads\n");
  process.stdout.write("    accounts list                    List accessible accounts\n");
  process.stdout.write("    campaigns list [--status S]       List campaigns\n");
  process.stdout.write("    campaigns get <id>                Campaign details + metrics\n");
  process.stdout.write("    campaigns update <id> [--status S] [--budget N]  Update status/budget\n");
  process.stdout.write("    campaigns create --from-plan F    Create from plan JSON\n");
  process.stdout.write("    ad-groups list [--campaign C]      List ad groups\n");
  process.stdout.write("    ad-groups ads <campaign-id>        List ads in campaign\n");
  process.stdout.write("    ad-groups keywords <campaign-id>   List keywords in campaign\n");
  process.stdout.write("    assets list <campaign-id>         List asset group assets\n");
  process.stdout.write("    assets add <campaign-id> --type T --value V  Add text asset\n");
  process.stdout.write("    assets remove <resource-name>     Remove asset from group\n");
  process.stdout.write("    performance [--date-range R]      Account-level metrics\n");
  process.stdout.write("    search-terms [--campaign C] [--limit N]  Search terms report\n");
  process.stdout.write("    wasted-spend [--threshold N]             Zero-conversion spend (default 500)\n");
  process.stdout.write("    asset-performance <campaign-id>   Asset performance labels\n");
  process.stdout.write("    geo-performance [--campaign C] [--limit N]  Spend by geo\n");
  process.stdout.write("    device-performance [--campaign C]         Spend by device\n");
  process.stdout.write("    compare [--campaign C]                   Period-over-period changes\n");
  process.stdout.write("    recommendations [--type T]               Google optimization suggestions\n");
  process.stdout.write("    keywords ideas --seed K [--url U] [--geo G]  Keyword suggestions\n");
  process.stdout.write("    keywords volume --keywords K [--geo G]   Historical search volume\n");
  process.stdout.write("    geo list <campaign-id>                   List location targets\n");
  process.stdout.write("    geo set <campaign-id> --locations IN,US  Replace all location targets\n");
  process.stdout.write("    geo add <campaign-id> --location IN      Add location target\n");
  process.stdout.write("    geo remove <campaign-id> --location US   Remove location target\n\n");

  process.stdout.write("  analytics\n");
  process.stdout.write("    properties list                   List GA4 properties\n");
  process.stdout.write("    report [--metrics M] [--dimensions D]\n");
  process.stdout.write("    realtime                          Active users\n");
  process.stdout.write("    llm-referrals                     AI/LLM referral traffic\n");
  process.stdout.write("    top-pages [--limit N]             Most visited pages\n");
  process.stdout.write("    sources                           Traffic by source/medium\n");
  process.stdout.write("    conversions                       Conversions by source\n");
  process.stdout.write("    landing-pages [--limit N]         Top entry pages\n");
  process.stdout.write("    countries [--limit N]             Traffic by country\n");
  process.stdout.write("    compare                           Period-over-period comparison\n\n");

  process.stdout.write("  gsc\n");
  process.stdout.write("    sites list                        Verified sites\n");
  process.stdout.write("    performance [--site S]             Search performance\n");
  process.stdout.write("    inspect <url> [--site S]           URL indexing state\n");
  process.stdout.write("    request-indexing <url>             Request Google to index/re-index a URL\n");
  process.stdout.write("    sitemaps list [--site S]           Sitemaps\n");
  process.stdout.write("    top-keywords [--limit N]           Top ranking keywords\n");
  process.stdout.write("    top-pages [--limit N]              Top pages by clicks\n");
  process.stdout.write("    rank-keyword <kw>                  Rank + pages for a keyword\n");
  process.stdout.write("    rank-page <url>                    Keywords ranking for a page\n");
  process.stdout.write("    compare [--dimension D]            Period-over-period changes\n");
  process.stdout.write("    quick-wins [--limit N]             Keywords near page 1 (pos 4-20)\n");
  process.stdout.write("    ctr-opportunities [--limit N]      High impressions, low CTR\n");
  process.stdout.write("    new-keywords [--limit N]           Newly ranking keywords\n");
  process.stdout.write("    coverage                           Index coverage from sitemaps\n\n");

  process.stdout.write("  reddit\n");
  process.stdout.write("    search <query> [--subreddit S]     Search Reddit posts\n");
  process.stdout.write("    opportunities [--keywords K]       Find GEO/AEO comment opportunities\n");
  process.stdout.write("    subreddit <name> [--sort S]        Browse subreddit posts\n");
  process.stdout.write("    post <url>                         Get post + comments\n");
  process.stdout.write("    submit [subreddit] [--title T] [--text T]  Open Reddit submit in browser\n");
  process.stdout.write("    draft-comment <url>                Get context for drafting a reply\n\n");

  process.stdout.write("  linkedin\n");
  process.stdout.write("    login --client-id ID --client-secret S   LinkedIn OAuth login\n");
  process.stdout.write("    logout                             Clear LinkedIn tokens\n");
  process.stdout.write("    status                             LinkedIn auth status\n");
  process.stdout.write("    profile                            Your LinkedIn profile\n");
  process.stdout.write("    post <text>                        Publish a post to LinkedIn\n");
  process.stdout.write("    posts [--limit N]                  Your recent LinkedIn posts\n");
  process.stdout.write("    traffic                            LinkedIn referral traffic (GA4)\n");
  process.stdout.write("    pages [--limit N]                  Pages getting LinkedIn traffic\n");
  process.stdout.write("    compare                            Period-over-period LinkedIn traffic\n");
  process.stdout.write("    draft-post <topic> [--type T]      Draft a LinkedIn post\n\n");

  process.stdout.write("  meta\n");
  process.stdout.write("    login --app-id ID --app-secret S --ad-account-id act_XXX   Meta OAuth login\n");
  process.stdout.write("    logout                             Clear Meta tokens\n");
  process.stdout.write("    status                             Meta auth status + token expiry\n");
  process.stdout.write("    campaigns                          Active Meta campaigns\n");
  process.stdout.write("    insights [--date-range R]           Campaign insights\n\n");

  process.stdout.write("  twitter\n");
  process.stdout.write("    post <text>                        Open X compose in browser\n");
  process.stdout.write("    traffic                            X/Twitter referral traffic (GA4)\n");
  process.stdout.write("    pages [--limit N]                  Pages getting X traffic\n");
  process.stdout.write("    compare                            Period-over-period X traffic\n");
  process.stdout.write("    draft-post <topic> [--type T]      Draft a tweet or thread\n\n");

  process.stdout.write("  youtube\n");
  process.stdout.write("    traffic                            YouTube referral traffic (GA4)\n");
  process.stdout.write("    search <query> [--limit N]         Search YouTube videos\n");
  process.stdout.write("    video <id-or-url>                  Get video details + stats\n");
  process.stdout.write("    comments <id-or-url> [--limit N]   Get video comments\n\n");

  process.stdout.write("  image\n");
  process.stdout.write("    generate <prompt> [--output F]     Generate image via OpenRouter (Gemini)\n\n");

  process.stdout.write("  plan\n");
  process.stdout.write("    campaign --vertical V --landing-page URL [--geos G] [--budget B]\n\n");

  process.stdout.write("Global flags:\n");
  process.stdout.write("  --format json|table|raw    Output format (default: json)\n");
  process.stdout.write("  --date-range R             last_7d|last_30d|last_90d|YYYY-MM-DD:YYYY-MM-DD\n");
  process.stdout.write("  --verbose                  Debug HTTP requests\n");
  process.stdout.write("  --help                     Show this help\n");
}

function requireConfig(config: MarketingConfig | null): MarketingConfig {
  if (!config) {
    throw new Error("Not configured. Run: marketing-cli auth login");
  }
  return config;
}

function requireTokens(config: MarketingConfig): OAuthTokens {
  if (!config.tokens) {
    throw new Error("Not logged in. Run: marketing-cli auth login");
  }
  return config.tokens;
}

function buildSubParsed(parsed: ParsedArgs): ParsedArgs {
  return { positionals: parsed.positionals.slice(1), options: parsed.options };
}

async function main(): Promise<void> {
  const parsed = parseArgs(process.argv.slice(2));
  const runtime = extractRuntimeOptions(parsed);
  const command = parsed.positionals[0];

  if (!command || runtime.help) {
    printHelp();
    return;
  }

  const savedConfig = await loadConfig();

  const ctx: CliContext = {
    config: savedConfig,
    runtime,
    ensureConfig: () => requireConfig(savedConfig),
    ensureTokens: () => requireTokens(requireConfig(savedConfig)),
    googleRequest: savedConfig
      ? createGoogleRequester(savedConfig, runtime)
      : async () => { throw new Error("Not logged in."); },
    adsRequest: savedConfig
      ? createAdsRequester(savedConfig, runtime)
      : async () => { throw new Error("Not logged in."); },
  };

  const subParsed = buildSubParsed(parsed);
  let output: unknown;

  switch (command) {
    case "auth":
      output = await runAuth(subParsed, ctx);
      break;
    case "ads":
      ctx.ensureTokens();
      output = await runAds(subParsed, ctx);
      break;
    case "analytics":
      ctx.ensureTokens();
      output = await runAnalytics(subParsed, ctx);
      break;
    case "gsc":
      ctx.ensureTokens();
      output = await runGsc(subParsed, ctx);
      break;
    case "reddit":
      output = await runReddit(subParsed, ctx);
      break;
    case "linkedin":
      output = await runLinkedin(subParsed, ctx);
      break;
    case "meta":
      output = await runMeta(subParsed, ctx);
      break;
    case "twitter":
      output = await runTwitter(subParsed, ctx);
      break;
    case "youtube":
      ctx.ensureTokens();
      output = await runYoutube(subParsed, ctx);
      break;
    case "image":
      output = await runImage(subParsed, ctx);
      break;
    case "plan":
      output = await runPlan(subParsed, ctx);
      break;
    default:
      throw new Error(`Unknown command '${command}'`);
  }

  if (output !== undefined) {
    printOutput(output, runtime.format);
  }
}

main().catch((error) => {
  printError(error instanceof Error ? error.message : "Unknown error");
  process.exitCode = 1;
});
