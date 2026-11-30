import "server-only";

export type PesapalMode = "sandbox" | "live";

export type PesapalConfig = {
  mode: PesapalMode;
  consumerKey: string;
  consumerSecret: string;
  ipnId: string;
  apiBaseUrl: string;
  siteUrl: string;
};

export function getPesapalConfig(): PesapalConfig | null {
  const mode = process.env.PESAPAL_MODE;
  const consumerKey = process.env.PESAPAL_CONSUMER_KEY;
  const consumerSecret = process.env.PESAPAL_CONSUMER_SECRET;
  const ipnId = process.env.PESAPAL_IPN_ID;
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (
    (mode !== "sandbox" && mode !== "live") ||
    !consumerKey ||
    !consumerSecret ||
    !ipnId ||
    !configuredSiteUrl ||
    (mode === "live" && process.env.NODE_ENV !== "production")
  ) {
    return null;
  }

  let siteUrl: URL;
  try {
    siteUrl = new URL(configuredSiteUrl);
  } catch {
    return null;
  }

  if (
    (siteUrl.protocol !== "https:" && !(mode === "sandbox" && siteUrl.hostname === "localhost")) ||
    siteUrl.username ||
    siteUrl.password
  ) {
    return null;
  }

  return {
    mode,
    consumerKey,
    consumerSecret,
    ipnId,
    apiBaseUrl:
      mode === "live"
        ? "https://pay.pesapal.com/v3"
        : "https://cybqa.pesapal.com/pesapalv3",
    siteUrl: siteUrl.origin,
  };
}

export function getPesapalMode(): PesapalMode | null {
  return getPesapalConfig()?.mode ?? null;
}

export async function getPesapalAccessToken(config: PesapalConfig): Promise<string> {
  const response = await fetch(`${config.apiBaseUrl}/api/Auth/RequestToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      consumer_key: config.consumerKey,
      consumer_secret: config.consumerSecret,
    }),
    cache: "no-store",
  });
  const result = (await response.json()) as { token?: unknown };

  if (!response.ok || typeof result.token !== "string" || !result.token) {
    throw new Error(`Pesapal authentication failed with HTTP ${response.status}`);
  }

  return result.token;
}
