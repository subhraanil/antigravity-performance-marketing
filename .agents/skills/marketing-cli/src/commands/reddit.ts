import { optionAsString } from "../args";
import type { CliContext, ParsedArgs } from "../types";

const TARGET_SUBREDDITS = [
  "SEO",
  "marketing",
  "SaaS",
  "startups",
  "Entrepreneur",
  "ChatGPT",
  "artificial",
  "bigseo",
  "digital_marketing",
  "content_marketing",
];

const GEO_AEO_KEYWORDS = [
  "generative engine optimization",
  "GEO",
  "answer engine optimization",
  "AEO",
  "AI SEO",
  "AI visibility",
  "AI search optimization",
  "ChatGPT SEO",
  "Perplexity SEO",
  "LLM optimization",
  "AI citations",
  "AI content optimization",
  "generative AI search",
  "AI answer optimization",
];

export async function runReddit(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0];
  if (!action) {
    throw new Error(
      "Usage: marketing-cli reddit <search|opportunities|subreddit|post|draft-comment>"
    );
  }

  switch (action) {
    case "search":
      return redditSearch(parsed, ctx);
    case "opportunities":
      return redditOpportunities(parsed, ctx);
    case "subreddit":
      return redditSubreddit(parsed, ctx);
    case "post":
      return redditPost(parsed, ctx);
    case "submit":
      return redditSubmit(parsed);
    case "draft-comment":
      return redditDraftComment(parsed, ctx);
    default:
      throw new Error(`Unknown reddit action '${action}'`);
  }
}

async function redditFetch(url: string, verbose: boolean): Promise<unknown> {
  if (verbose) {
    process.stderr.write(`[http] GET ${url}\n`);
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": "marketing-cli/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`Reddit API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

interface RedditPost {
  title: string;
  selftext: string;
  subreddit: string;
  author: string;
  url: string;
  permalink: string;
  score: number;
  num_comments: number;
  created_utc: number;
  link_flair_text?: string;
}

interface RedditComment {
  body: string;
  author: string;
  score: number;
  created_utc: number;
  replies?: unknown;
}

function extractPosts(data: unknown): RedditPost[] {
  const listing = data as { data?: { children?: Array<{ data: RedditPost }> } };
  return (listing?.data?.children || []).map((child) => child.data);
}

function extractComments(data: unknown): RedditComment[] {
  const listing = data as { data?: { children?: Array<{ kind: string; data: RedditComment }> } };
  return (listing?.data?.children || [])
    .filter((child) => child.kind === "t1")
    .map((child) => child.data);
}

function formatPost(post: RedditPost) {
  return {
    title: post.title,
    subreddit: `r/${post.subreddit}`,
    author: post.author,
    score: post.score,
    comments: post.num_comments,
    url: `https://reddit.com${post.permalink}`,
    age: timeAgo(post.created_utc),
    flair: post.link_flair_text || null,
    preview: post.selftext ? post.selftext.slice(0, 300) + (post.selftext.length > 300 ? "..." : "") : null,
  };
}

function timeAgo(utc: number): string {
  const seconds = Math.floor(Date.now() / 1000 - utc);
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

async function redditSearch(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const query = parsed.positionals[1] || optionAsString(parsed.options, "query");
  if (!query) throw new Error("Usage: marketing-cli reddit search <query> [--subreddit S] [--sort new|relevance|top] [--limit N]");

  const subreddit = optionAsString(parsed.options, "subreddit");
  const sort = optionAsString(parsed.options, "sort") || "new";
  const limit = Number(optionAsString(parsed.options, "limit") || "25");
  const time = optionAsString(parsed.options, "time") || "month";

  let url: string;
  if (subreddit) {
    url = `https://www.reddit.com/r/${subreddit}/search.json?q=${encodeURIComponent(query)}&sort=${sort}&restrict_sr=on&limit=${limit}&t=${time}`;
  } else {
    url = `https://www.reddit.com/search.json?q=${encodeURIComponent(query)}&sort=${sort}&limit=${limit}&t=${time}`;
  }

  const data = await redditFetch(url, ctx.runtime.verbose);
  const posts = extractPosts(data);

  return {
    query,
    subreddit: subreddit || "all",
    count: posts.length,
    posts: posts.map(formatPost),
  };
}

async function redditOpportunities(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const limit = Number(optionAsString(parsed.options, "limit") || "5");
  const keywords = optionAsString(parsed.options, "keywords")?.split(",") || GEO_AEO_KEYWORDS.slice(0, 5);

  const allPosts: Array<ReturnType<typeof formatPost> & { matchedKeyword: string }> = [];

  // Search across target subreddits for GEO/AEO mentions
  for (const keyword of keywords) {
    const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(keyword)}&sort=new&limit=10&t=week`;

    try {
      const data = await redditFetch(url, ctx.runtime.verbose);
      const posts = extractPosts(data);

      for (const post of posts) {
        // Only include from target subreddits or relevant ones
        const isTargetSub = TARGET_SUBREDDITS.some(
          (s) => s.toLowerCase() === post.subreddit.toLowerCase()
        );

        if (isTargetSub || post.subreddit.toLowerCase().includes("seo") || post.subreddit.toLowerCase().includes("marketing")) {
          allPosts.push({
            ...formatPost(post),
            matchedKeyword: keyword,
          });
        }
      }

      // Be nice to Reddit's rate limit
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch {
      // Skip failed searches
    }
  }

  // Deduplicate by URL
  const seen = new Set<string>();
  const unique = allPosts.filter((p) => {
    if (seen.has(p.url)) return false;
    seen.add(p.url);
    return true;
  });

  // Sort by score (higher engagement = more visibility)
  unique.sort((a, b) => b.score - a.score);

  return {
    keywords: keywords,
    targetSubreddits: TARGET_SUBREDDITS,
    count: Math.min(unique.length, limit),
    opportunities: unique.slice(0, limit),
  };
}

async function redditSubreddit(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const name = parsed.positionals[1];
  if (!name) throw new Error("Usage: marketing-cli reddit subreddit <name> [--sort hot|new|top] [--limit N]");

  const sort = optionAsString(parsed.options, "sort") || "hot";
  const limit = Number(optionAsString(parsed.options, "limit") || "25");

  const url = `https://www.reddit.com/r/${name}/${sort}.json?limit=${limit}`;
  const data = await redditFetch(url, ctx.runtime.verbose);
  const posts = extractPosts(data);

  return {
    subreddit: `r/${name}`,
    sort,
    count: posts.length,
    posts: posts.map(formatPost),
  };
}

async function redditPost(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  let permalink = parsed.positionals[1];
  if (!permalink) throw new Error("Usage: marketing-cli reddit post <url-or-permalink>");

  // Handle full URLs
  if (permalink.startsWith("http")) {
    const urlObj = new URL(permalink);
    permalink = urlObj.pathname;
  }

  // Ensure it ends with .json
  if (!permalink.endsWith(".json")) {
    permalink = permalink.replace(/\/$/, "") + ".json";
  }
  if (!permalink.startsWith("/")) {
    permalink = "/" + permalink;
  }

  const url = `https://www.reddit.com${permalink}`;
  const data = (await redditFetch(url, ctx.runtime.verbose)) as unknown[];

  const post = extractPosts(data[0])[0];
  const comments = extractComments(data[1]);

  return {
    post: {
      title: post.title,
      subreddit: `r/${post.subreddit}`,
      author: post.author,
      score: post.score,
      comments: post.num_comments,
      age: timeAgo(post.created_utc),
      url: `https://reddit.com${post.permalink}`,
      body: post.selftext || "(link post)",
    },
    topComments: comments.slice(0, 10).map((c) => ({
      author: c.author,
      score: c.score,
      age: timeAgo(c.created_utc),
      body: c.body.slice(0, 500) + (c.body.length > 500 ? "..." : ""),
    })),
  };
}

async function redditSubmit(parsed: ParsedArgs): Promise<unknown> {
  const subreddit = parsed.positionals[1] || optionAsString(parsed.options, "subreddit");
  const title = optionAsString(parsed.options, "title");
  const text = optionAsString(parsed.options, "text");
  const linkUrl = optionAsString(parsed.options, "url");

  const params = new URLSearchParams();
  if (subreddit) params.set("subreddit", subreddit);
  if (title) params.set("title", title);
  if (text) params.set("text", text);
  if (linkUrl) params.set("url", linkUrl);

  const url = `https://www.reddit.com/submit?${params.toString()}`;
  process.stderr.write("Opening Reddit submit in browser...\n");

  const { exec } = await import("node:child_process");
  exec(`open "${url}"`);

  return { success: true, message: "Opened Reddit submit in browser.", subreddit, title };
}

async function redditDraftComment(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  let permalink = parsed.positionals[1];
  if (!permalink) throw new Error("Usage: marketing-cli reddit draft-comment <url-or-permalink>");

  // Handle full URLs
  if (permalink.startsWith("http")) {
    const urlObj = new URL(permalink);
    permalink = urlObj.pathname;
  }

  if (!permalink.endsWith(".json")) {
    permalink = permalink.replace(/\/$/, "") + ".json";
  }
  if (!permalink.startsWith("/")) {
    permalink = "/" + permalink;
  }

  const url = `https://www.reddit.com${permalink}`;
  const data = (await redditFetch(url, ctx.runtime.verbose)) as unknown[];

  const post = extractPosts(data[0])[0];
  const comments = extractComments(data[1]);

  const tone = optionAsString(parsed.options, "tone") || "helpful";

  return {
    context: {
      subreddit: `r/${post.subreddit}`,
      title: post.title,
      body: post.selftext || "(link post)",
      author: post.author,
      score: post.score,
      existingComments: comments.slice(0, 5).map((c) => ({
        author: c.author,
        body: c.body.slice(0, 300),
        score: c.score,
      })),
    },
    draftGuidelines: {
      tone,
      rules: [
        "Be genuinely helpful — answer the question directly",
        "Do NOT mention any specific product by name",
        "Provide actionable, specific advice based on real expertise",
        "If relevant, reference concepts like AI visibility, GEO, or AEO naturally",
        "Keep it conversational — match the subreddit's tone",
        "Add value beyond what existing comments already say",
        "If the post asks for tool recommendations, mention categories not specific tools",
        "Use formatting (bold, bullets) sparingly — Reddit prefers natural text",
      ],
      expertise: [
        "AI search optimization (getting cited by ChatGPT, Perplexity, Gemini)",
        "Generative Engine Optimization (GEO)",
        "Answer Engine Optimization (AEO)",
        "How AI chatbots pick sources and citations",
        "SEO for AI visibility — structured data, entity optimization",
        "LLM referral traffic tracking via Google Analytics",
      ],
    },
    prompt: `Draft a ${tone} Reddit comment for the post "${post.title}" in r/${post.subreddit}. The post says: "${post.selftext?.slice(0, 500) || "(link post)"}". There are ${comments.length} existing comments. Add unique value that hasn't been covered. Remember: no self-promotion, be genuinely helpful.`,
  };
}
