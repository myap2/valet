const LOCAL_FALLBACK = new URL("http://localhost:3000");

export function getSafeSiteUrl(value = process.env.NEXT_PUBLIC_SITE_URL) {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" || url.protocol === "http:" ? new URL(url.origin) : LOCAL_FALLBACK;
  } catch {
    return LOCAL_FALLBACK;
  }
}

export function isLaunchReady(value = process.env.SITE_LAUNCH_READY) {
  return value === "true";
}
