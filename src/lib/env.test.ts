import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getEmailEnv, getOptionalPublicServerEnv, getPrivateDatabaseEnv, getPublicServerEnv } from "./env";

describe("environment boundaries", () => {
  beforeEach(() => {
    for (const key of ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "RESEND_API_KEY", "RESEND_FROM_EMAIL", "COMPANY_NOTIFICATION_EMAIL"]) vi.stubEnv(key, "");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("allows local content when only the public site URL is set", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://redrockvalet.com");
    expect(getOptionalPublicServerEnv()).toBeUndefined();
  });
  it("does not enable remote content when only a private database is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "private-database-key");
    expect(getOptionalPublicServerEnv()).toBeUndefined();
  });
  it("rejects incomplete explicitly enabled remote content", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "public-key");
    expect(() => getOptionalPublicServerEnv()).toThrow();
    expect(() => getPublicServerEnv()).toThrow();
  });
  it("loads public content credentials without any private secrets", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "public-key");
    expect(getPublicServerEnv()).toMatchObject({ supabaseUrl: "https://project.supabase.co", supabaseAnonKey: "public-key" });
  });
  it("loads private database independently of mail and public content", () => {
    vi.stubEnv("SUPABASE_URL", "https://private.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "private-database-key");
    expect(getPrivateDatabaseEnv()).toEqual({ supabaseUrl: "https://private.supabase.co", supabaseServiceRoleKey: "private-database-key" });
    expect(() => getEmailEnv()).toThrow();
  });
  it("supports the existing database URL but prefers the private name", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://old.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "private-database-key");
    expect(getPrivateDatabaseEnv().supabaseUrl).toBe("https://old.supabase.co");
    vi.stubEnv("SUPABASE_URL", "https://new.supabase.co");
    expect(getPrivateDatabaseEnv().supabaseUrl).toBe("https://new.supabase.co");
  });
  it("rejects private access without a service-role key", () => {
    vi.stubEnv("SUPABASE_URL", "https://private.supabase.co");
    expect(() => getPrivateDatabaseEnv()).toThrow(/SUPABASE_SERVICE_ROLE_KEY/);
  });
  it("loads mail independently and supports a display name in the sender", () => {
    vi.stubEnv("RESEND_API_KEY", "re_unit_test_only");
    vi.stubEnv("RESEND_FROM_EMAIL", "Red Rock Valet <inquiries@redrockvalet.com>");
    vi.stubEnv("COMPANY_NOTIFICATION_EMAIL", "redrockvalet.requests@gmail.com");
    expect(getEmailEnv()).toMatchObject({ companyNotificationEmail: "redrockvalet.requests@gmail.com" });
    vi.stubEnv("RESEND_FROM_EMAIL", "invalid sender");
    expect(() => getEmailEnv()).toThrow(/RESEND_FROM_EMAIL/);
  });
});
