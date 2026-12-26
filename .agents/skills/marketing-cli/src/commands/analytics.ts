import { optionAsString } from "../args";
import type { CliContext, ParsedArgs } from "../types";
import { parseDateRange, parsePreviousPeriod } from "./utils";

const GA_DATA_API = "https://analyticsdata.googleapis.com/v1beta";
const GA_ADMIN_API = "https://analyticsadmin.googleapis.com/v1beta";

const LLM_REFERRAL_SOURCES = [
  "chat.openai.com",
  "chatgpt.com",
  "perplexity.ai",
  "claude.ai",
  "gemini.google.com",
  "copilot.microsoft.com",
  "you.com",
  "phind.com",
  "consensus.app",
  "poe.com",
  "meta.ai",
  "labs.google",
];

export async function runAnalytics(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0];
  if (!action) throw new Error("Usage: marketing-cli analytics <properties|report|realtime|llm-referrals|top-pages|sources|conversions|landing-pages|countries|compare>");

  ctx.ensureConfig();

  switch (action) {
    case "properties":
      return analyticsProperties(parsed, ctx);
    case "report":
      return analyticsReport(parsed, ctx);
    case "realtime":
      return analyticsRealtime(parsed, ctx);
    case "llm-referrals":
      return analyticsLlmReferrals(parsed, ctx);
    case "top-pages":
      return analyticsTopPages(parsed, ctx);
    case "sources":
      return analyticsSources(parsed, ctx);
    case "conversions":
      return analyticsConversions(parsed, ctx);
    case "landing-pages":
      return analyticsLandingPages(parsed, ctx);
    case "countries":
      return analyticsCountries(parsed, ctx);
    case "compare":
      return analyticsCompare(parsed, ctx);
    default:
      throw new Error(`Unknown analytics action '${action}'`);
  }
}

async function analyticsProperties(_parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  return ctx.googleRequest({
    method: "GET",
    url: `${GA_ADMIN_API}/accountSummaries`,
  });
}

async function analyticsReport(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required (e.g. properties/123456)");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const metrics = (optionAsString(parsed.options, "metrics") || "sessions,totalUsers,screenPageViews").split(",");
  const dimensions = (optionAsString(parsed.options, "dimensions") || "date").split(",");

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [{ startDate, endDate }],
      metrics: metrics.map((name) => ({ name: name.trim() })),
      dimensions: dimensions.map((name) => ({ name: name.trim() })),
    },
  });
}

async function analyticsRealtime(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runRealtimeReport`,
    body: {
      metrics: [{ name: "activeUsers" }],
      dimensions: [{ name: "country" }],
    },
  });
}

async function analyticsLlmReferrals(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");

  const filter = {
    orGroup: {
      expressions: LLM_REFERRAL_SOURCES.map((source) => ({
        filter: {
          fieldName: "sessionSource",
          stringFilter: {
            matchType: "CONTAINS",
            value: source,
            caseSensitive: false,
          },
        },
      })),
    },
  };

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [{ startDate, endDate }],
      metrics: [
        { name: "sessions" },
        { name: "totalUsers" },
        { name: "screenPageViews" },
        { name: "averageSessionDuration" },
        { name: "bounceRate" },
      ],
      dimensions: [
        { name: "sessionSource" },
      ],
      dimensionFilter: filter,
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
    },
  });
}

async function analyticsTopPages(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const limit = Number(optionAsString(parsed.options, "limit") || "25");

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [{ startDate, endDate }],
      metrics: [
        { name: "screenPageViews" },
        { name: "sessions" },
        { name: "averageSessionDuration" },
        { name: "bounceRate" },
        { name: "totalUsers" },
      ],
      dimensions: [{ name: "pagePath" }],
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit,
    },
  });
}

async function analyticsSources(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [{ startDate, endDate }],
      metrics: [
        { name: "sessions" },
        { name: "totalUsers" },
        { name: "screenPageViews" },
        { name: "bounceRate" },
        { name: "averageSessionDuration" },
      ],
      dimensions: [
        { name: "sessionSource" },
        { name: "sessionMedium" },
      ],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit: 50,
    },
  });
}

async function analyticsConversions(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [{ startDate, endDate }],
      metrics: [
        { name: "sessions" },
        { name: "conversions" },
        { name: "totalUsers" },
        { name: "userConversionRate" },
      ],
      dimensions: [
        { name: "sessionSource" },
        { name: "sessionMedium" },
      ],
      orderBys: [{ metric: { metricName: "conversions" }, desc: true }],
      limit: 50,
    },
  });
}

async function analyticsLandingPages(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const limit = Number(optionAsString(parsed.options, "limit") || "25");

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [{ startDate, endDate }],
      metrics: [
        { name: "sessions" },
        { name: "totalUsers" },
        { name: "bounceRate" },
        { name: "averageSessionDuration" },
        { name: "screenPageViews" },
      ],
      dimensions: [{ name: "landingPage" }],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit,
    },
  });
}

async function analyticsCountries(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const limit = Number(optionAsString(parsed.options, "limit") || "25");

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [{ startDate, endDate }],
      metrics: [
        { name: "sessions" },
        { name: "totalUsers" },
        { name: "screenPageViews" },
        { name: "bounceRate" },
        { name: "averageSessionDuration" },
        { name: "conversions" },
      ],
      dimensions: [{ name: "country" }],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit,
    },
  });
}

async function analyticsCompare(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");

  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const prev = parsePreviousPeriod(startDate, endDate);

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [
        { startDate, endDate },
        { startDate: prev.startDate, endDate: prev.endDate },
      ],
      metrics: [
        { name: "sessions" },
        { name: "totalUsers" },
        { name: "screenPageViews" },
        { name: "bounceRate" },
        { name: "averageSessionDuration" },
        { name: "conversions" },
      ],
      dimensions: [{ name: "date" }],
      orderBys: [{ dimension: { dimensionName: "date" }, desc: true }],
    },
  });
}
