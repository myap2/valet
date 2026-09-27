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
