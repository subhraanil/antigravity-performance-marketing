export type OutputFormat = "json" | "table" | "raw";

export interface OAuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // Unix ms
}

export interface LinkedInTokens {
  accessToken: string;
  expiresAt: number; // Unix ms
  refreshToken?: string;
}

export interface LinkedInConfig {
  clientId: string;
  clientSecret: string;
  tokens?: LinkedInTokens;
  personUrn?: string; // e.g. "urn:li:person:abc123"
}

export interface MetaAdsTokens {
  accessToken: string;
  expiresAt: number; // Unix ms
}

export interface MetaAdsConfig {
  appId: string;
  appSecret: string;
  adAccountId: string; // "act_1397924851642548"
  tokens?: MetaAdsTokens;
}

export interface MarketingConfig {
  clientId: string;
  clientSecret: string;
  developerToken: string;
  customerId: string; // Google Ads customer ID (no dashes)
  loginCustomerId?: string; // MCC manager account ID (no dashes)
  tokens?: OAuthTokens;
  linkedin?: LinkedInConfig;
  meta?: MetaAdsConfig;
  defaults?: {
    gaPropertyId?: string; // e.g. "properties/123456"
    gscSiteUrl?: string; // e.g. "https://example.com"
    dashboardUrl?: string; // e.g. "https://your-dashboard.workers.dev"
    dashboardPassword?: string; // Bearer token for dashboard API
    openrouterApiKey?: string; // OpenRouter API key for image generation
  };
}

export interface ParsedArgs {
  positionals: string[];
  options: Record<string, string | boolean | string[]>;
}

export interface RuntimeOptions {
  format: OutputFormat;
  verbose: boolean;
  help: boolean;
  dateRange?: string;
}

export interface RequestOptions {
  method: string;
  url: string;
  body?: unknown;
  headers?: Record<string, string>;
}

export interface CliContext {
  config: MarketingConfig | null;
  runtime: RuntimeOptions;
  ensureConfig: () => MarketingConfig;
  ensureTokens: () => OAuthTokens;
  googleRequest: (options: RequestOptions) => Promise<unknown>;
  adsRequest: (options: RequestOptions) => Promise<unknown>;
}
