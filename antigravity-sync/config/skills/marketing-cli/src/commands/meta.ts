import { optionAsString } from "../args";
import { saveConfig } from "../config";
import { buildMetaAuthUrl, exchangeMetaCode, refreshMetaToken, waitForAuthCode } from "../oauth";
import type { CliContext, MetaAdsConfig, ParsedArgs } from "../types";
import { parseDateRange } from "./utils";

const META_GRAPH = "https://graph.facebook.com/v21.0";

export async function runMeta(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0] || "status";

  switch (action) {
    case "login":
      return metaLogin(parsed, ctx);
    case "logout":
      return metaLogout(ctx);
    case "status":
      return metaStatus(ctx);
    case "campaigns":
      return metaCampaigns(parsed, ctx);
    case "insights":
      return metaInsights(parsed, ctx);
    default:
      throw new Error(`Unknown meta action '${action}'`);
  }
}

// --- Helpers ---

function ensureMeta(ctx: CliContext): MetaAdsConfig {
  const config = ctx.ensureConfig();
  if (!config.meta?.tokens) {
    throw new Error("Not logged in to Meta. Run: marketing-cli meta login");
  }
  return config.meta;
}

async function metaRequest(
  ctx: CliContext,
  path: string,
  params?: Record<string, string>,
): Promise<unknown> {
  const config = ctx.ensureConfig();
  const meta = ensureMeta(ctx);

  // Warn if token expires within 7 days
  const daysLeft = Math.floor((meta.tokens!.expiresAt - Date.now()) / (1000 * 60 * 60 * 24));
  if (daysLeft < 7) {
    process.stderr.write(
      `[meta] Warning: Token expires in ${daysLeft} days. Run: marketing-cli meta login\n`,
    );
  }

  const url = new URL(`${META_GRAPH}${path}`);
  url.searchParams.set("access_token", meta.tokens!.accessToken);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }
  }

  if (ctx.runtime.verbose) {
    process.stderr.write(`[meta] GET ${url.pathname}?${url.searchParams}\n`);
  }

  const response = await fetch(url.toString());
  const data = await response.json();

  if (!response.ok) {
    // Try token refresh if we get an auth error
    if (response.status === 401 || (data as { error?: { code?: number } }).error?.code === 190) {
      try {
        meta.tokens = await refreshMetaToken(meta.appId, meta.appSecret, meta.tokens!.accessToken);
        config.meta = meta;
        await saveConfig(config);
        // Retry once
        url.searchParams.set("access_token", meta.tokens.accessToken);
        const retry = await fetch(url.toString());
        if (retry.ok) return retry.json();
      } catch {
        // Refresh failed, throw original error
      }
    }
    throw new Error(`Meta API error: ${JSON.stringify(data)}`);
  }

  return data;
}

// --- Commands ---

async function metaLogin(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const existing = config.meta;

  const appId = optionAsString(parsed.options, "app-id") || existing?.appId;
  const appSecret = optionAsString(parsed.options, "app-secret") || existing?.appSecret;
  const adAccountId = optionAsString(parsed.options, "ad-account-id") || existing?.adAccountId;

  if (!appId || !appSecret) {
    throw new Error(
      "Meta credentials required. Run:\n" +
        "  marketing-cli meta login --app-id YOUR_ID --app-secret YOUR_SECRET --ad-account-id act_XXX\n\n" +
        "Create a Meta Developer App at https://developers.facebook.com/apps\n" +
        "Add 'Marketing API' product. Set redirect URL to http://localhost:8910",
    );
  }
  if (!adAccountId) {
    throw new Error("--ad-account-id is required (e.g. act_1397924851642548)");
  }

  const authUrl = buildMetaAuthUrl(appId);
  process.stderr.write("Opening browser for Meta authorization...\n");
  process.stderr.write(`If the browser doesn't open, visit:\n${authUrl}\n\n`);

  const { exec } = await import("node:child_process");
  exec(`open "${authUrl}"`);

  const code = await waitForAuthCode();
  const tokens = await exchangeMetaCode(appId, appSecret, code);

  config.meta = { appId, appSecret, adAccountId, tokens };
  await saveConfig(config);

  const daysLeft = Math.floor((tokens.expiresAt - Date.now()) / (1000 * 60 * 60 * 24));

  return {
    success: true,
    message: "Logged in to Meta Ads.",
    adAccountId,
    tokenExpiry: new Date(tokens.expiresAt).toISOString(),
    daysUntilExpiry: daysLeft,
  };
}

async function metaLogout(ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  delete config.meta;
  await saveConfig(config);
  return { success: true, message: "Meta tokens cleared." };
}

async function metaStatus(ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  if (!config.meta?.tokens) {
    return { metaLoggedIn: false };
  }
  const daysLeft = Math.floor((config.meta.tokens.expiresAt - Date.now()) / (1000 * 60 * 60 * 24));
  return {
    metaLoggedIn: true,
    adAccountId: config.meta.adAccountId,
    tokenExpiry: new Date(config.meta.tokens.expiresAt).toISOString(),
    expired: Date.now() > config.meta.tokens.expiresAt,
    daysUntilExpiry: daysLeft,
  };
}

async function metaCampaigns(_parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const meta = ensureMeta(ctx);
  return metaRequest(ctx, `/${meta.adAccountId}/campaigns`, {
    fields: "id,name,status,objective,daily_budget,lifetime_budget,start_time,stop_time",
    effective_status: '["ACTIVE"]',
  });
}

async function metaInsights(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const meta = ensureMeta(ctx);
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_7d");

  return metaRequest(ctx, `/${meta.adAccountId}/insights`, {
    fields: "campaign_name,impressions,clicks,spend,cpc,ctr,reach,actions",
    level: "campaign",
    time_range: JSON.stringify({ since: startDate, until: endDate }),
  });
}
