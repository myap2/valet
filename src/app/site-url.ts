const LOCAL_FALLBACK = new URL("http://localhost:3000");

export function getSafeSiteUrl(value = process.env.NEXT_PUBLIC_SITE_URL) {
  const deploymentUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "";

  for (const candidate of [value, deploymentUrl]) {
    try {
      const url = new URL(candidate ?? "");
      if (url.protocol === "https:" || url.protocol === "http:") {
        return new URL(url.origin);
      }
    } catch {
      // Try the deployment origin before falling back to local development.
    }
  }

  return LOCAL_FALLBACK;
}

export function isLaunchReady(value = process.env.SITE_LAUNCH_READY) {
  return value === "true";
}

/** A copied launch flag must never enable indexing on development or previews. */
export function canIndexSite(): boolean {
  if (!isLaunchReady() || process.env.NODE_ENV !== "production") return false;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return false;
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "");
    return url.protocol === "https:" && !url.username && !url.password
      && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
      && !url.hostname.endsWith(".localhost");
  } catch {
    return false;
  }
}
