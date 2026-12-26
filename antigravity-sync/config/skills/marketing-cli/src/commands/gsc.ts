import { optionAsString } from "../args";
import type { CliContext, ParsedArgs } from "../types";
import { parseDateRange, parsePreviousPeriod } from "./utils";

export async function runGsc(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0];
  if (!action) throw new Error("Usage: marketing-cli gsc <sites|performance|inspect|request-indexing|sitemaps|top-keywords|top-pages|rank-keyword|rank-page|compare|quick-wins|ctr-opportunities|new-keywords|coverage>");

  ctx.ensureConfig();

  switch (action) {
    case "sites":
      return gscSites(parsed, ctx);
    case "performance":
      return gscPerformance(parsed, ctx);
    case "inspect":
      return gscInspect(parsed, ctx);
    case "request-indexing":
      return gscRequestIndexing(parsed, ctx);
    case "sitemaps":
      return gscSitemaps(parsed, ctx);
    case "top-keywords":
      return gscTopKeywords(parsed, ctx);
    case "top-pages":
      return gscTopPages(parsed, ctx);
    case "rank-keyword":
      return gscRankKeyword(parsed, ctx);
    case "rank-page":
      return gscRankPage(parsed, ctx);
    case "compare":
      return gscCompare(parsed, ctx);
    case "quick-wins":
      return gscQuickWins(parsed, ctx);
    case "ctr-opportunities":
      return gscCtrOpportunities(parsed, ctx);
    case "new-keywords":
      return gscNewKeywords(parsed, ctx);
    case "coverage":
      return gscCoverage(parsed, ctx);
    default:
      throw new Error(`Unknown gsc action '${action}'`);
  }
}

async function gscSites(_parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  return ctx.googleRequest({
    method: "GET",
    url: "https://www.googleapis.com/webmasters/v3/sites",
  });
}

async function gscPerformance(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required (or set default: marketing-cli auth set-defaults --gsc-site <url>)");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const dimensions = optionAsString(parsed.options, "dimensions")?.split(",") || ["query"];

  return ctx.googleRequest({
    method: "POST",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    body: {
      startDate,
      endDate,
      dimensions,
      rowLimit: 25,
    },
  });
}

async function gscInspect(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const url = parsed.positionals[1];
  if (!url) throw new Error("Usage: marketing-cli gsc inspect <url>");
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  return ctx.googleRequest({
    method: "POST",
    url: "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
    body: {
      inspectionUrl: url,
      siteUrl: site,
    },
  });
}

async function gscRequestIndexing(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const url = parsed.positionals[1];
  if (!url) throw new Error("Usage: marketing-cli gsc request-indexing <url> [--site S]");

  return ctx.googleRequest({
    method: "POST",
    url: "https://indexing.googleapis.com/v3/urlNotifications:publish",
    body: {
      url,
      type: "URL_UPDATED",
    },
  });
}

async function gscSitemaps(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  return ctx.googleRequest({
    method: "GET",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/sitemaps`,
  });
}

async function gscTopKeywords(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const limit = Number(optionAsString(parsed.options, "limit") || "10");

  return ctx.googleRequest({
    method: "POST",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    body: {
      startDate,
      endDate,
      dimensions: ["query"],
      rowLimit: limit,
      type: "web",
    },
  });
}

async function gscRankKeyword(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const keyword = parsed.positionals[1];
  if (!keyword) throw new Error("Usage: marketing-cli gsc rank-keyword <keyword> [--site S]");
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");

  return ctx.googleRequest({
    method: "POST",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    body: {
      startDate,
      endDate,
      dimensions: ["query", "page"],
      dimensionFilterGroups: [{
        filters: [{
          dimension: "query",
          operator: "contains",
          expression: keyword,
        }],
      }],
      rowLimit: 25,
      type: "web",
    },
  });
}

async function gscRankPage(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const page = parsed.positionals[1];
  if (!page) throw new Error("Usage: marketing-cli gsc rank-page <url> [--site S]");
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");

  return ctx.googleRequest({
    method: "POST",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    body: {
      startDate,
      endDate,
      dimensions: ["query", "page"],
      dimensionFilterGroups: [{
        filters: [{
          dimension: "page",
          operator: "contains",
          expression: page,
        }],
      }],
      rowLimit: 25,
      type: "web",
    },
  });
}

async function gscTopPages(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const limit = Number(optionAsString(parsed.options, "limit") || "10");

  return ctx.googleRequest({
    method: "POST",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    body: {
      startDate,
      endDate,
      dimensions: ["page"],
      rowLimit: limit,
      type: "web",
    },
  });
}

interface GscRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

async function gscCompare(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const dimension = optionAsString(parsed.options, "dimension") || "query";
  const limit = Number(optionAsString(parsed.options, "limit") || "25");
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const prev = parsePreviousPeriod(startDate, endDate);
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`;

  const [current, previous] = await Promise.all([
    ctx.googleRequest({ method: "POST", url, body: { startDate, endDate, dimensions: [dimension], rowLimit: 500, type: "web" } }) as Promise<{ rows?: GscRow[] }>,
    ctx.googleRequest({ method: "POST", url, body: { startDate: prev.startDate, endDate: prev.endDate, dimensions: [dimension], rowLimit: 500, type: "web" } }) as Promise<{ rows?: GscRow[] }>,
  ]);

  const prevMap = new Map<string, GscRow>();
  for (const row of previous.rows || []) prevMap.set(row.keys[0], row);

  const compared = (current.rows || []).map((row) => {
    const key = row.keys[0];
    const prev = prevMap.get(key);
    return {
      [dimension]: key,
      clicks: row.clicks,
      clicksDelta: prev ? row.clicks - prev.clicks : row.clicks,
      impressions: row.impressions,
      impressionsDelta: prev ? row.impressions - prev.impressions : row.impressions,
      ctr: Math.round(row.ctr * 10000) / 100,
      position: Math.round(row.position * 10) / 10,
      positionDelta: prev ? Math.round((prev.position - row.position) * 10) / 10 : null,
      isNew: !prev,
    };
  });

  compared.sort((a, b) => Math.abs(b.clicksDelta) - Math.abs(a.clicksDelta));

  return {
    period: { startDate, endDate },
    previousPeriod: prev,
    rows: compared.slice(0, limit),
  };
}

async function gscQuickWins(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const limit = Number(optionAsString(parsed.options, "limit") || "25");
  const minPosition = Number(optionAsString(parsed.options, "min-position") || "4");
  const maxPosition = Number(optionAsString(parsed.options, "max-position") || "20");

  const result = await ctx.googleRequest({
    method: "POST",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    body: { startDate, endDate, dimensions: ["query", "page"], rowLimit: 500, type: "web" },
  }) as { rows?: GscRow[] };

  const quickWins = (result.rows || [])
    .filter((row) => row.position >= minPosition && row.position <= maxPosition)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, limit)
    .map((row) => ({
      keyword: row.keys[0],
      page: row.keys[1],
      position: Math.round(row.position * 10) / 10,
      impressions: row.impressions,
      clicks: row.clicks,
      ctr: Math.round(row.ctr * 10000) / 100,
    }));

  return { quickWins };
}

async function gscCtrOpportunities(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const limit = Number(optionAsString(parsed.options, "limit") || "25");

  const result = await ctx.googleRequest({
    method: "POST",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    body: { startDate, endDate, dimensions: ["query", "page"], rowLimit: 500, type: "web" },
  }) as { rows?: GscRow[] };

  const rows = result.rows || [];
  const avgCtr = rows.length > 0 ? rows.reduce((sum, r) => sum + r.ctr, 0) / rows.length : 0;

  const opportunities = rows
    .filter((row) => row.ctr < avgCtr && row.impressions > 10 && row.position <= 10)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, limit)
    .map((row) => ({
      keyword: row.keys[0],
      page: row.keys[1],
      position: Math.round(row.position * 10) / 10,
      impressions: row.impressions,
      clicks: row.clicks,
      ctr: Math.round(row.ctr * 10000) / 100,
      avgCtr: Math.round(avgCtr * 10000) / 100,
      potentialClicks: Math.round(row.impressions * avgCtr) - row.clicks,
    }));

  return { avgCtr: Math.round(avgCtr * 10000) / 100, opportunities };
}

async function gscNewKeywords(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const limit = Number(optionAsString(parsed.options, "limit") || "25");
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const prev = parsePreviousPeriod(startDate, endDate);
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`;

  const [current, previous] = await Promise.all([
    ctx.googleRequest({ method: "POST", url, body: { startDate, endDate, dimensions: ["query"], rowLimit: 500, type: "web" } }) as Promise<{ rows?: GscRow[] }>,
    ctx.googleRequest({ method: "POST", url, body: { startDate: prev.startDate, endDate: prev.endDate, dimensions: ["query"], rowLimit: 500, type: "web" } }) as Promise<{ rows?: GscRow[] }>,
  ]);

  const prevKeywords = new Set((previous.rows || []).map((r) => r.keys[0]));

  const newKeywords = (current.rows || [])
    .filter((row) => !prevKeywords.has(row.keys[0]))
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, limit)
    .map((row) => ({
      keyword: row.keys[0],
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: Math.round(row.ctr * 10000) / 100,
      position: Math.round(row.position * 10) / 10,
    }));

  return {
    period: { startDate, endDate },
    previousPeriod: prev,
    newKeywords,
  };
}

async function gscCoverage(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const site = optionAsString(parsed.options, "site") || config.defaults?.gscSiteUrl;
  if (!site) throw new Error("--site is required");

  const sitemaps = await ctx.googleRequest({
    method: "GET",
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/sitemaps`,
  }) as { sitemap?: Array<{ path: string; lastSubmitted: string; isPending: boolean; lastDownloaded: string; contents: Array<{ type: string; submitted: string; indexed: string }> }> };

  const summary = (sitemaps.sitemap || []).map((sm) => ({
    path: sm.path,
    lastSubmitted: sm.lastSubmitted,
    lastDownloaded: sm.lastDownloaded,
    isPending: sm.isPending,
    contents: (sm.contents || []).map((c) => ({
      type: c.type,
      submitted: Number(c.submitted),
      indexed: Number(c.indexed),
      indexRate: Number(c.submitted) > 0
        ? Math.round((Number(c.indexed) / Number(c.submitted)) * 10000) / 100
        : 0,
    })),
  }));

  const totals = summary.reduce(
    (acc, sm) => {
      for (const c of sm.contents) {
        acc.submitted += c.submitted;
        acc.indexed += c.indexed;
      }
      return acc;
    },
    { submitted: 0, indexed: 0 },
  );

  return {
    totals: {
      ...totals,
      indexRate: totals.submitted > 0 ? Math.round((totals.indexed / totals.submitted) * 10000) / 100 : 0,
    },
    sitemaps: summary,
  };
}
