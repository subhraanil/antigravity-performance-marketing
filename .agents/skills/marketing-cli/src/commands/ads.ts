import { optionAsString } from "../args";
import type { CliContext, ParsedArgs } from "../types";
import { parseDateRange, parsePreviousPeriod } from "./utils";

const ADS_API = "https://googleads.googleapis.com/v23";

export async function runAds(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0];
  if (!action) throw new Error("Usage: marketing-cli ads <accounts|campaigns|ad-groups|assets|performance|search-terms|wasted-spend|asset-performance|geo-performance|device-performance|compare|recommendations|keywords>");

  ctx.ensureConfig();

  switch (action) {
    case "accounts":
      return adsAccounts(parsed, ctx);
    case "campaigns":
      return adsCampaigns(parsed, ctx);
    case "ad-groups":
      return adsAdGroups(parsed, ctx);
    case "assets":
      return adsAssets(parsed, ctx);
    case "search-terms":
      return adsSearchTerms(parsed, ctx);
    case "wasted-spend":
      return adsWastedSpend(parsed, ctx);
    case "asset-performance":
      return adsAssetPerformance(parsed, ctx);
    case "geo-performance":
      return adsGeoPerformance(parsed, ctx);
    case "device-performance":
      return adsDevicePerformance(parsed, ctx);
    case "compare":
      return adsCompare(parsed, ctx);
    case "recommendations":
      return adsRecommendations(parsed, ctx);
    case "keywords":
      return adsKeywords(parsed, ctx);
    case "geo":
      return adsGeo(parsed, ctx);
    case "performance":
      return adsPerformance(parsed, ctx);
    case "conversions":
      return adsConversions(parsed, ctx);
    case "exclusions":
      return adsExclusions(parsed, ctx);
    default:
      throw new Error(`Unknown ads action '${action}'`);
  }
}

async function adsAccounts(_parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const subAction = _parsed.positionals[1] || "list";

  if (subAction === "list") {
    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            customer_client.client_customer,
            customer_client.descriptive_name,
            customer_client.status,
            customer_client.id
          FROM customer_client
          WHERE customer_client.status = 'ENABLED'
        `,
      },
    });
  }

  throw new Error(`Unknown accounts action '${subAction}'`);
}

async function adsCampaigns(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const subAction = parsed.positionals[1] || "list";

  if (subAction === "list") {
    const status = optionAsString(parsed.options, "status");
    let whereClause = "";
    if (status && status !== "all") {
      whereClause = `WHERE campaign.status = '${status.toUpperCase()}'`;
    }

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            campaign.id,
            campaign.name,
            campaign.status,
            campaign.advertising_channel_type,
            campaign.bidding_strategy_type,
            campaign_budget.amount_micros,
            metrics.impressions,
            metrics.clicks,
            metrics.cost_micros,
            metrics.conversions,
            metrics.cost_per_conversion
          FROM campaign
          ${whereClause}
          ORDER BY metrics.cost_micros DESC
        `,
      },
    });
  }

  if (subAction === "get") {
    const campaignId = parsed.positionals[2];
    if (!campaignId) throw new Error("Usage: marketing-cli ads campaigns get <campaign-id>");

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            campaign.id,
            campaign.name,
            campaign.status,
            campaign.advertising_channel_type,
            campaign.bidding_strategy_type,
            campaign_budget.amount_micros,
            metrics.impressions,
            metrics.clicks,
            metrics.ctr,
            metrics.average_cpc,
            metrics.cost_micros,
            metrics.conversions,
            metrics.cost_per_conversion,
            metrics.conversions_value
          FROM campaign
          WHERE campaign.id = ${campaignId}
        `,
      },
    });
  }

  if (subAction === "update") {
    const campaignId = parsed.positionals[2];
    if (!campaignId) throw new Error("Usage: marketing-cli ads campaigns update <campaign-id> [--status S] [--budget N]");

    const status = optionAsString(parsed.options, "status");
    const budget = optionAsString(parsed.options, "budget");

    if (!status && !budget) {
      throw new Error("Provide at least one of --status (enabled|paused|removed) or --budget <daily-amount>");
    }

    const operations: unknown[] = [];

    if (status) {
      const validStatuses = ["ENABLED", "PAUSED", "REMOVED"];
      const normalized = status.toUpperCase();
      if (!validStatuses.includes(normalized)) {
        throw new Error(`Invalid status '${status}'. Use: enabled, paused, or removed`);
      }
      operations.push({
        campaignOperation: {
          update: {
            resourceName: `customers/${config.customerId}/campaigns/${campaignId}`,
            status: normalized,
          },
          updateMask: "status",
        },
      });
    }

    if (budget) {
      // Look up the campaign's budget resource name first
      const budgetResult = await ctx.adsRequest({
        method: "POST",
        url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
        body: {
          query: `
            SELECT campaign_budget.resource_name, campaign_budget.amount_micros
            FROM campaign
            WHERE campaign.id = ${campaignId}
          `,
        },
      }) as { results?: { campaignBudget?: { resourceName?: string } }[] }[];

      const budgetResourceName = budgetResult?.[0]?.results?.[0]?.campaignBudget?.resourceName;
      if (!budgetResourceName) {
        throw new Error("Could not find budget for this campaign");
      }

      const amountMicros = String(Math.round(Number(budget) * 1_000_000));
      operations.push({
        campaignBudgetOperation: {
          update: {
            resourceName: budgetResourceName,
            amountMicros,
          },
          updateMask: "amount_micros",
        },
      });
    }

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
      body: { mutateOperations: operations },
    });
  }

  if (subAction === "create") {
    const planFile = optionAsString(parsed.options, "from-plan");
    if (!planFile) throw new Error("Usage: marketing-cli ads campaigns create --from-plan <plan.json>");

    const { readFile } = await import("node:fs/promises");
    const planRaw = await readFile(planFile, "utf8");
    const plan = JSON.parse(planRaw);

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
      body: {
        mutateOperations: buildCampaignMutations(config.customerId, plan),
      },
    });
  }

  throw new Error(`Unknown campaigns action '${subAction}'`);
}

function buildCampaignMutations(customerId: string, plan: Record<string, unknown>): unknown[] {
  const operations: unknown[] = [];
  const budgetTempId = "-1";
  const campaignTempId = "-2";

  operations.push({
    campaignBudgetOperation: {
      create: {
        resourceName: `customers/${customerId}/campaignBudgets/${budgetTempId}`,
        name: `${plan.name || "PMax"} Budget`,
        amountMicros: String((Number(plan.dailyBudgetInr) || 500) * 1_000_000),
        deliveryMethod: "STANDARD",
      },
    },
  });

  operations.push({
    campaignOperation: {
      create: {
        resourceName: `customers/${customerId}/campaigns/${campaignTempId}`,
        name: plan.name || "PMax Campaign",
        advertisingChannelType: "PERFORMANCE_MAX",
        status: "PAUSED",
        campaignBudget: `customers/${customerId}/campaignBudgets/${budgetTempId}`,
        biddingStrategyType: "MAXIMIZE_CONVERSIONS",
        urlExpansionOptOut: true,
      },
    },
  });

  return operations;
}

// ─── Ad groups ──────────────────────────────────────────────────────────────

async function adsAdGroups(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const subAction = parsed.positionals[1] || "list";

  if (subAction === "list") {
    const campaignId = parsed.positionals[2] || optionAsString(parsed.options, "campaign");
    const campaignFilter = campaignId ? `WHERE campaign.id = ${campaignId}` : "";

    const raw = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            ad_group.id,
            ad_group.name,
            ad_group.status,
            ad_group.type,
            campaign.id,
            campaign.name,
            metrics.impressions,
            metrics.clicks,
            metrics.cost_micros,
            metrics.conversions
          FROM ad_group
          ${campaignFilter}
          ORDER BY metrics.cost_micros DESC
        `,
      },
    }) as { results?: Record<string, unknown>[] }[];

    const results = (raw?.[0]?.results || []).map((r: any) => ({
      id: r.adGroup?.id,
      name: r.adGroup?.name,
      status: r.adGroup?.status,
      type: r.adGroup?.type,
      campaignId: r.campaign?.id,
      campaign: r.campaign?.name,
      impressions: Number(r.metrics?.impressions || 0),
      clicks: Number(r.metrics?.clicks || 0),
      cost: Number(r.metrics?.costMicros || 0) / 1_000_000,
      conversions: Number(r.metrics?.conversions || 0),
    }));

    return { results, count: results.length };
  }

  if (subAction === "ads") {
    const campaignId = parsed.positionals[2] || optionAsString(parsed.options, "campaign");
    if (!campaignId) throw new Error("Usage: marketing-cli ads ad-groups ads <campaign-id>");

    const raw = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            ad_group.id,
            ad_group.name,
            ad_group_ad.ad.id,
            ad_group_ad.ad.type,
            ad_group_ad.ad.responsive_search_ad.headlines,
            ad_group_ad.ad.responsive_search_ad.descriptions,
            ad_group_ad.ad.final_urls,
            ad_group_ad.status,
            ad_group_ad.ad_strength
          FROM ad_group_ad
          WHERE campaign.id = ${campaignId}
        `,
      },
    }) as { results?: Record<string, unknown>[] }[];

    const results = (raw?.[0]?.results || []).map((r: any) => ({
      adGroupId: r.adGroup?.id,
      adGroup: r.adGroup?.name,
      adId: r.adGroupAd?.ad?.id,
      type: r.adGroupAd?.ad?.type,
      status: r.adGroupAd?.status,
      strength: r.adGroupAd?.adStrength,
      finalUrls: r.adGroupAd?.ad?.finalUrls,
      headlines: (r.adGroupAd?.ad?.responsiveSearchAd?.headlines || []).map((h: any) => h.text),
      descriptions: (r.adGroupAd?.ad?.responsiveSearchAd?.descriptions || []).map((d: any) => d.text),
    }));

    return { campaignId, results, count: results.length };
  }

  if (subAction === "keywords") {
    const campaignId = parsed.positionals[2] || optionAsString(parsed.options, "campaign");
    if (!campaignId) throw new Error("Usage: marketing-cli ads ad-groups keywords <campaign-id>");

    const raw = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            ad_group.id,
            ad_group.name,
            ad_group_criterion.keyword.text,
            ad_group_criterion.keyword.match_type,
            ad_group_criterion.status,
            ad_group_criterion.quality_info.quality_score,
            metrics.impressions,
            metrics.clicks,
            metrics.cost_micros
          FROM keyword_view
          WHERE campaign.id = ${campaignId}
          ORDER BY metrics.impressions DESC
        `,
      },
    }) as { results?: Record<string, unknown>[] }[];

    const results = (raw?.[0]?.results || []).map((r: any) => ({
      adGroupId: r.adGroup?.id,
      adGroup: r.adGroup?.name,
      keyword: r.adGroupCriterion?.keyword?.text,
      matchType: r.adGroupCriterion?.keyword?.matchType,
      status: r.adGroupCriterion?.status,
      qualityScore: r.adGroupCriterion?.qualityInfo?.qualityScore ?? null,
      impressions: Number(r.metrics?.impressions || 0),
      clicks: Number(r.metrics?.clicks || 0),
      cost: Number(r.metrics?.costMicros || 0) / 1_000_000,
    }));

    return { campaignId, results, count: results.length };
  }

  if (subAction === "add-keywords") {
    const adGroupId = parsed.positionals[2] || optionAsString(parsed.options, "ad-group");
    const keywordsStr = optionAsString(parsed.options, "keywords");
    const matchType = (optionAsString(parsed.options, "match-type") || "BROAD").toUpperCase();
    if (!adGroupId || !keywordsStr) {
      throw new Error("Usage: marketing-cli ads ad-groups add-keywords <ad-group-id> --keywords <comma-separated> [--match-type broad|phrase|exact]");
    }

    const keywords = keywordsStr.split(",").map((k) => k.trim()).filter(Boolean);
    const operations = keywords.map((kw) => ({
      adGroupCriterionOperation: {
        create: {
          adGroup: `customers/${config.customerId}/adGroups/${adGroupId}`,
          keyword: { text: kw, matchType },
          status: "ENABLED",
        },
      },
    }));

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
      body: { mutateOperations: operations },
    });
  }

  if (subAction === "create-ad") {
    const adGroupId = parsed.positionals[2] || optionAsString(parsed.options, "ad-group");
    const planFile = optionAsString(parsed.options, "from-file");
    if (!adGroupId || !planFile) {
      throw new Error("Usage: marketing-cli ads ad-groups create-ad <ad-group-id> --from-file <rsa.json>");
    }

    const { readFile } = await import("node:fs/promises");
    const raw = JSON.parse(await readFile(planFile, "utf8"));
    const headlines = (raw.headlines as string[]).map((text: string) => ({ text }));
    const descriptions = (raw.descriptions as string[]).map((text: string) => ({ text }));

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
      body: {
        mutateOperations: [
          {
            adGroupAdOperation: {
              create: {
                adGroup: `customers/${config.customerId}/adGroups/${adGroupId}`,
                ad: {
                  responsiveSearchAd: { headlines, descriptions },
                  finalUrls: raw.finalUrls,
                },
                status: "ENABLED",
              },
            },
          },
        ],
      },
    });
  }

  if (subAction === "pause-ad") {
    const adGroupId = parsed.positionals[2] || optionAsString(parsed.options, "ad-group");
    const adId = optionAsString(parsed.options, "ad-id");
    if (!adGroupId || !adId) {
      throw new Error("Usage: marketing-cli ads ad-groups pause-ad <ad-group-id> --ad-id <id>");
    }

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
      body: {
        mutateOperations: [
          {
            adGroupAdOperation: {
              update: {
                resourceName: `customers/${config.customerId}/adGroupAds/${adGroupId}~${adId}`,
                status: "PAUSED",
              },
              updateMask: "status",
            },
          },
        ],
      },
    });
  }

  throw new Error(`Unknown ad-groups action '${subAction}'. Use: list, ads, keywords, add-keywords, create-ad, pause-ad`);
}

// ─── Asset management ───────────────────────────────────────────────────────

async function adsAssets(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const subAction = parsed.positionals[1] || "list";

  if (subAction === "list") {
    const campaignId = parsed.positionals[2] || optionAsString(parsed.options, "campaign");
    if (!campaignId) throw new Error("Usage: marketing-cli ads assets list <campaign-id>");

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            asset_group.id,
            asset_group.name,
            asset_group.status,
            asset_group_asset.resource_name,
            asset_group_asset.field_type,
            asset_group_asset.status,
            asset.id,
            asset.name,
            asset.type,
            asset.text_asset.text,
            asset.image_asset.full_size.url,
            asset.youtube_video_asset.youtube_video_id
          FROM asset_group_asset
          WHERE campaign.id = ${campaignId}
        `,
      },
    });
  }

  if (subAction === "add") {
    const campaignId = parsed.positionals[2] || optionAsString(parsed.options, "campaign");
    if (!campaignId) throw new Error("Usage: marketing-cli ads assets add <campaign-id> --type <type> --value <value>");

    const fieldType = optionAsString(parsed.options, "type");
    const value = optionAsString(parsed.options, "value");
    if (!fieldType || !value) {
      throw new Error(
        "Required: --type (headline|long_headline|description|business_name|call_to_action_selection) --value <text>"
      );
    }

    // Look up the asset group for this campaign
    const groupResult = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT asset_group.id, asset_group.resource_name
          FROM asset_group
          WHERE campaign.id = ${campaignId}
          LIMIT 1
        `,
      },
    }) as { results?: { assetGroup?: { resourceName?: string; id?: string } }[] }[];

    const assetGroup = groupResult?.[0]?.results?.[0]?.assetGroup;
    if (!assetGroup?.resourceName) {
      throw new Error("No asset group found for this campaign. Is it a Performance Max campaign?");
    }

    const fieldTypeMap: Record<string, string> = {
      headline: "HEADLINE",
      long_headline: "LONG_HEADLINE",
      description: "DESCRIPTION",
      business_name: "BUSINESS_NAME",
      call_to_action_selection: "CALL_TO_ACTION_SELECTION",
    };

    const normalizedType = fieldTypeMap[fieldType.toLowerCase()] || fieldType.toUpperCase();
    const assetTempId = "-1";

    const operations: unknown[] = [
      {
        assetOperation: {
          create: {
            resourceName: `customers/${config.customerId}/assets/${assetTempId}`,
            textAsset: { text: value },
          },
        },
      },
      {
        assetGroupAssetOperation: {
          create: {
            assetGroup: assetGroup.resourceName,
            asset: `customers/${config.customerId}/assets/${assetTempId}`,
            fieldType: normalizedType,
          },
        },
      },
    ];

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
      body: { mutateOperations: operations },
    });
  }

  if (subAction === "remove") {
    const assetGroupAssetResource = parsed.positionals[2] || optionAsString(parsed.options, "resource");
    if (!assetGroupAssetResource) {
      throw new Error(
        "Usage: marketing-cli ads assets remove <asset-group-asset-resource-name>\n" +
        "Get resource names from: marketing-cli ads assets list <campaign-id>"
      );
    }

    return ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
      body: {
        mutateOperations: [
          {
            assetGroupAssetOperation: {
              remove: assetGroupAssetResource,
            },
          },
        ],
      },
    });
  }

  throw new Error(`Unknown assets action '${subAction}'. Use: list, add, remove`);
}

// ─── Optimization analytics ─────────────────────────────────────────────────

async function adsSearchTerms(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const campaignId = optionAsString(parsed.options, "campaign");
  const limit = Number(optionAsString(parsed.options, "limit") || "50");
  const campaignFilter = campaignId ? `AND campaign.id = ${campaignId}` : "";

  const raw = await ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
    body: {
      query: `
        SELECT
          search_term_view.search_term,
          campaign.name,
          campaign.id,
          metrics.clicks,
          metrics.impressions,
          metrics.cost_micros,
          metrics.conversions,
          metrics.ctr
        FROM search_term_view
        WHERE segments.date BETWEEN '${startDate}' AND '${endDate}'
          ${campaignFilter}
        ORDER BY metrics.cost_micros DESC
        LIMIT ${limit}
      `,
    },
  }) as { results?: Record<string, unknown>[] }[];

  const results = (raw?.[0]?.results || []).map((r: any) => ({
    term: r.searchTermView?.searchTerm,
    campaign: r.campaign?.name,
    campaignId: r.campaign?.id,
    clicks: Number(r.metrics?.clicks || 0),
    impressions: Number(r.metrics?.impressions || 0),
    cost: Number(r.metrics?.costMicros || 0) / 1_000_000,
    conversions: Number(r.metrics?.conversions || 0),
    ctr: Math.round((r.metrics?.ctr || 0) * 10000) / 100,
  }));

  const totalCost = results.reduce((sum: number, r: any) => sum + r.cost, 0);
  return { period: { startDate, endDate }, results, totalCost: Math.round(totalCost * 100) / 100 };
}

async function adsWastedSpend(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const threshold = Number(optionAsString(parsed.options, "threshold") || "500");
  const thresholdMicros = threshold * 1_000_000;

  const [keywordsRaw, campaignsRaw] = await Promise.all([
    ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            search_term_view.search_term,
            campaign.name,
            metrics.cost_micros,
            metrics.clicks,
            metrics.impressions,
            metrics.conversions
          FROM search_term_view
          WHERE segments.date BETWEEN '${startDate}' AND '${endDate}'
            AND metrics.conversions = 0
            AND metrics.cost_micros > ${thresholdMicros}
          ORDER BY metrics.cost_micros DESC
        `,
      },
    }) as Promise<{ results?: Record<string, unknown>[] }[]>,
    ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            campaign.name,
            campaign.id,
            metrics.cost_micros,
            metrics.clicks,
            metrics.impressions,
            metrics.conversions
          FROM campaign
          WHERE segments.date BETWEEN '${startDate}' AND '${endDate}'
            AND metrics.conversions = 0
            AND metrics.cost_micros > 0
          ORDER BY metrics.cost_micros DESC
        `,
      },
    }) as Promise<{ results?: Record<string, unknown>[] }[]>,
  ]);

  const keywords = (keywordsRaw?.[0]?.results || []).map((r: any) => ({
    term: r.searchTermView?.searchTerm,
    campaign: r.campaign?.name,
    cost: Number(r.metrics?.costMicros || 0) / 1_000_000,
    clicks: Number(r.metrics?.clicks || 0),
    impressions: Number(r.metrics?.impressions || 0),
  }));

  const campaigns = (campaignsRaw?.[0]?.results || []).map((r: any) => ({
    name: r.campaign?.name,
    id: r.campaign?.id,
    cost: Number(r.metrics?.costMicros || 0) / 1_000_000,
    clicks: Number(r.metrics?.clicks || 0),
    impressions: Number(r.metrics?.impressions || 0),
  }));

  const totalWasted = [...keywords, ...campaigns].reduce((sum, r) => sum + r.cost, 0);
  return {
    period: { startDate, endDate },
    threshold,
    keywords,
    campaigns,
    totalWasted: Math.round(totalWasted * 100) / 100,
  };
}

async function adsAssetPerformance(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const campaignId = parsed.positionals[1] || optionAsString(parsed.options, "campaign");
  if (!campaignId) throw new Error("Usage: marketing-cli ads asset-performance <campaign-id>");

  const raw = await ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
    body: {
      query: `
        SELECT
          asset.id,
          asset.name,
          asset.type,
          asset.text_asset.text,
          asset.image_asset.full_size.url,
          asset.youtube_video_asset.youtube_video_id,
          asset_group.name,
          asset_group_asset.field_type,
          asset_group_asset.status
        FROM asset_group_asset
        WHERE campaign.id = ${campaignId}
      `,
    },
  }) as { results?: Record<string, unknown>[] }[];

  const assets = (raw?.[0]?.results || []).map((r: any) => ({
    id: r.asset?.id,
    name: r.asset?.name,
    type: r.asset?.type,
    fieldType: r.assetGroupAsset?.fieldType,
    status: r.assetGroupAsset?.status || "UNSPECIFIED",
    text: r.asset?.textAsset?.text || null,
    imageUrl: r.asset?.imageAsset?.fullSize?.url || null,
    videoId: r.asset?.youtubeVideoAsset?.youtubeVideoId || null,
    assetGroup: r.assetGroup?.name,
  }));

  const byType: Record<string, number> = {};
  for (const a of assets) {
    const key = a.fieldType || "OTHER";
    byType[key] = (byType[key] || 0) + 1;
  }

  return { campaignId, assets, summary: { total: assets.length, byType } };
}

async function adsGeoPerformance(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const campaignId = optionAsString(parsed.options, "campaign");
  const limit = Number(optionAsString(parsed.options, "limit") || "25");
  const campaignFilter = campaignId ? `AND campaign.id = ${campaignId}` : "";

  const raw = await ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
    body: {
      query: `
        SELECT
          geographic_view.country_criterion_id,
          geographic_view.location_type,
          campaign.id,
          campaign.name,
          metrics.clicks,
          metrics.impressions,
          metrics.cost_micros,
          metrics.conversions,
          metrics.cost_per_conversion
        FROM geographic_view
        WHERE segments.date BETWEEN '${startDate}' AND '${endDate}'
          ${campaignFilter}
        ORDER BY metrics.cost_micros DESC
        LIMIT ${limit}
      `,
    },
  }) as { results?: Record<string, unknown>[] }[];

  const results = (raw?.[0]?.results || []).map((r: any) => ({
    countryCriterionId: r.geographicView?.countryCriterionId,
    locationType: r.geographicView?.locationType,
    campaign: r.campaign?.name,
    clicks: Number(r.metrics?.clicks || 0),
    impressions: Number(r.metrics?.impressions || 0),
    cost: Number(r.metrics?.costMicros || 0) / 1_000_000,
    conversions: Number(r.metrics?.conversions || 0),
    costPerConversion: Number(r.metrics?.costPerConversion || 0) / 1_000_000,
  }));

  return { period: { startDate, endDate }, results };
}

async function adsDevicePerformance(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const campaignId = optionAsString(parsed.options, "campaign");
  const campaignFilter = campaignId ? `AND campaign.id = ${campaignId}` : "";

  const raw = await ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
    body: {
      query: `
        SELECT
          segments.device,
          campaign.name,
          metrics.clicks,
          metrics.impressions,
          metrics.cost_micros,
          metrics.conversions,
          metrics.cost_per_conversion,
          metrics.ctr
        FROM campaign
        WHERE segments.date BETWEEN '${startDate}' AND '${endDate}'
          ${campaignFilter}
        ORDER BY metrics.cost_micros DESC
      `,
    },
  }) as { results?: Record<string, unknown>[] }[];

  const results = (raw?.[0]?.results || []).map((r: any) => ({
    device: r.segments?.device,
    campaign: r.campaign?.name,
    clicks: Number(r.metrics?.clicks || 0),
    impressions: Number(r.metrics?.impressions || 0),
    cost: Number(r.metrics?.costMicros || 0) / 1_000_000,
    conversions: Number(r.metrics?.conversions || 0),
    costPerConversion: Number(r.metrics?.costPerConversion || 0) / 1_000_000,
    ctr: Math.round((r.metrics?.ctr || 0) * 10000) / 100,
  }));

  return { period: { startDate, endDate }, results };
}

interface AdsRow {
  campaign?: { name?: string; id?: string };
  metrics?: {
    impressions?: string;
    clicks?: string;
    costMicros?: string;
    conversions?: number;
    ctr?: number;
  };
}

async function adsCompare(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");
  const prev = parsePreviousPeriod(startDate, endDate);
  const campaignId = optionAsString(parsed.options, "campaign");
  const campaignFilter = campaignId ? `AND campaign.id = ${campaignId}` : "";
  const url = `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`;

  const buildQuery = (start: string, end: string) => ({
    method: "POST" as const,
    url,
    body: {
      query: `
        SELECT
          campaign.name,
          campaign.id,
          metrics.impressions,
          metrics.clicks,
          metrics.cost_micros,
          metrics.conversions,
          metrics.ctr
        FROM campaign
        WHERE segments.date BETWEEN '${start}' AND '${end}'
          ${campaignFilter}
          AND campaign.status != 'REMOVED'
      `,
    },
  });

  const [currentRaw, previousRaw] = await Promise.all([
    ctx.adsRequest(buildQuery(startDate, endDate)) as Promise<{ results?: AdsRow[] }[]>,
    ctx.adsRequest(buildQuery(prev.startDate, prev.endDate)) as Promise<{ results?: AdsRow[] }[]>,
  ]);

  const prevMap = new Map<string, AdsRow>();
  for (const r of previousRaw?.[0]?.results || []) {
    if (r.campaign?.id) prevMap.set(r.campaign.id, r);
  }

  const campaigns = (currentRaw?.[0]?.results || []).map((r) => {
    const p = r.campaign?.id ? prevMap.get(r.campaign.id) : undefined;
    const cost = Number(r.metrics?.costMicros || 0) / 1_000_000;
    const prevCost = Number(p?.metrics?.costMicros || 0) / 1_000_000;
    const conversions = Number(r.metrics?.conversions || 0);
    const prevConversions = Number(p?.metrics?.conversions || 0);
    const costUp = cost > prevCost;
    const conversionsDown = conversions < prevConversions;

    return {
      name: r.campaign?.name,
      id: r.campaign?.id,
      impressions: Number(r.metrics?.impressions || 0),
      impressionsDelta: Number(r.metrics?.impressions || 0) - Number(p?.metrics?.impressions || 0),
      clicks: Number(r.metrics?.clicks || 0),
      clicksDelta: Number(r.metrics?.clicks || 0) - Number(p?.metrics?.clicks || 0),
      cost: Math.round(cost * 100) / 100,
      costDelta: Math.round((cost - prevCost) * 100) / 100,
      conversions,
      conversionsDelta: conversions - prevConversions,
      ctr: Math.round((r.metrics?.ctr || 0) * 10000) / 100,
      direction: costUp && conversionsDown ? "degrading" : !costUp && !conversionsDown ? "improving" : "mixed",
    };
  });

  campaigns.sort((a, b) => Math.abs(b.costDelta) - Math.abs(a.costDelta));

  return { currentPeriod: { startDate, endDate }, previousPeriod: prev, campaigns };
}

async function adsRecommendations(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const typeFilter = optionAsString(parsed.options, "type");

  const typeWhitelist = [
    "KEYWORD", "MAXIMIZE_CONVERSIONS_OPT_IN", "ENHANCED_CPC_OPT_IN",
    "SEARCH_PARTNERS_OPT_IN", "MAXIMIZE_CLICKS_OPT_IN", "OPTIMIZE_AD_ROTATION",
    "KEYWORD_MATCH_TYPE", "MOVE_UNUSED_BUDGET", "TARGET_CPA_OPT_IN",
    "TEXT_AD", "RESPONSIVE_SEARCH_AD", "USE_BROAD_MATCH_KEYWORD",
    "RESPONSIVE_SEARCH_AD_IMPROVE_AD_STRENGTH",
  ];

  let typeClause = `AND recommendation.type IN (${typeWhitelist.map((t) => `'${t}'`).join(", ")})`;
  if (typeFilter) {
    typeClause = `AND recommendation.type = '${typeFilter.toUpperCase()}'`;
  }

  const raw = await ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
    body: {
      query: `
        SELECT
          recommendation.type,
          recommendation.impact,
          recommendation.campaign,
          recommendation.resource_name
        FROM recommendation
        WHERE recommendation.type != 'UNKNOWN'
          ${typeClause}
      `,
    },
  }) as { results?: Record<string, unknown>[] }[];

  const results = (raw?.[0]?.results || []).map((r: any) => ({
    type: r.recommendation?.type,
    impact: r.recommendation?.impact,
    campaign: r.recommendation?.campaign,
    resourceName: r.recommendation?.resourceName,
  }));

  return { results, count: results.length };
}

async function adsKeywords(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const subAction = parsed.positionals[1];
  if (!subAction) throw new Error("Usage: marketing-cli ads keywords <ideas|volume>");

  switch (subAction) {
    case "ideas":
      return adsKeywordIdeas(parsed, ctx);
    case "volume":
      return adsKeywordVolume(parsed, ctx);
    default:
      throw new Error(`Unknown keywords action '${subAction}'. Use: ideas, volume`);
  }
}

function geoToConstant(geo: string): string {
  const map: Record<string, string> = {
    IN: "2356", US: "2840", GB: "2826", AU: "2036",
    CA: "2124", DE: "2276", AE: "2784", SG: "2702",
  };
  return map[geo.toUpperCase()] || geo;
}

async function adsKeywordIdeas(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const seed = optionAsString(parsed.options, "seed");
  const pageUrl = optionAsString(parsed.options, "url");
  const geo = optionAsString(parsed.options, "geo") || "IN";
  const limit = Number(optionAsString(parsed.options, "limit") || "25");

  if (!seed && !pageUrl) {
    throw new Error("Provide --seed <keywords> and/or --url <page-url>");
  }

  const body: Record<string, unknown> = {
    language: "languageConstants/1000",
    geoTargetConstants: [`geoTargetConstants/${geoToConstant(geo)}`],
    keywordPlanNetwork: "GOOGLE_SEARCH",
  };

  if (seed && pageUrl) {
    body.keywordAndUrlSeed = {
      keywords: seed.split(",").map((k) => k.trim()),
      url: pageUrl,
    };
  } else if (seed) {
    body.keywordSeed = { keywords: seed.split(",").map((k) => k.trim()) };
  } else if (pageUrl) {
    body.urlSeed = { url: pageUrl };
  }

  const raw = await ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}:generateKeywordIdeas`,
    body,
  }) as { results?: Record<string, unknown>[] };

  const results = (raw?.results || []).slice(0, limit).map((r: any) => ({
    keyword: r.text,
    avgMonthlySearches: Number(r.keywordIdeaMetrics?.avgMonthlySearches || 0),
    competition: r.keywordIdeaMetrics?.competition,
    competitionIndex: r.keywordIdeaMetrics?.competitionIndex,
    lowBid: Number(r.keywordIdeaMetrics?.lowTopOfPageBidMicros || 0) / 1_000_000,
    highBid: Number(r.keywordIdeaMetrics?.highTopOfPageBidMicros || 0) / 1_000_000,
  }));

  return { seed, url: pageUrl, geo, results };
}

async function adsKeywordVolume(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const keywordsStr = optionAsString(parsed.options, "keywords");
  const geo = optionAsString(parsed.options, "geo") || "IN";

  if (!keywordsStr) {
    throw new Error("Provide --keywords <comma-separated-keywords>");
  }

  const keywords = keywordsStr.split(",").map((k) => k.trim());

  const raw = await ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}:generateKeywordHistoricalMetrics`,
    body: {
      keywords,
      language: "languageConstants/1000",
      geoTargetConstants: [`geoTargetConstants/${geoToConstant(geo)}`],
      keywordPlanNetwork: "GOOGLE_SEARCH",
    },
  }) as { results?: Record<string, unknown>[] };

  const results = (raw?.results || []).map((r: any) => {
    const metrics = r.keywordMetrics || {};
    const monthly = (metrics.monthlySearchVolumes || []).map((m: any) => ({
      month: m.month,
      year: m.year,
      volume: Number(m.monthlySearches || 0),
    }));

    return {
      keyword: r.text,
      avgVolume: Number(metrics.avgMonthlySearches || 0),
      competition: metrics.competition,
      competitionIndex: metrics.competitionIndex,
      lowBid: Number(metrics.lowTopOfPageBidMicros || 0) / 1_000_000,
      highBid: Number(metrics.highTopOfPageBidMicros || 0) / 1_000_000,
      monthlySearches: monthly,
    };
  });

  return { geo, keywords: results };
}

// ─── Geo targeting ──────────────────────────────────────────────────────────

async function adsGeo(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const subAction = parsed.positionals[1];
  if (!subAction) throw new Error("Usage: marketing-cli ads geo <list|set|add|remove> <campaign-id>");

  const campaignId = parsed.positionals[2] || optionAsString(parsed.options, "campaign");
  if (!campaignId) throw new Error("Campaign ID required");

  switch (subAction) {
    case "list":
      return adsGeoList(config, campaignId, ctx);
    case "set":
      return adsGeoSet(parsed, config, campaignId, ctx);
    case "add":
      return adsGeoAdd(parsed, config, campaignId, ctx);
    case "remove":
      return adsGeoRemove(parsed, config, campaignId, ctx);
    default:
      throw new Error(`Unknown geo action '${subAction}'. Use: list, set, add, remove`);
  }
}

async function adsGeoList(config: { customerId: string }, campaignId: string, ctx: CliContext): Promise<unknown> {
  const raw = await ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
    body: {
      query: `
        SELECT
          campaign_criterion.resource_name,
          campaign_criterion.location.geo_target_constant,
          campaign_criterion.negative
        FROM campaign_criterion
        WHERE campaign.id = ${campaignId}
          AND campaign_criterion.type = 'LOCATION'
      `,
    },
  }) as { results?: Record<string, unknown>[] }[];

  const criteria = (raw?.[0]?.results || []).map((r: any) => ({
    resourceName: r.campaignCriterion?.resourceName,
    geoTargetConstant: r.campaignCriterion?.location?.geoTargetConstant,
    negative: r.campaignCriterion?.negative || false,
  }));

  return { campaignId, locations: criteria };
}

async function adsGeoSet(parsed: ParsedArgs, config: { customerId: string }, campaignId: string, ctx: CliContext): Promise<unknown> {
  const locationsStr = optionAsString(parsed.options, "locations");
  if (!locationsStr) throw new Error("Provide --locations <comma-separated country codes, e.g. IN,US>");

  const newGeos = locationsStr.split(",").map((g) => g.trim().toUpperCase());

  // First, get existing location criteria
  const existing = await adsGeoList(config, campaignId, ctx) as { locations: { resourceName: string; negative: boolean }[] };

  const operations: unknown[] = [];

  // Remove all existing positive location criteria
  for (const loc of existing.locations) {
    if (!loc.negative) {
      operations.push({
        campaignCriterionOperation: {
          remove: loc.resourceName,
        },
      });
    }
  }

  // Add new location criteria
  for (const geo of newGeos) {
    const constantId = geoToConstant(geo);
    operations.push({
      campaignCriterionOperation: {
        create: {
          campaign: `customers/${config.customerId}/campaigns/${campaignId}`,
          location: {
            geoTargetConstant: `geoTargetConstants/${constantId}`,
          },
          negative: false,
        },
      },
    });
  }

  if (operations.length === 0) {
    return { message: "No changes needed" };
  }

  return ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
    body: { mutateOperations: operations },
  });
}

async function adsGeoAdd(parsed: ParsedArgs, config: { customerId: string }, campaignId: string, ctx: CliContext): Promise<unknown> {
  const location = optionAsString(parsed.options, "location");
  if (!location) throw new Error("Provide --location <country code, e.g. IN>");

  const constantId = geoToConstant(location.toUpperCase());

  return ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
    body: {
      mutateOperations: [
        {
          campaignCriterionOperation: {
            create: {
              campaign: `customers/${config.customerId}/campaigns/${campaignId}`,
              location: {
                geoTargetConstant: `geoTargetConstants/${constantId}`,
              },
              negative: false,
            },
          },
        },
      ],
    },
  });
}

async function adsGeoRemove(parsed: ParsedArgs, config: { customerId: string }, campaignId: string, ctx: CliContext): Promise<unknown> {
  const location = optionAsString(parsed.options, "location");
  if (!location) throw new Error("Provide --location <country code, e.g. US>");

  const targetConstant = `geoTargetConstants/${geoToConstant(location.toUpperCase())}`;

  // Find the criterion resource name for this location
  const existing = await adsGeoList(config, campaignId, ctx) as { locations: { resourceName: string; geoTargetConstant: string; negative: boolean }[] };
  const match = existing.locations.find((l) => l.geoTargetConstant === targetConstant && !l.negative);

  if (!match) {
    throw new Error(`Location '${location}' not found in campaign targeting`);
  }

  return ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:mutate`,
    body: {
      mutateOperations: [
        {
          campaignCriterionOperation: {
            remove: match.resourceName,
          },
        },
      ],
    },
  });
}

// ─── Performance ────────────────────────────────────────────────────────────

async function adsPerformance(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const { startDate, endDate } = parseDateRange(ctx.runtime.dateRange || "last_30d");

  return ctx.adsRequest({
    method: "POST",
    url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
    body: {
      query: `
        SELECT
          metrics.impressions,
          metrics.clicks,
          metrics.ctr,
          metrics.average_cpc,
          metrics.cost_micros,
          metrics.conversions,
          metrics.cost_per_conversion,
          metrics.conversions_value,
          segments.date
        FROM customer
        WHERE segments.date BETWEEN '${startDate}' AND '${endDate}'
        ORDER BY segments.date DESC
      `,
    },
  });
}

// ─── Conversions ─────────────────────────────────────────────────────────────

async function adsConversions(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const subAction = parsed.positionals[1] || "list";

  if (subAction === "list") {
    const result = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            conversion_action.id,
            conversion_action.name,
            conversion_action.status,
            conversion_action.type,
            conversion_action.category,
            conversion_action.primary_for_goal,
            conversion_action.counting_type,
            conversion_action.tag_snippets
          FROM conversion_action
          WHERE conversion_action.status != 'REMOVED'
          ORDER BY conversion_action.name
        `,
      },
    });
    return result;
  }

  if (subAction === "create") {
    const name = optionAsString(parsed.options, "name");
    const category = optionAsString(parsed.options, "category") || "LEAD";
    const primary = parsed.options.primary !== false; // default true

    if (!name) {
      throw new Error("Usage: marketing-cli ads conversions create --name 'Form Start' [--category LEAD] [--primary false]");
    }

    // Create conversion action
    const createResult = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/conversionActions:mutate`,
      body: {
        operations: [
          {
            create: {
              name: name,
              type: "WEBPAGE",
              category: category,
              status: "ENABLED",
              countingType: "ONE_PER_CLICK",
              primaryForGoal: primary,
              valueSettings: {
                defaultValue: 0,
                alwaysUseDefaultValue: true,
              },
            },
          },
        ],
      },
    });

    return createResult;
  }

  if (subAction === "update") {
    const id = parsed.positionals[2];
    const primary = parsed.options.primary;
    const status = optionAsString(parsed.options, "status");

    if (!id) {
      throw new Error("Usage: marketing-cli ads conversions update <id> [--primary true|false] [--status ENABLED|HIDDEN]");
    }

    if (primary === undefined && !status) {
      throw new Error("Must specify --primary true|false or --status ENABLED|HIDDEN");
    }

    const resourceName = `customers/${config.customerId}/conversionActions/${id}`;
    const updateFields: Record<string, unknown> = { resourceName };
    const updateMaskParts: string[] = [];

    if (primary !== undefined) {
      updateFields.primaryForGoal = primary === true || primary === "true";
      updateMaskParts.push("primaryForGoal");
    }

    if (status) {
      updateFields.status = status.toUpperCase();
      updateMaskParts.push("status");
    }

    const updateResult = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/conversionActions:mutate`,
      body: {
        operations: [
          {
            update: updateFields,
            updateMask: updateMaskParts.join(","),
          },
        ],
      },
    });

    return updateResult;
  }

  if (subAction === "goals") {
    const campaignId = parsed.positionals[2];

    let whereClause = "";
    if (campaignId) {
      whereClause = `WHERE campaign.id = ${campaignId}`;
    }

    const result = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            campaign.id,
            campaign.name,
            campaign_conversion_goal.campaign,
            campaign_conversion_goal.category,
            campaign_conversion_goal.origin,
            campaign_conversion_goal.biddable
          FROM campaign_conversion_goal
          ${whereClause}
          ORDER BY campaign.name
        `,
      },
    });
    return result;
  }

  throw new Error(`Unknown conversions action '${subAction}'. Use: list, create, update, goals`);
}

// ─── Content Exclusions ──────────────────────────────────────────────────────

// Content label types for exclusions
const CONTENT_LABELS: Record<string, string> = {
  // Sensitive content (valid Google Ads ContentLabelType enum values)
  "sexually-suggestive": "SEXUALLY_SUGGESTIVE",
  "tragedy": "TRAGEDY",
  "juvenile": "JUVENILE",
  "profanity": "PROFANITY",
  // Placement types
  "embedded-video": "EMBEDDED_VIDEO",
  "live-streaming": "LIVE_STREAMING_VIDEO",
  "below-the-fold": "BELOW_THE_FOLD",
  "parked-domain": "PARKED_DOMAIN",
  "social-issues": "SOCIAL_ISSUES",
};

// Placement types for exclusions
const PLACEMENT_TYPES: Record<string, string> = {
  "mobile-app": "MOBILE_APPLICATION",
  "mobile-app-category": "MOBILE_APP_CATEGORY",
  "youtube-channel": "YOUTUBE_CHANNEL",
  "youtube-video": "YOUTUBE_VIDEO",
  "website": "WEBSITE",
};

// Mobile app category IDs for common exclusions
const MOBILE_APP_CATEGORIES: Record<string, string> = {
  "games": "GAMES",  // All games
  "gambling": "GAME_CASINO",
  "kids": "FAMILY",
  "dating": "DATING",
  "social": "SOCIAL",
};

async function adsExclusions(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const config = ctx.ensureConfig();
  const subAction = parsed.positionals[1] || "list";

  if (subAction === "list") {
    // List account-level negative criteria (content exclusions)
    const result = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/googleAds:searchStream`,
      body: {
        query: `
          SELECT
            customer_negative_criterion.resource_name,
            customer_negative_criterion.type,
            customer_negative_criterion.content_label.type,
            customer_negative_criterion.placement.url,
            customer_negative_criterion.mobile_application.app_id,
            customer_negative_criterion.mobile_app_category.mobile_app_category_constant,
            customer_negative_criterion.youtube_channel.channel_id,
            customer_negative_criterion.youtube_video.video_id
          FROM customer_negative_criterion
        `,
      },
    });
    return result;
  }

  if (subAction === "add") {
    const type = optionAsString(parsed.options, "type");
    const value = optionAsString(parsed.options, "value");

    if (!type) {
      throw new Error(`Usage: marketing-cli ads exclusions add --type <type> --value <value>

Types:
  --type content-label --value <label>
    Labels: ${Object.keys(CONTENT_LABELS).join(", ")}

  --type mobile-app --value <app-id>
    Example: --value "com.facebook.katana"

  --type mobile-app-category --value <category>
    Categories: ${Object.keys(MOBILE_APP_CATEGORIES).join(", ")}

  --type youtube-channel --value <channel-id>
  --type youtube-video --value <video-id>
  --type website --value <url>
`);
    }

    let operation: Record<string, unknown> = {};

    if (type === "content-label") {
      const labelType = CONTENT_LABELS[value || ""] || value?.toUpperCase();
      operation = {
        create: {
          contentLabel: { type: labelType },
        },
      };
    } else if (type === "mobile-app") {
      if (!value) throw new Error("--value required: app ID (e.g., com.facebook.katana)");
      operation = {
        create: {
          mobileApplication: { appId: value },
        },
      };
    } else if (type === "mobile-app-category") {
      const categoryConst = MOBILE_APP_CATEGORIES[value || ""] || value;
      // Mobile app category constants are in format: mobileAppCategoryConstants/{category_id}
      operation = {
        create: {
          mobileAppCategory: {
            mobileAppCategoryConstant: `mobileAppCategoryConstants/${categoryConst}`,
          },
        },
      };
    } else if (type === "youtube-channel") {
      if (!value) throw new Error("--value required: YouTube channel ID");
      operation = {
        create: {
          youtubeChannel: { channelId: value },
        },
      };
    } else if (type === "youtube-video") {
      if (!value) throw new Error("--value required: YouTube video ID");
      operation = {
        create: {
          youtubeVideo: { videoId: value },
        },
      };
    } else if (type === "website") {
      if (!value) throw new Error("--value required: website URL");
      operation = {
        create: {
          placement: { url: value },
        },
      };
    } else {
      throw new Error(`Unknown exclusion type '${type}'. Use: content-label, mobile-app, mobile-app-category, youtube-channel, youtube-video, website`);
    }

    const result = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/customerNegativeCriteria:mutate`,
      body: { operations: [operation] },
    });

    return result;
  }

  if (subAction === "remove") {
    const resourceName = parsed.positionals[2];
    if (!resourceName) {
      throw new Error("Usage: marketing-cli ads exclusions remove <resource-name>");
    }

    const result = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/customerNegativeCriteria:mutate`,
      body: {
        operations: [{ remove: resourceName }],
      },
    });

    return result;
  }

  if (subAction === "add-preset") {
    const preset = parsed.positionals[2];

    if (!preset) {
      throw new Error(`Usage: marketing-cli ads exclusions add-preset <preset>

Presets:
  b2b-safe     Exclude games, gambling, kids content, dating apps
  brand-safe   Exclude sensitive content (profanity, drugs, violence, etc.)
  no-games     Exclude all mobile game inventory
`);
    }

    let operations: Record<string, unknown>[] = [];

    if (preset === "b2b-safe") {
      // B2B safe excludes: all games, kids/family content, casino games, juvenile content
      operations = [
        { create: { mobileAppCategory: { mobileAppCategoryConstant: "mobileAppCategoryConstants/60018" } } }, // All Games
        { create: { mobileAppCategory: { mobileAppCategoryConstant: "mobileAppCategoryConstants/60017" } } }, // Family/Kids
        { create: { mobileAppCategory: { mobileAppCategoryConstant: "mobileAppCategoryConstants/60003" } } }, // Casino Games
        { create: { contentLabel: { type: "JUVENILE" } } },
      ];
    } else if (preset === "brand-safe") {
      // Brand safe excludes: profanity, sexually suggestive, tragedy content
      operations = [
        { create: { contentLabel: { type: "PROFANITY" } } },
        { create: { contentLabel: { type: "SEXUALLY_SUGGESTIVE" } } },
        { create: { contentLabel: { type: "TRAGEDY" } } },
        { create: { mobileAppCategory: { mobileAppCategoryConstant: "mobileAppCategoryConstants/60003" } } }, // Casino Games
      ];
    } else if (preset === "no-games") {
      operations = [
        { create: { mobileAppCategory: { mobileAppCategoryConstant: "mobileAppCategoryConstants/60018" } } }, // Games
      ];
    } else {
      throw new Error(`Unknown preset '${preset}'. Use: b2b-safe, brand-safe, no-games`);
    }

    const result = await ctx.adsRequest({
      method: "POST",
      url: `${ADS_API}/customers/${config.customerId}/customerNegativeCriteria:mutate`,
      body: { operations },
    });

    return result;
  }

  throw new Error(`Unknown exclusions action '${subAction}'. Use: list, add, remove, add-preset`);
}
