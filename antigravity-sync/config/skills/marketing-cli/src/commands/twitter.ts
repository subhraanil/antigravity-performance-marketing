import { optionAsString } from "../args";
import type { CliContext, ParsedArgs } from "../types";
import { parseDateRange } from "./utils";

const GA_DATA_API = "https://analyticsdata.googleapis.com/v1beta";

export async function runTwitter(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0] || "traffic";

  switch (action) {
    case "post":
      return twitterPost(parsed);
    case "traffic":
      ctx.ensureTokens();
      return twitterTraffic(parsed, ctx);
    case "pages":
      ctx.ensureTokens();
      return twitterPages(parsed, ctx);
    case "compare":
      ctx.ensureTokens();
      return twitterCompare(parsed, ctx);
    case "draft-post":
      return twitterDraftPost(parsed, ctx);
    default:
      throw new Error(`Unknown twitter action '${action}'`);
  }
}

// --- Post via browser ---

async function twitterPost(parsed: ParsedArgs): Promise<unknown> {
  const text = parsed.positionals.slice(1).join(" ") || optionAsString(parsed.options, "text");
  if (!text) {
    throw new Error("Usage: marketing-cli twitter post <text>");
  }

  const url = `https://x.com/compose/post?text=${encodeURIComponent(text)}`;
  process.stderr.write("Opening X/Twitter compose in browser...\n");

  const { exec } = await import("node:child_process");
  exec(`open "${url}"`);

  return { success: true, message: "Opened X compose in browser.", text };
}

// --- GA4 Traffic commands ---

function getProperty(parsed: ParsedArgs, ctx: CliContext): string {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");
  return property;
}

const TWITTER_FILTER = {
  orGroup: {
    expressions: [
      {
        filter: {
          fieldName: "sessionSource",
          stringFilter: { matchType: "EXACT", value: "t.co", caseSensitive: false },
        },
      },
      {
        filter: {
          fieldName: "sessionSource",
          stringFilter: { matchType: "EXACT", value: "twitter.com", caseSensitive: false },
        },
      },
      {
        filter: {
          fieldName: "sessionSource",
          stringFilter: { matchType: "EXACT", value: "twitter", caseSensitive: false },
        },
      },
      {
        filter: {
          fieldName: "sessionSource",
          stringFilter: { matchType: "EXACT", value: "x.com", caseSensitive: false },
        },
      },
    ],
  },
};

async function twitterTraffic(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const property = getProperty(parsed, ctx);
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
        { name: "averageSessionDuration" },
        { name: "bounceRate" },
        { name: "engagedSessions" },
        { name: "conversions" },
      ],
      dimensions: [{ name: "sessionSource" }, { name: "sessionMedium" }],
      dimensionFilter: TWITTER_FILTER,
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
    },
  });
}

async function twitterPages(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const property = getProperty(parsed, ctx);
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
        { name: "averageSessionDuration" },
        { name: "bounceRate" },
      ],
      dimensions: [{ name: "landingPage" }],
      dimensionFilter: TWITTER_FILTER,
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit,
    },
  });
}

async function twitterDraftPost(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const topic = parsed.positionals[1] || optionAsString(parsed.options, "topic");
  if (!topic) throw new Error("Usage: marketing-cli twitter draft-post <topic> [--type thread|hot-take|data|engagement] [--tone witty|professional|casual]");

  const postType = optionAsString(parsed.options, "type") || "hot-take";
  const tone = optionAsString(parsed.options, "tone") || "witty";

  return {
    topic,
    platform: "Twitter/X",
    guidelines: {
      postType,
      tone,
      format: postType === "thread"
        ? [
            "Start with a hook tweet that gets retweets",
            "Number each tweet (1/, 2/, etc.)",
            "5-10 tweets max",
            "Each tweet should stand on its own",
            "End with a summary + CTA",
            "Add 1-2 hashtags on the first tweet only",
          ]
        : [
            "Keep under 280 characters",
            "Lead with the insight or hot take",
            "Be opinionated — lukewarm takes don't get engagement",
            "Use line breaks for emphasis",
            "1-2 hashtags maximum",
          ],
      contentPillars: [
        "Hot takes on AI search trends",
        "Data points about AI citations and visibility",
        "Commentary on AI platform updates (ChatGPT, Perplexity, Gemini)",
        "SEO industry shifts and predictions",
        "Quick tips and actionable insights",
      ],
      doNot: [
        "Don't use more than 2 hashtags",
        "Don't be corporate — X rewards personality",
        "Don't thread unless the topic needs it",
        "Don't tag accounts for engagement bait",
      ],
    },
    prompt: `Draft a ${tone} Twitter/X ${postType === "thread" ? "thread" : "tweet"} about "${topic}". Make it ${tone}, insightful, and optimized for X engagement. ${postType === "thread" ? "Create a 5-7 tweet thread." : "Keep it under 280 characters."} Be opinionated.`,
  };
}

async function twitterCompare(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const property = getProperty(parsed, ctx);
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");

  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const prevEnd = new Date(start);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevStart.getDate() - days);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  return ctx.googleRequest({
    method: "POST",
    url: `${GA_DATA_API}/${property}:runReport`,
    body: {
      dateRanges: [
        { startDate, endDate },
        { startDate: fmt(prevStart), endDate: fmt(prevEnd) },
      ],
      metrics: [
        { name: "sessions" },
        { name: "totalUsers" },
        { name: "screenPageViews" },
        { name: "bounceRate" },
        { name: "averageSessionDuration" },
        { name: "engagedSessions" },
        { name: "conversions" },
      ],
      dimensions: [{ name: "date" }],
      dimensionFilter: TWITTER_FILTER,
      orderBys: [{ dimension: { dimensionName: "date" }, desc: true }],
    },
  });
}
