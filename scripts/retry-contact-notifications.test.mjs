// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import retryNotifications from "../netlify/functions/retry-contact-notifications.mjs";

const secret = "isolated-netlify-cron-secret-with-at-least-32-characters";
const context = {
  deploy: { id: "507f1f77bcf86cd799439011", context: "production", published: true },
  site: { name: "red-rock-valet", url: "https://redrockvalet.com" },
};
const request = new Request("https://untrusted.invalid/scheduled");
const summary = { attempted: 2, sent: 2, pending: 0, manualReview: 0 };
let fetchRequest;
beforeEach(() => {
  vi.stubEnv("CRON_SECRET", secret);
  fetchRequest = vi.fn().mockResolvedValue(Response.json(summary));
  vi.stubGlobal("fetch", fetchRequest);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("Netlify scheduled notification retries", () => {
  it("calls only its own deployment with authentication and a bounded batch", async () => {
    await expect(retryNotifications(request, context)).resolves.toBeUndefined();
    expect(fetchRequest).toHaveBeenCalledWith(
      "https://507f1f77bcf86cd799439011--red-rock-valet.netlify.app/api/internal/retry-contact-notifications?limit=2",
      expect.objectContaining({ headers: { authorization: `Bearer ${secret}` }, redirect: "error", signal: expect.any(AbortSignal) }),
    );
  });

  it.each([
    { ...context, deploy: { ...context.deploy, context: "deploy-preview" } },
    { ...context, deploy: { ...context.deploy, context: "branch-deploy" } },
    { ...context, deploy: { ...context.deploy, published: false } },
    {},
  ])("does not process production mail from previews or unpublished deploys", async (unpublished) => {
    await retryNotifications(request, unpublished);
    expect(fetchRequest).not.toHaveBeenCalled();
  });

  it.each(["", "short", "change-this-placeholder-secret-with-32-characters"])("fails before HTTP when the cron secret is invalid", async (value) => {
    vi.stubEnv("CRON_SECRET", value);
    await expect(retryNotifications(request, context)).rejects.toThrow("Notification retry configuration unavailable.");
    expect(fetchRequest).not.toHaveBeenCalled();
  });

  it.each([
    { ...context, site: { ...context.site, name: "evil.example/path" } },
    { ...context, deploy: { ...context.deploy, id: "evil.example/path" } },
  ])("rejects malformed deployment metadata without sending a secret", async (invalid) => {
    await expect(retryNotifications(request, invalid)).rejects.toThrow("Notification retry configuration unavailable.");
    expect(fetchRequest).not.toHaveBeenCalled();
  });

  it("treats failed HTTP responses as failed runs without exposing their body", async () => {
    fetchRequest.mockResolvedValue(new Response("private provider content", { status: 503 }));
    await expect(retryNotifications(request, context)).rejects.toThrow("Notification retry failed. Check the protected worker and delivery queue.");
  });

  it.each([new Response("<html>sign in</html>"), Response.json({ ok: true })])("rejects an unexpected response instead of claiming success", async (response) => {
    fetchRequest.mockResolvedValue(response);
    await expect(retryNotifications(request, context)).rejects.toThrow("Notification retry failed. Check the protected worker and delivery queue.");
  });

  it("redacts network errors", async () => {
    fetchRequest.mockRejectedValue(new Error(`request leaked ${secret}`));
    await expect(retryNotifications(request, context)).rejects.toThrow("Notification retry failed. Check the protected worker and delivery queue.");
  });

  it("aborts a stalled retry before the scheduled-function time limit", async () => {
    vi.useFakeTimers();
    fetchRequest.mockImplementation((_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener("abort", () => reject(new Error("timeout")), { once: true });
    }));
    const result = retryNotifications(request, context);
    const assertion = expect(result).rejects.toThrow("Notification retry failed.");
    await vi.advanceTimersByTimeAsync(25_000);
    await assertion;
    expect(fetchRequest.mock.calls[0][1].signal.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });
});
