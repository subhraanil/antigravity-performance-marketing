import { optionAsString } from "../args";
import type { CliContext, ParsedArgs } from "../types";
import { parseDateRange } from "./utils";

const GA_DATA_API = "https://analyticsdata.googleapis.com/v1beta";
const YT_DATA_API = "https://www.googleapis.com/youtube/v3";

export async function runYoutube(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0] || "traffic";

  ctx.ensureConfig();

  switch (action) {
    case "traffic":
      return youtubeTraffic(parsed, ctx);
    case "search":
      return youtubeSearch(parsed, ctx);
    case "video":
      return youtubeVideo(parsed, ctx);
    case "comments":
      return youtubeComments(parsed, ctx);
    default:
      throw new Error(`Unknown youtube action '${action}'`);
  }
}

function getProperty(parsed: ParsedArgs, ctx: CliContext): string {
  const config = ctx.ensureConfig();
  const property = optionAsString(parsed.options, "property") || config.defaults?.gaPropertyId;
  if (!property) throw new Error("--property is required");
  return property;
}

const YOUTUBE_FILTER = {
  orGroup: {
    expressions: [
      {
        filter: {
          fieldName: "sessionSource",
          stringFilter: { matchType: "CONTAINS", value: "youtube", caseSensitive: false },
        },
      },
      {
        filter: {
          fieldName: "sessionMedium",
          stringFilter: { matchType: "EXACT", value: "video", caseSensitive: false },
        },
      },
    ],
  },
};

async function youtubeTraffic(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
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
      dimensionFilter: YOUTUBE_FILTER,
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
    },
  });
}

async function youtubeSearch(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const query = parsed.positionals[1];
  if (!query) throw new Error("Usage: marketing-cli youtube search <query> [--limit N]");

  const limit = Number(optionAsString(parsed.options, "limit") || "10");

  return ctx.googleRequest({
    method: "GET",
    url: `${YT_DATA_API}/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=${limit}&order=relevance`,
  });
}

async function youtubeVideo(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  let videoId = parsed.positionals[1];
  if (!videoId) throw new Error("Usage: marketing-cli youtube video <video-id-or-url>");

  // Extract ID from URL
  if (videoId.includes("youtube.com") || videoId.includes("youtu.be")) {
    const url = new URL(videoId);
    videoId = url.searchParams.get("v") || url.pathname.split("/").pop() || videoId;
  }

  return ctx.googleRequest({
    method: "GET",
    url: `${YT_DATA_API}/videos?part=snippet,statistics,contentDetails&id=${videoId}`,
  });
}

async function youtubeComments(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  let videoId = parsed.positionals[1];
  if (!videoId) throw new Error("Usage: marketing-cli youtube comments <video-id-or-url> [--limit N]");

  if (videoId.includes("youtube.com") || videoId.includes("youtu.be")) {
    const url = new URL(videoId);
    videoId = url.searchParams.get("v") || url.pathname.split("/").pop() || videoId;
  }

  const limit = Number(optionAsString(parsed.options, "limit") || "20");

  return ctx.googleRequest({
    method: "GET",
    url: `${YT_DATA_API}/commentThreads?part=snippet&videoId=${videoId}&maxResults=${limit}&order=relevance`,
  });
}
