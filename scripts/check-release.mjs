import { resolve } from "node:path";
import { isIP } from "node:net";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import { z } from "zod";

function isPublicHttpsUrl(value, originOnly = false) {
  try {
    const url = new URL(value);
    const hostname = url.hostname.replace(/^\[|\]$/g, "");
    const reserved = /(^|\.)(localhost|local|internal|example|invalid|test)$/.test(hostname)
      || /(^|\.)example\.(com|net|org)$/.test(hostname);
    return url.protocol === "https:" && !isIP(hostname) && hostname.includes(".") && !reserved
      && !url.username && !url.password && !url.search && !url.hash
      && (!originOnly || (url.pathname === "/" && !url.port));
  } catch { return false; }
}

function isConfiguredSecret(value, minLength = 32) {
  return typeof value === "string" && value.length >= minLength && value.trim() === value
    && !/(change.?me|change.this|your[-_ ]|placeholder|replace.me)/i.test(value)
    && new Set(value).size >= 8;
}

function isPrivateDatabaseKey(value) {
  if (!isConfiguredSecret(value)) return false;
  if (value.startsWith("sb_secret_")) return true;
  try {
    const parts = value.split(".");
    if (parts.length !== 3 || !value.startsWith("eyJ")) return false;
    // This checks the key type, not authenticity. The owner must test access.
    return JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")).role === "service_role";
  } catch { return false; }
}

function isCompanySender(value) {
  if (typeof value !== "string" || /[\r\n]/.test(value)) return false;
  const address = value.match(/^[^<>]+<([^<>]+)>$/)?.[1] ?? value;
  if (!z.string().email().safeParse(address).success) return false;
  const domain = address.split("@")[1].toLowerCase();
  return !["gmail.com", "googlemail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com", "resend.dev"].includes(domain)
    && isPublicHttpsUrl(`https://${domain}`);
}

export function getPreviewReleaseConfig(env = process.env) {
  return {
    launchReady: env.SITE_LAUNCH_READY,
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    contentApproved: env.SITE_CONTENT_APPROVED === "true" && env.PLACEHOLDER_BRANDING !== "true",
    contactGatewayVerified: env.CONTACT_GATEWAY_VERIFIED === "true",
    trustedHosting: env.HOSTING_PROVIDER === "netlify" || env.VERCEL === "1",
    databaseUrlValid: isPublicHttpsUrl(env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL, true),
    databaseKeyValid: isPrivateDatabaseKey(env.SUPABASE_SERVICE_ROLE_KEY),
    emailKeyValid: isConfiguredSecret(env.RESEND_API_KEY, 20) && /^re_/.test(env.RESEND_API_KEY ?? ""),
    senderValid: isCompanySender(env.RESEND_FROM_EMAIL),
    recipientValid: z.string().email().safeParse(env.COMPANY_NOTIFICATION_EMAIL).success,
    rateSecretValid: isConfiguredSecret(env.RATE_LIMIT_SECRET),
    cronSecretValid: isConfiguredSecret(env.CRON_SECRET) && env.CRON_SECRET !== env.RATE_LIMIT_SECRET,
  };
}

export function evaluateReleaseReadiness(config) {
  const findings = [];
  if (config.launchReady !== "true") findings.push('Set SITE_LAUNCH_READY="true" only after the owner launch checklist is complete.');
  if (!isPublicHttpsUrl(config.siteUrl, true)) findings.push("Set NEXT_PUBLIC_SITE_URL to the final public HTTPS site URL (origin only).");
  if (!config.contentApproved) findings.push("Review business details and privacy copy, then set SITE_CONTENT_APPROVED=true.");
  if (!config.contactGatewayVerified) findings.push("Verify live storage, both emails, and scheduled retries, then set CONTACT_GATEWAY_VERIFIED=true.");
  if (!config.trustedHosting) findings.push("Set HOSTING_PROVIDER=netlify on Netlify, or deploy on Vercel (VERCEL=1 automatically); other hosts require a trusted client-IP adapter.");
  if (!config.databaseUrlValid) findings.push("Set SUPABASE_URL to your HTTPS project URL.");
  if (!config.databaseKeyValid) findings.push("Set SUPABASE_SERVICE_ROLE_KEY to a Supabase secret or legacy service-role key.");
  if (!config.emailKeyValid) findings.push("Set RESEND_API_KEY to a real Resend sending API key.");
  if (!config.senderValid) findings.push("Set RESEND_FROM_EMAIL to an address on your verified company domain.");
  if (!config.recipientValid) findings.push("Set COMPANY_NOTIFICATION_EMAIL to your monitored email inbox.");
  if (!config.rateSecretValid) findings.push("Generate a random RATE_LIMIT_SECRET of at least 32 characters; do not use a template value.");
  if (!config.cronSecretValid) findings.push("Generate a separate random CRON_SECRET of at least 32 characters.");
  return { ready: findings.length === 0, findings };
}

export function assertLaunchBuildReadiness(env = process.env) {
  if (env.SITE_LAUNCH_READY !== "true") return;
  const report = evaluateReleaseReadiness(getPreviewReleaseConfig(env));
  if (!report.ready) throw new Error(`Production build blocked:\n${report.findings.map((finding) => `- ${finding}`).join("\n")}`);
}

function run() {
  // Use the production-build load order, including ignored .env.local.
  nextEnv.loadEnvConfig(process.cwd(), false);
  const report = evaluateReleaseReadiness(getPreviewReleaseConfig());
  if (report.ready) {
    console.log("Release configuration passed. Live delivery and content approval are owner attestations, not automated provider checks.");
    return;
  }
  console.error("Release check blocked:");
  for (const finding of report.findings) console.error(`- ${finding}`);
  process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) run();
