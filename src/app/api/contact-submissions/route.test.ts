import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { submitContact, afterResponse, processNotifications } = vi.hoisted(() => ({ submitContact: vi.fn(), afterResponse: vi.fn(), processNotifications: vi.fn() }));
vi.mock("next/server", async (importOriginal) => ({ ...await importOriginal<typeof import("next/server")>(), after: afterResponse }));
vi.mock("../../../features/contact/notifications.server", () => ({ processContactNotifications: processNotifications }));
vi.mock("../../../features/contact/service.server", () => ({ submitContact }));
import { POST } from "./route";

function request(body: unknown = { name: "Jane Doe" }, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost/api/contact-submissions", { method: "POST", headers: { "Content-Type": "application/json", "x-vercel-forwarded-for": "203.0.113.10", ...headers }, body: JSON.stringify(body) });
}
beforeEach(() => { vi.stubEnv("VERCEL", "1"); vi.stubEnv("HOSTING_PROVIDER", ""); submitContact.mockResolvedValue({ ok: true, referenceCode: "VC-20261015-XYZ12345", submissionId: "ae267c82-6822-4650-bc51-359ebef49cc2" }); });
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

describe("POST /api/contact-submissions", () => {
  it("returns the durable reference on success", async () => {
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "success", reference: "VC-20261015-XYZ12345" });
  });

  it("returns the receipt before background delivery and does not expose the database ID", async () => {
    processNotifications.mockImplementation(() => new Promise(() => {}));
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "success", reference: "VC-20261015-XYZ12345" });
    expect(processNotifications).not.toHaveBeenCalled();
    expect(afterResponse).toHaveBeenCalledOnce();
    const callback = afterResponse.mock.calls[0][0] as () => Promise<void>;
    void callback();
    expect(processNotifications).toHaveBeenCalledWith("ae267c82-6822-4650-bc51-359ebef49cc2", 2);
  });

  it("leaves cron recovery available if immediate background scheduling fails", async () => {
    afterResponse.mockImplementationOnce(() => { throw new Error("runtime callback unavailable"); });
    expect((await POST(request())).status).toBe(200);
  });

  it("contains a background delivery error without exposing customer data", async () => {
    processNotifications.mockRejectedValue(new Error("private customer contents"));
    expect((await POST(request())).status).toBe(200);
    const callback = afterResponse.mock.calls[0][0] as () => Promise<void>;
    await expect(callback()).resolves.toBeUndefined();
  });

  it("uses only the hosting platform IP header", async () => {
    await POST(request(undefined, { "x-forwarded-for": "192.0.2.99", "x-real-ip": "192.0.2.100" }));
    expect(submitContact).toHaveBeenCalledWith({ name: "Jane Doe" }, { clientIp: "203.0.113.10" });
  });

  it.each(["", "203.0.113.1, 203.0.113.2", "spoofed"])("fails closed for an invalid trusted address (%s)", async (ip) => {
    expect((await POST(request(undefined, { "x-vercel-forwarded-for": ip }))).status).toBe(503);
    expect(submitContact).not.toHaveBeenCalled();
  });

  it("does not trust forwarded headers on an unconfigured hosting platform", async () => {
    vi.stubEnv("VERCEL", "");
    expect((await POST(request())).status).toBe(503);
    expect(submitContact).not.toHaveBeenCalled();
  });

  it.each(["203.0.113.25", "2001:db8::25"])("accepts Netlify's trusted client address (%s)", async (ip) => {
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("HOSTING_PROVIDER", "netlify");
    const response = await POST(request(undefined, { "x-nf-client-connection-ip": ip, "x-forwarded-for": "192.0.2.99" }));
    expect(response.status).toBe(200);
    expect(submitContact).toHaveBeenCalledWith({ name: "Jane Doe" }, { clientIp: ip });
  });

  it.each(["", "spoofed", "203.0.113.1, 203.0.113.2"])("rejects invalid Netlify addresses without falling back to forwarded headers (%s)", async (ip) => {
    vi.stubEnv("HOSTING_PROVIDER", "netlify");
    const response = await POST(request(undefined, { "x-nf-client-connection-ip": ip, "x-forwarded-for": "192.0.2.99" }));
    expect(response.status).toBe(503);
    expect(submitContact).not.toHaveBeenCalled();
  });

  it("ignores Netlify headers on an unconfigured host", async () => {
    vi.stubEnv("VERCEL", "");
    expect((await POST(request(undefined, { "x-nf-client-connection-ip": "203.0.113.25" }))).status).toBe(503);
    expect(submitContact).not.toHaveBeenCalled();
  });

  it("returns validation and rate-limit outcomes", async () => {
    submitContact.mockResolvedValueOnce({ ok: false, kind: "invalid", fieldErrors: { name: "Enter your name." } });
    const invalid = await POST(request());
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).fieldErrors.name).toBe("Enter your name.");
    submitContact.mockResolvedValueOnce({ ok: false, kind: "rate_limited" });
    const limited = await POST(request());
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("3600");
  });

  it("does not echo thrown provider errors or claim that a request was not stored", async () => {
    submitContact.mockRejectedValue(new Error("private customer contents"));
    const response = await POST(request());
    expect(response.status).toBe(503);
    const body = await response.text();
    expect(body).not.toContain("private customer contents");
    expect(body).not.toContain("not stored");
  });

  it("bounds request body size even without content-length", async () => {
    expect((await POST(request({ message: "x".repeat(33_000) }))).status).toBe(413);
    expect(submitContact).not.toHaveBeenCalled();
  });
});
