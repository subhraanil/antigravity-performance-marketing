import { loadConfig, saveConfig } from "./config";
import { refreshAccessToken } from "./oauth";
import type { MarketingConfig, OAuthTokens, RequestOptions, RuntimeOptions } from "./types";

const REFRESH_BUFFER_MS = 5 * 60 * 1000; // 5 minutes before expiry

async function ensureFreshTokens(config: MarketingConfig): Promise<OAuthTokens> {
  if (!config.tokens) {
    throw new Error("Not logged in. Run: marketing-cli auth login");
  }

  if (Date.now() < config.tokens.expiresAt - REFRESH_BUFFER_MS) {
    return config.tokens;
  }

  const newTokens = await refreshAccessToken(config);
  config.tokens = newTokens;
  await saveConfig(config);
  return newTokens;
}

async function doRequest(
  url: string,
  method: string,
  headers: Record<string, string>,
  body: unknown | undefined,
  verbose: boolean
): Promise<unknown> {
  if (verbose) {
    process.stderr.write(`[http] ${method.toUpperCase()} ${url}\n`);
  }

  const init: RequestInit = { method, headers };

  if (body !== undefined) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
    init.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  const response = await fetch(url, init);
  const contentType = response.headers.get("content-type") || "";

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

export function createGoogleRequester(config: MarketingConfig, runtime: RuntimeOptions) {
  return async (options: RequestOptions): Promise<unknown> => {
    const tokens = await ensureFreshTokens(config);
    const headers: Record<string, string> = {
      Authorization: `Bearer ${tokens.accessToken}`,
      ...options.headers,
    };
    return doRequest(options.url, options.method, headers, options.body, runtime.verbose);
  };
}

export function createAdsRequester(config: MarketingConfig, runtime: RuntimeOptions) {
  return async (options: RequestOptions): Promise<unknown> => {
    const tokens = await ensureFreshTokens(config);
    const headers: Record<string, string> = {
      Authorization: `Bearer ${tokens.accessToken}`,
      "developer-token": config.developerToken,
      ...options.headers,
    };
    if (config.loginCustomerId) {
      headers["login-customer-id"] = config.loginCustomerId;
    }
    return doRequest(options.url, options.method, headers, options.body, runtime.verbose);
  };
}
