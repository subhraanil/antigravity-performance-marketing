import { optionAsString } from "../args";
import type { CliContext, ParsedArgs } from "../types";

interface PMaxPlan {
  name: string;
  campaignType: "PERFORMANCE_MAX";
  objective: "LEADS";
  vertical: string;
  landingPageUrl: string;
  bidding: string;
  dailyBudgetInr: number;
  locations: string[];
  schedule: string;
  finalUrlExpansion: false;
  autoCreatedAssets: false;
  utmSuffix: string;
  searchThemes: string[];
  headlines: string[];
  longHeadlines: string[];
  descriptions: string[];
  audienceSignals: {
    customSegments: string[];
    interests: string[];
    inMarket: string[];
    demographics: string;
  };
  sitelinks: Array<{
    text: string;
    url: string;
    line1: string;
    line2: string;
  }>;
  callouts: string[];
  negativeKeywords: string[];
}

export async function runPlan(parsed: ParsedArgs, _ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0];
  if (action !== "campaign") throw new Error("Usage: marketing-cli plan campaign --vertical <v> --landing-page <url> --geos <g1,g2>");

  const vertical = optionAsString(parsed.options, "vertical");
  if (!vertical) throw new Error("--vertical is required (e.g. saas, ecommerce, agencies, health)");

  const landingPage = optionAsString(parsed.options, "landing-page");
  if (!landingPage) throw new Error("--landing-page is required");

  const geos = (optionAsString(parsed.options, "geos") || "US,Canada,UK,Australia").split(",").map((g) => g.trim());
  const budget = Number(optionAsString(parsed.options, "budget") || "500");
  const slug = vertical.toLowerCase().replace(/\s+/g, "-");

  const plan: PMaxPlan = {
    name: `${vertical} AI Visibility`,
    campaignType: "PERFORMANCE_MAX",
    objective: "LEADS",
    vertical,
    landingPageUrl: landingPage,
    bidding: "Maximize Conversions (switch to tCPA after 30 conversions)",
    dailyBudgetInr: budget,
    locations: geos,
    schedule: "Mon-Fri 7am-8pm",
    finalUrlExpansion: false,
    autoCreatedAssets: false,
    utmSuffix: `utm_source=google&utm_medium=cpc&utm_campaign=ai-visibility-${slug}`,
    searchThemes: [],
    headlines: [],
    longHeadlines: [],
    descriptions: [],
    audienceSignals: {
      customSegments: [],
      interests: [],
      inMarket: [],
      demographics: "Ages 25-54",
    },
    sitelinks: [
      { text: "View Case Studies", url: "/case-studies/", line1: "Real client results", line2: "5X AI mentions proven" },
      { text: "Free AI Audit", url: `/ai-audit/?utm_source=google&utm_medium=cpc&utm_campaign=ai-visibility-${slug}`, line1: "See your AI visibility", line2: "Get actionable insights" },
      { text: "Read Our Blog", url: "/blog/", line1: "AI SEO strategies", line2: "Expert insights weekly" },
    ],
    callouts: ["AI-Powered SEO", "AEO Optimization", "Proven Results", "Free Strategy Session"],
    negativeKeywords: [
      "free", "course", "tutorial", "what is", "definition", "meaning",
      "salary", "job", "jobs", "career", "intern", "internship",
      "hire", "hiring", "ai image generator", "ai art", "ai voice",
      "ai girlfriend", "chatgpt login", "chatgpt free", "download",
      "pdf", "template", "beginner", "learn how", "diy", "deepfake",
    ],
  };

  const outFile = optionAsString(parsed.options, "out") || `plan-${slug}.json`;
  const { writeFile } = await import("node:fs/promises");
  await writeFile(outFile, JSON.stringify(plan, null, 2));

  return {
    message: `Campaign plan written to ${outFile}`,
    plan,
    nextStep: `Fill in searchThemes, headlines, longHeadlines, descriptions, then run: marketing-cli ads campaigns create --from-plan ${outFile}`,
  };
}
