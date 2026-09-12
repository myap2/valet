import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

function isPublicLaunchUrl(value) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:")
      && url.hostname !== "localhost"
      && url.hostname !== "127.0.0.1"
      && url.hostname !== "[::1]";
  } catch {
    return false;
  }
}

export function evaluateReleaseReadiness(config) {
  const findings = [];
  if (config.launchReady !== "true") findings.push('Set SITE_LAUNCH_READY="true" only after the launch checklist is complete.');
  if (!isPublicLaunchUrl(config.siteUrl)) findings.push("Set NEXT_PUBLIC_SITE_URL to a valid, non-local public site URL.");
  if (config.placeholderBranding) findings.push("Replace placeholder branding and verify published public site content before launch.");
  if (!config.contactGatewayReady) findings.push("Connect and verify the production contact gateway before launch.");
  return { ready: findings.length === 0, findings };
}

export function getPreviewReleaseConfig(env = process.env) {
  const isExplicitPreview = env.SITE_LAUNCH_READY !== "true";
  return {
    launchReady: env.SITE_LAUNCH_READY,
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    placeholderBranding: isExplicitPreview || env.PLACEHOLDER_BRANDING === "true",
    contactGatewayReady: !isExplicitPreview && env.CONTACT_GATEWAY_READY !== "false",
  };
}

export function assertLaunchBuildReadiness(env = process.env) {
  if (env.SITE_LAUNCH_READY !== "true") return;

  const report = evaluateReleaseReadiness(getPreviewReleaseConfig(env));
  if (!report.ready) throw new Error(`Production build blocked:\n${report.findings.map((finding) => `- ${finding}`).join("\n")}`);
}

function run() {
  const report = evaluateReleaseReadiness(getPreviewReleaseConfig());
  if (report.ready) {
    console.log("Release check passed.");
    return;
  }
  console.error("Release check blocked:");
  for (const finding of report.findings) console.error(`- ${finding}`);
  process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) run();
