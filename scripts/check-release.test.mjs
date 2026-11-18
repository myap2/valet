import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { assertLaunchBuildReadiness, evaluateReleaseReadiness, getPreviewReleaseConfig } from "./check-release.mjs";

function configured() {
  return {
    SITE_LAUNCH_READY: "true", NEXT_PUBLIC_SITE_URL: "https://redrockvalet.com",
    SITE_CONTENT_APPROVED: "true", CONTACT_GATEWAY_VERIFIED: "true", VERCEL: "1",
    SUPABASE_URL: "https://project.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "sb_secret_aValidLookingUnitTestValueWithLength",
    RESEND_API_KEY: "re_aValidLookingUnitTestValue", RESEND_FROM_EMAIL: "Red Rock Valet <inquiries@redrockvalet.com>",
    COMPANY_NOTIFICATION_EMAIL: "redrockvalet.requests@gmail.com",
    RATE_LIMIT_SECRET: "71a09c30cb5187d4db87058ce32edc67ea6281d593356542",
    CRON_SECRET: "63fac3249e9db808064ca7df01c75a5bfb8527a01400bc63",
  };
}
describe("release readiness", () => {
  it("blocks a launch flag and URL without credentials or owner verification", () => {
    const report = evaluateReleaseReadiness(getPreviewReleaseConfig({ SITE_LAUNCH_READY: "true", NEXT_PUBLIC_SITE_URL: "https://redrockvalet.com" }));
    expect(report.ready).toBe(false);
    for (const field of ["SUPABASE_SERVICE_ROLE_KEY", "RESEND_API_KEY", "CONTACT_GATEWAY_VERIFIED", "SITE_CONTENT_APPROVED"]) expect(report.findings.join(" ")).toContain(field);
  });
  it("accepts complete configuration without an optional public content backend", () => {
    expect(evaluateReleaseReadiness(getPreviewReleaseConfig(configured()))).toEqual({ ready: true, findings: [] });
  });
  it("accepts explicitly configured Netlify hosting without Vercel", () => {
    const env = { ...configured(), VERCEL: "", HOSTING_PROVIDER: "netlify" };
    expect(evaluateReleaseReadiness(getPreviewReleaseConfig(env))).toEqual({ ready: true, findings: [] });
    expect(() => assertLaunchBuildReadiness(env)).not.toThrow();
  });
  it("rejects an unknown host even with otherwise complete configuration", () => {
    expect(evaluateReleaseReadiness(getPreviewReleaseConfig({ ...configured(), VERCEL: "", HOSTING_PROVIDER: "unknown" })).ready).toBe(false);
  });
  it.each(["http://redrockvalet.com", "https://localhost", "https://127.0.0.1", "https://example.com", "https://valet.example", "https://10.0.0.1", "https://user:pass@redrockvalet.com", "https://redrockvalet.com/contact"])("rejects unsafe or placeholder launch URL %s", (url) => {
    expect(evaluateReleaseReadiness(getPreviewReleaseConfig({ ...configured(), NEXT_PUBLIC_SITE_URL: url })).ready).toBe(false);
  });
  it.each(["RATE_LIMIT_SECRET", "CRON_SECRET"])("rejects a template or weak %s", (key) => {
    for (const value of ["", "short", "change-this-to-a-secure-random-string-at-least-32-chars", "replace.me.0123456789ABCDEFGabcdef", "a".repeat(64)]) {
      const report = evaluateReleaseReadiness(getPreviewReleaseConfig({ ...configured(), [key]: value }));
      expect(report.ready).toBe(false);
      expect(report.findings.join(" ")).toContain(key);
    }
  });
  it("requires a company-domain sender", () => {
    for (const from of ["redrockvalet.requests@gmail.com", "onboarding@resend.dev", "bad-address"]) expect(evaluateReleaseReadiness(getPreviewReleaseConfig({ ...configured(), RESEND_FROM_EMAIL: from })).ready).toBe(false);
  });
  it("does not leak credential values in findings", () => {
    const badSecret = "short-but-private";
    const report = evaluateReleaseReadiness(getPreviewReleaseConfig({ ...configured(), RESEND_API_KEY: badSecret }));
    expect(report.ready).toBe(false);
    expect(JSON.stringify(report)).not.toContain(badSecret);
  });
  it("rejects legacy public JWTs and malformed keys as private database credentials", () => {
    const jwt = (role) => [Buffer.from('{"alg":"HS256"}').toString("base64url"), Buffer.from(JSON.stringify({ role })).toString("base64url"), "synthetic-signature"].join(".");
    for (const key of [jwt("anon"), jwt("authenticated"), "eyJ-malformed-private-key-with-enough-characters"]) {
      expect(evaluateReleaseReadiness(getPreviewReleaseConfig({ ...configured(), SUPABASE_SERVICE_ROLE_KEY: key })).ready).toBe(false);
    }
    expect(evaluateReleaseReadiness(getPreviewReleaseConfig({ ...configured(), SUPABASE_SERVICE_ROLE_KEY: jwt("service_role") })).ready).toBe(true);
  });
  it("allows preview builds but blocks incomplete launch builds", () => {
    expect(() => assertLaunchBuildReadiness({ SITE_LAUNCH_READY: "false" })).not.toThrow();
    expect(() => assertLaunchBuildReadiness({ SITE_LAUNCH_READY: "true" })).toThrow(/Production build blocked/);
    expect(() => assertLaunchBuildReadiness(configured())).not.toThrow();
  });
  it("loads ignored local settings when run as a standalone command", () => {
    const directory = mkdtempSync(join(tmpdir(), "valet-release-test-"));
    try {
      writeFileSync(join(directory, ".env.local"), Object.entries(configured()).map(([key, value]) => `${key}=${value}`).join("\n"));
      const env = { PATH: process.env.PATH, NODE_ENV: "production" };
      const result = spawnSync(process.execPath, [resolve("scripts/check-release.mjs")], { cwd: directory, env, encoding: "utf8" });
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout).toContain("Release configuration passed");
      expect(result.stdout).not.toContain(configured().RESEND_API_KEY);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
