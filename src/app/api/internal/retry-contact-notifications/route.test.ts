import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { processNotifications } = vi.hoisted(() => ({ processNotifications: vi.fn() }));
vi.mock("../../../../features/contact/notifications.server", () => ({ processContactNotifications: processNotifications }));
import { GET } from "./route";

const secret = "isolated-cron-secret-at-least-32-characters";
function request(authorization?: string) { return new Request("http://localhost/api/internal/retry-contact-notifications", { headers: authorization ? { authorization } : {} }); }
beforeEach(() => { vi.stubEnv("CRON_SECRET", secret); processNotifications.mockResolvedValue({ attempted: 2, sent: 2, pending: 0, manualReview: 0 }); });
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

describe("notification retry authorization", () => {
  it.each([undefined, "Bearer wrong", `Basic ${secret}`, `Bearer ${secret}extra`])("rejects invalid authorization without processing emails", async (authorization) => {
    expect((await GET(request(authorization))).status).toBe(401);
    expect(processNotifications).not.toHaveBeenCalled();
  });
  it("does not accept a missing or weak server secret", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect((await GET(request("Bearer "))).status).toBe(503);
    vi.stubEnv("CRON_SECRET", "short");
    expect((await GET(request("Bearer short"))).status).toBe(503);
    expect(processNotifications).not.toHaveBeenCalled();
  });
  it("runs the queue only with exact bearer authorization and does not cache its response", async () => {
    const response = await GET(request(`Bearer ${secret}`));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ attempted: 2, sent: 2, pending: 0, manualReview: 0 });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
  it("limits an authenticated scheduled request to two deliveries", async () => {
    const response = await GET(new Request("http://localhost/api/internal/retry-contact-notifications?limit=2", { headers: { authorization: `Bearer ${secret}` } }));
    expect(response.status).toBe(200);
    expect(processNotifications).toHaveBeenCalledWith(undefined, 2);
  });
  it.each(["", "?limit=1000", "?limit=-1"])("keeps other authenticated batches bounded to four (%s)", async (query) => {
    expect((await GET(new Request(`http://localhost/api/internal/retry-contact-notifications${query}`, { headers: { authorization: `Bearer ${secret}` } }))).status).toBe(200);
    expect(processNotifications).toHaveBeenCalledWith(undefined, 4);
  });
  it("returns a generic retry failure without leaking provider details", async () => {
    processNotifications.mockRejectedValue(new Error("customer content"));
    const response = await GET(request(`Bearer ${secret}`));
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("customer content");
  });
});
