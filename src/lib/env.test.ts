import { afterEach, describe, expect, it, vi } from "vitest";

const envKeys = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "COMPANY_NOTIFICATION_EMAIL",
  "RATE_LIMIT_SECRET",
  "SITE_LAUNCH_READY",
] as const;

const originalEnvironment = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));

function restoreEnvironment() {
  for (const key of envKeys) {
    const value = originalEnvironment[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

async function loadEnvModule() {
  vi.resetModules();
  return import("./env");
}

describe("server environment", () => {
  afterEach(() => {
    restoreEnvironment();
    vi.resetModules();
  });

  it("does not require secrets until the server environment is requested", async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    await expect(loadEnvModule()).resolves.toBeDefined();
  });

  it("keeps the required public environment parser strict", async () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const { getPublicServerEnv } = await loadEnvModule();

    expect(() => getPublicServerEnv()).toThrow(/NEXT_PUBLIC_SITE_URL/i);
  });

  it("treats an entirely absent public environment as optional", async () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const { getOptionalPublicServerEnv } = await loadEnvModule();

    expect(getOptionalPublicServerEnv()).toBeUndefined();
  });

  it("rejects partial public environment configuration", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://valet.example";
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const { getOptionalPublicServerEnv } = await loadEnvModule();

    expect(() => getOptionalPublicServerEnv()).toThrow(/NEXT_PUBLIC_SUPABASE_URL/i);
  });

  it("returns the configured public and server Supabase credentials", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://valet.example";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    process.env.RESEND_API_KEY = "resend-key";
    process.env.RESEND_FROM_EMAIL = "Valet <hello@valet.example>";
    process.env.COMPANY_NOTIFICATION_EMAIL = "ops@valet.example";
    process.env.RATE_LIMIT_SECRET = "rate-limit-secret";
    process.env.SITE_LAUNCH_READY = "false";

    const { getServerEnv } = await loadEnvModule();

    expect(getServerEnv()).toMatchObject({
      siteUrl: "https://valet.example",
      supabaseUrl: "https://project.supabase.co",
      supabaseAnonKey: "anon-key",
      supabaseServiceRoleKey: "service-role-key",
      siteLaunchReady: false,
    });
  });

  it("rejects a missing service-role key when private access is requested", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://valet.example";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.RESEND_API_KEY = "resend-key";
    process.env.RESEND_FROM_EMAIL = "Valet <hello@valet.example>";
    process.env.COMPANY_NOTIFICATION_EMAIL = "ops@valet.example";
    process.env.RATE_LIMIT_SECRET = "rate-limit-secret";
    process.env.SITE_LAUNCH_READY = "false";

    const { getServerEnv } = await loadEnvModule();

    expect(() => getServerEnv()).toThrow(/SUPABASE_SERVICE_ROLE_KEY/i);
  });
});
