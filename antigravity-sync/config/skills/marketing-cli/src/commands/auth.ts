import { clearConfig, loadConfig, saveConfig } from "../config";
import { buildAuthUrl, exchangeCodeForTokens, waitForAuthCode } from "../oauth";
import type { CliContext, MarketingConfig, ParsedArgs } from "../types";
import { optionAsString } from "../args";

export async function runAuth(parsed: ParsedArgs, ctx: CliContext): Promise<unknown> {
  const action = parsed.positionals[0] || "status";

  if (action === "status") {
    if (!ctx.config?.tokens) {
      return { loggedIn: false };
    }
    return {
      loggedIn: true,
      customerId: ctx.config.customerId,
      tokenExpiry: new Date(ctx.config.tokens.expiresAt).toISOString(),
      defaults: ctx.config.defaults || {},
    };
  }

  if (action === "logout") {
    await clearConfig();
    return { success: true, message: "Logged out. Tokens cleared." };
  }

  if (action === "login") {
    const existing = await loadConfig();

    const clientId = optionAsString(parsed.options, "client-id") || existing?.clientId;
    const clientSecret = optionAsString(parsed.options, "client-secret") || existing?.clientSecret;
    const developerToken = optionAsString(parsed.options, "developer-token") || existing?.developerToken;
    const customerId = (optionAsString(parsed.options, "customer-id") || existing?.customerId || "").replace(/-/g, "");
    const loginCustomerId = (optionAsString(parsed.options, "login-customer-id") || existing?.loginCustomerId || "").replace(/-/g, "");

    if (!clientId || !clientSecret || !developerToken || !customerId) {
      throw new Error(
        "Google Ads credentials required on first login. Run:\n" +
          "  marketing-cli auth login \\\n" +
          "    --client-id YOUR_OAUTH_CLIENT_ID \\\n" +
          "    --client-secret YOUR_OAUTH_CLIENT_SECRET \\\n" +
          "    --developer-token YOUR_DEV_TOKEN \\\n" +
          "    --customer-id YOUR_CUSTOMER_ID \\\n" +
          "    --login-customer-id YOUR_MCC_ID\n\n" +
          "Create OAuth credentials at https://console.cloud.google.com/apis/credentials\n" +
          "Set redirect URI to http://localhost:8910"
      );
    }

    const authUrl = buildAuthUrl(clientId);
    process.stderr.write(`Opening browser for Google authorization...\n`);
    process.stderr.write(`If the browser doesn't open, visit:\n${authUrl}\n\n`);

    // Open browser
    const { exec } = await import("node:child_process");
    exec(`open "${authUrl}"`);

    const code = await waitForAuthCode();
    const tokens = await exchangeCodeForTokens(clientId, clientSecret, code);

    const config: MarketingConfig = {
      clientId,
      clientSecret,
      developerToken,
      customerId,
      loginCustomerId,
      tokens,
      defaults: existing?.defaults,
    };

    await saveConfig(config);
    return {
      success: true,
      message: "Logged in successfully.",
      customerId: config.customerId,
      tokenExpiry: new Date(tokens.expiresAt).toISOString(),
    };
  }

  if (action === "set-defaults") {
    const config = ctx.ensureConfig();
    const gaProperty = optionAsString(parsed.options, "ga-property");
    const gscSite = optionAsString(parsed.options, "gsc-site");
    const dashboardUrl = optionAsString(parsed.options, "dashboard-url");
    const dashboardPassword = optionAsString(parsed.options, "dashboard-password");
    const openrouterApiKey = optionAsString(parsed.options, "openrouter-api-key");

    config.defaults = {
      ...config.defaults,
      ...(gaProperty ? { gaPropertyId: gaProperty } : {}),
      ...(gscSite ? { gscSiteUrl: gscSite } : {}),
      ...(dashboardUrl ? { dashboardUrl } : {}),
      ...(dashboardPassword ? { dashboardPassword } : {}),
      ...(openrouterApiKey ? { openrouterApiKey } : {}),
    };

    await saveConfig(config);
    return { success: true, defaults: config.defaults };
  }

  throw new Error(`Unknown auth action '${action}'`);
}
