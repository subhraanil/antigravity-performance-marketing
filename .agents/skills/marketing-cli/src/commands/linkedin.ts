import { optionAsString } from "../args";
import { saveConfig } from "../config";
import {
  buildLinkedInAuthUrl,
  exchangeLinkedInCode,
  refreshLinkedInToken,
  waitForAuthCode,
} from "../oauth";
import type { CliContext, LinkedInConfig, ParsedArgs } from "../types";
import { parseDateRange } from "./utils";

const GA_DATA_API = "https://analyticsdata.googleapis.com/v1beta";
const LINKEDIN_API = "https://api.linkedin.com";
const LINKEDIN_VERSION = "202601";

export async function runLinkedin(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0] || "traffic";

  switch (action) {
    // LinkedIn API commands
    case "login":
      return linkedinLogin(parsed, ctx);
    case "logout":
      return linkedinLogout(ctx);
    case "status":
      return linkedinStatus(ctx);
    case "profile":
      return linkedinProfile(ctx);
    case "post":
      return linkedinPost(parsed, ctx);
    case "posts":
      return linkedinPosts(parsed, ctx);
    // GA4 traffic commands
    case "traffic":
      ctx.ensureTokens();
      return linkedinTraffic(parsed, ctx);
    case "pages":
      ctx.ensureTokens();
      return linkedinPages(parsed, ctx);
    case "compare":
      ctx.ensureTokens();
      return linkedinCompare(parsed, ctx);
    case "draft-post":
      return linkedinDraftPost(parsed, ctx);
    default:
      throw new Error(`Unknown linkedin action '${action}'`);
  }
}

// --- LinkedIn API helpers ---

function ensureLinkedIn(ctx: CliContext): LinkedInConfig {
  const config = ctx.ensureConfig();
  if (!config.linkedin?.tokens) {
    throw new Error("Not logged in to LinkedIn. Run: marketing-cli linkedin login");
  }
  return config.linkedin;
}

async function linkedinRequest(
  ctx: CliContext,
  method: string,
  path: string,
  body?: unknown
): Promise<unknown> {
  const config = ctx.ensureConfig();
  const li = ensureLinkedIn(ctx);

  // Refresh if expired (5 min buffer)
  if (Date.now() > li.tokens!.expiresAt - 5 * 60 * 1000) {
    if (li.tokens!.refreshToken) {
      li.tokens = await refreshLinkedInToken(li);
      config.linkedin = li;
      await saveConfig(config);
    } else {
      throw new Error("LinkedIn token expired. Run: marketing-cli linkedin login");
    }
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${li.tokens!.accessToken}`,
    "LinkedIn-Version": LINKEDIN_VERSION,
    "X-Restli-Protocol-Version": "2.0.0",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const url = path.startsWith("http") ? path : `${LINKEDIN_API}${path}`;

  if (ctx.runtime.verbose) {
    process.stderr.write(`[linkedin] ${method} ${url}\n`);
  }

  const init: RequestInit = { method, headers };
  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  const response = await fetch(url, init);
  const contentType = response.headers.get("content-type") || "";

  // LinkedIn POST /rest/posts returns 201 with no body on success
  if (response.status === 201) {
    const postId = response.headers.get("x-restli-id");
    return { created: true, id: postId };
  }

  let payload: unknown;
  if (contentType.includes("application/json")) {
    payload = await response.json();
  } else {
    payload = await response.text();
  }

  if (!response.ok) {
    throw new Error(JSON.stringify({ status: response.status, body: payload }));
  }

  return payload;
}

// --- LinkedIn Auth commands ---

async function linkedinLogin(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const existing = config.linkedin;

  const clientId = optionAsString(parsed.options, "client-id") || existing?.clientId;
  const clientSecret = optionAsString(parsed.options, "client-secret") || existing?.clientSecret;

  if (!clientId || !clientSecret) {
    throw new Error(
      "LinkedIn credentials required. Run:\n" +
        "  marketing-cli linkedin login --client-id YOUR_ID --client-secret YOUR_SECRET\n\n" +
        "Create a LinkedIn Developer App at https://www.linkedin.com/developers/apps\n" +
        "Add 'Share on LinkedIn' and 'Sign In with LinkedIn using OpenID Connect' products.\n" +
        "Set redirect URL to http://localhost:8910"
    );
  }

  const authUrl = buildLinkedInAuthUrl(clientId);
  process.stderr.write("Opening browser for LinkedIn authorization...\n");
  process.stderr.write(`If the browser doesn't open, visit:\n${authUrl}\n\n`);

  const { exec } = await import("node:child_process");
  exec(`open "${authUrl}"`);

  const code = await waitForAuthCode();
  const tokens = await exchangeLinkedInCode(clientId, clientSecret, code);

  config.linkedin = { clientId, clientSecret, tokens, personUrn: existing?.personUrn };
  await saveConfig(config);

  // Fetch profile to get person URN
  try {
    const profile = (await linkedinRequest(ctx, "GET", "/v2/userinfo")) as {
      sub: string;
      name?: string;
      email?: string;
    };
    config.linkedin.personUrn = `urn:li:person:${profile.sub}`;
    await saveConfig(config);

    return {
      success: true,
      message: "Logged in to LinkedIn.",
      name: profile.name,
      email: profile.email,
      personUrn: config.linkedin.personUrn,
      tokenExpiry: new Date(tokens.expiresAt).toISOString(),
    };
  } catch {
    return {
      success: true,
      message: "Logged in to LinkedIn. Could not fetch profile — set person URN manually if needed.",
      tokenExpiry: new Date(tokens.expiresAt).toISOString(),
    };
  }
}

async function linkedinLogout(ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  delete config.linkedin;
  await saveConfig(config);
  return { success: true, message: "LinkedIn tokens cleared." };
}

async function linkedinStatus(ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  if (!config.linkedin?.tokens) {
    return { linkedinLoggedIn: false };
  }
  return {
    linkedinLoggedIn: true,
    personUrn: config.linkedin.personUrn || "unknown",
    tokenExpiry: new Date(config.linkedin.tokens.expiresAt).toISOString(),
    expired: Date.now() > config.linkedin.tokens.expiresAt,
    hasRefreshToken: !!config.linkedin.tokens.refreshToken,
  };
}

// --- LinkedIn API commands ---

async function linkedinProfile(ctx: CliContext): Promise<unknown> {
  return linkedinRequest(ctx, "GET", "/v2/userinfo");
}

async function linkedinPost(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const li = ensureLinkedIn(ctx);
  const text = parsed.positionals.slice(1).join(" ") || optionAsString(parsed.options, "text");
  if (!text) {
    throw new Error("Usage: marketing-cli linkedin post <text>");
  }

  if (!li.personUrn) {
    throw new Error("Person URN not set. Run: marketing-cli linkedin login (to auto-detect).");
  }

  const postBody = {
    author: li.personUrn,
    commentary: text,
    visibility: "PUBLIC",
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [] as unknown[],
      thirdPartyDistributionChannels: [] as unknown[],
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
  };

  const result = await linkedinRequest(ctx, "POST", "/rest/posts", postBody);
  return { success: true, message: "Post published to LinkedIn.", ...result as object };
}

async function linkedinPosts(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const li = ensureLinkedIn(ctx);
  if (!li.personUrn) {
    throw new Error("Person URN not set. Run: marketing-cli linkedin login");
  }

  const limit = Number(optionAsString(parsed.options, "limit") || "10");
  const encodedUrn = encodeURIComponent(li.personUrn);

  // Try /rest/posts first, fall back to /v2/shares
  try {
    return await linkedinRequest(
      ctx,
      "GET",
      `/rest/posts?author=${encodedUrn}&q=author&count=${limit}&sortBy=LAST_MODIFIED`
    );
  } catch {
    // Fallback: /v2/shares doesn't require r_member_social for own shares
    return linkedinRequest(
      ctx,
      "GET",
      `/v2/shares?q=owners&owners=${encodedUrn}&count=${limit}&sortBy=LAST_MODIFIED`
    );
  }
}

// --- GA4 Traffic commands ---

function getProperty(parsed: ParsedArgs, ctx: CliContext): string {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");
  return property;
}

const LINKEDIN_FILTER = {
  orGroup: {
    expressions: [
      {
        filter: {
          fieldName: "sessionSource",
          stringFilter: { matchType: "CONTAINS", value: "linkedin", caseSensitive: false },
        },
      },
      {
        filter: {
          fieldName: "sessionSource",
          stringFilter: { matchType: "EXACT", value: "linkedin.com", caseSensitive: false },
        },
      },
    ],
  },
};

async function linkedinTraffic(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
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
      dimensionFilter: LINKEDIN_FILTER,
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
    },
  });
}

async function linkedinPages(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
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
      dimensionFilter: LINKEDIN_FILTER,
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit,
    },
  });
}

async function linkedinDraftPost(parsed: ParsedArgs, _ctx: CliContext): Promise<unknown> {
  const topic = parsed.positionals[1] || optionAsString(parsed.options, "topic");
  if (!topic) {
    throw new Error(
      "Usage: marketing-cli linkedin draft-post <topic> [--type educational|case-study|news|behind-the-scenes] [--tone professional|casual|thought-leader]"
    );
  }

  const postType = optionAsString(parsed.options, "type") || "educational";
  const tone = optionAsString(parsed.options, "tone") || "thought-leader";

  return {
    topic,
    platform: "LinkedIn",
    guidelines: {
      postType,
      tone,
      format: [
        "Start with a hook line that creates curiosity",
        "Use short paragraphs (1-2 sentences each)",
        "Include data points or specific examples",
        "Add line breaks for readability",
        "End with a question or call-to-action to drive engagement",
        "Use 3-5 relevant hashtags at the end",
        "Keep under 1300 characters for optimal reach",
      ],
      doNot: [
        "Don't be overly promotional",
        "Don't use buzzwords without substance",
        "Don't tag people for engagement bait",
        "Don't use more than 5 hashtags",
      ],
      hashtags: ["#AISEO", "#GEO", "#AEO", "#AIVisibility", "#DigitalMarketing", "#SEO", "#GenerativeAI", "#ContentStrategy"],
    },
    prompt: `Draft a ${tone} LinkedIn post about "${topic}" in the style of a ${postType} post. Make it insightful, data-driven where possible, and optimized for LinkedIn engagement. Include a hook, body, and CTA.`,
  };
}

async function linkedinCompare(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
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
      dimensionFilter: LINKEDIN_FILTER,
      orderBys: [{ dimension: { dimensionName: "date" }, desc: true }],
    },
  });
}
