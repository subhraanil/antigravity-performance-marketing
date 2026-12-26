import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { LinkedInConfig, LinkedInTokens, MarketingConfig, MetaAdsTokens, OAuthTokens } from "./types";

const SCOPES = [
  "https://www.googleapis.com/auth/adwords",
  "https://www.googleapis.com/auth/analytics.readonly",
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/youtube.readonly",
  "https://www.googleapis.com/auth/indexing",
];

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const REDIRECT_PORT = 8910;
const REDIRECT_URI = `http://localhost:${REDIRECT_PORT}`;
const REDIRECT_URI_SLASH = `${REDIRECT_URI}/`; // Facebook requires trailing slash

export function buildAuthUrl(clientId: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
  });
  return `${AUTH_URL}?${params.toString()}`;
}

export async function waitForAuthCode(): Promise<string> {
  return new Promise((resolve, reject) => {
    const server = createServer((req: IncomingMessage, res: ServerResponse) => {
      const url = new URL(req.url || "/", `http://localhost:${REDIRECT_PORT}`);
      const code = url.searchParams.get("code");
      const error = url.searchParams.get("error");

      if (error) {
        res.writeHead(400, { "Content-Type": "text/html" });
        res.end(`<h2>Authorization failed: ${error}</h2><p>You can close this tab.</p>`);
        server.close();
        reject(new Error(`OAuth error: ${error}`));
        return;
      }

      if (code) {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(`<h2>Marketing CLI authorized!</h2><p>You can close this tab.</p>`);
        server.close();
        resolve(code);
        return;
      }

      res.writeHead(404);
      res.end();
    });

    server.listen(REDIRECT_PORT, () => {});

    // Timeout after 2 minutes
    setTimeout(() => {
      server.close();
      reject(new Error("OAuth timeout — no authorization code received within 2 minutes."));
    }, 120_000);
  });
}

export async function exchangeCodeForTokens(
  clientId: string,
  clientSecret: string,
  code: string
): Promise<OAuthTokens> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Token exchange failed: ${text}`);
  }

  const data = (await response.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
  };

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
}

export async function refreshAccessToken(config: MarketingConfig): Promise<OAuthTokens> {
  if (!config.tokens?.refreshToken) {
    throw new Error("No refresh token. Run: marketing-cli auth login");
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: config.tokens.refreshToken,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Token refresh failed: ${text}`);
  }

  const data = (await response.json()) as {
    access_token: string;
    expires_in: number;
  };

  return {
    accessToken: data.access_token,
    refreshToken: config.tokens.refreshToken,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
}

// --- LinkedIn OAuth ---

const LINKEDIN_AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
const LINKEDIN_TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const LINKEDIN_SCOPES = ["openid", "profile", "w_member_social", "r_member_social"];

export function buildLinkedInAuthUrl(clientId: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    scope: LINKEDIN_SCOPES.join(" "),
  });
  return `${LINKEDIN_AUTH_URL}?${params.toString()}`;
}

export async function exchangeLinkedInCode(
  clientId: string,
  clientSecret: string,
  code: string
): Promise<LinkedInTokens> {
  const response = await fetch(LINKEDIN_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT_URI,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`LinkedIn token exchange failed: ${text}`);
  }

  const data = (await response.json()) as {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
  };

  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
    refreshToken: data.refresh_token,
  };
}

export async function refreshLinkedInToken(li: LinkedInConfig): Promise<LinkedInTokens> {
  if (!li.tokens?.refreshToken) {
    throw new Error("No LinkedIn refresh token. Run: marketing-cli linkedin login");
  }

  const response = await fetch(LINKEDIN_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: li.tokens.refreshToken,
      client_id: li.clientId,
      client_secret: li.clientSecret,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`LinkedIn token refresh failed: ${text}`);
  }

  const data = (await response.json()) as {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
  };

  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
    refreshToken: data.refresh_token || li.tokens.refreshToken,
  };
}

// --- Meta (Facebook) OAuth ---

const META_AUTH_URL = "https://www.facebook.com/v21.0/dialog/oauth";
const META_GRAPH_URL = "https://graph.facebook.com/v21.0";

export function buildMetaAuthUrl(appId: string): string {
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: REDIRECT_URI_SLASH,
    scope: "ads_read",
    response_type: "code",
  });
  return `${META_AUTH_URL}?${params.toString()}`;
}

/** Exchange authorization code for a short-lived token, then swap for a long-lived token. */
export async function exchangeMetaCode(
  appId: string,
  appSecret: string,
  code: string,
): Promise<MetaAdsTokens> {
  // Step 1: code → short-lived token
  const shortRes = await fetch(`${META_GRAPH_URL}/oauth/access_token?` + new URLSearchParams({
    client_id: appId,
    client_secret: appSecret,
    redirect_uri: REDIRECT_URI_SLASH,
    code,
  }));

  if (!shortRes.ok) {
    const text = await shortRes.text();
    throw new Error(`Meta code exchange failed: ${text}`);
  }

  const shortData = (await shortRes.json()) as { access_token: string };

  // Step 2: short-lived → long-lived token
  return exchangeMetaLongLivedToken(appId, appSecret, shortData.access_token);
}

/** Exchange a short-lived token for a long-lived token (~60 days). */
export async function exchangeMetaLongLivedToken(
  appId: string,
  appSecret: string,
  shortToken: string,
): Promise<MetaAdsTokens> {
  const res = await fetch(`${META_GRAPH_URL}/oauth/access_token?` + new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: appId,
    client_secret: appSecret,
    fb_exchange_token: shortToken,
  }));

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Meta long-lived token exchange failed: ${text}`);
  }

  const data = (await res.json()) as { access_token: string; expires_in?: number };

  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + (data.expires_in || 5_184_000) * 1000, // default 60 days
  };
}

/** Re-exchange a current long-lived token for a new long-lived token. */
export async function refreshMetaToken(
  appId: string,
  appSecret: string,
  currentToken: string,
): Promise<MetaAdsTokens> {
  return exchangeMetaLongLivedToken(appId, appSecret, currentToken);
}
