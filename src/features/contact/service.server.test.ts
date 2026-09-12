import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, sendEmail, createClient } = vi.hoisted(() => ({ rpc: vi.fn(), sendEmail: vi.fn(), createClient: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("../../lib/supabase/private.server", () => ({ createPrivateServerClient: createClient }));
vi.mock("resend", () => ({ Resend: class { emails = { send: sendEmail }; } }));

import { submitContact } from "./service.server";

const input = {
  submissionToken: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", name: "Jane Doe", email: "jane@example.com",
  phone: "385 288 8065", message: "We need valet service for a wedding of 150 guests in October.", honeypot: "",
};
const reference = "VC-20261015-ABCD1234";
const submissionId = "ae267c82-6822-4650-bc51-359ebef49cc2";

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "re_test_contact_notifications");
  vi.stubEnv("RESEND_FROM_EMAIL", "inquiries@redrockvalet.com");
  vi.stubEnv("COMPANY_NOTIFICATION_EMAIL", "redrockvalet.requests@gmail.com");
  vi.stubEnv("RATE_LIMIT_SECRET", "test-only-random-secret-at-least-32-characters");
  createClient.mockReturnValue({ rpc });
  rpc.mockImplementation(async (name: string) => {
    if (name === "consume_form_rate_limit") return { data: true, error: null };
    if (name === "accept_contact_submission") return { data: [{ id: submissionId, reference_code: reference, duplicate: false }], error: null };
    if (name === "claim_contact_email_deliveries") return { data: [], error: null };
    if (name === "get_contact_submission_notification") return { data: false, error: null };
    throw new Error(`Unexpected RPC ${name}`);
  });
  sendEmail.mockResolvedValue({ data: { id: "email-123" }, error: null });
});
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

describe("contact acceptance", () => {
  it("never acknowledges or emails a request when database configuration is missing", async () => {
    createClient.mockImplementation(() => { throw new Error("missing configuration"); });
    expect(await submitContact(input, { clientIp: "203.0.113.10" })).toEqual({ ok: false, kind: "unavailable" });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it.each(["returned", "thrown"])("does not accept a %s database insert failure", async (mode) => {
    rpc.mockImplementation(async (name: string) => {
      if (name === "consume_form_rate_limit") return { data: true, error: null };
      if (mode === "thrown") throw new Error("private payload must never be logged");
      return { data: null, error: { message: "private payload must never be logged" } };
    });
    expect(await submitContact(input, { clientIp: "203.0.113.10" })).toEqual({ ok: false, kind: "unavailable" });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("saves immutable notification payloads with validated reply routing before success", async () => {
    const result = await submitContact({ ...input, email: "  jane@example.com  " }, { clientIp: "203.0.113.10" });
    expect(result).toEqual({ ok: true, referenceCode: reference, submissionId });
    expect(rpc).toHaveBeenCalledWith("accept_contact_submission", expect.objectContaining({
      p_email: "jane@example.com",
      p_company_email: expect.objectContaining({ from: "inquiries@redrockvalet.com", to: "redrockvalet.requests@gmail.com", replyTo: "jane@example.com" }),
      p_customer_email: expect.objectContaining({ from: "inquiries@redrockvalet.com", to: "jane@example.com", replyTo: "redrockvalet.requests@gmail.com" }),
    }));
  });

  it("returns the saved receipt for duplicate tokens without claiming email delivery", async () => {
    rpc.mockImplementation(async (name: string) => {
      if (name === "consume_form_rate_limit") return { data: true, error: null };
      if (name === "accept_contact_submission") return { data: [{ id: submissionId, reference_code: reference, duplicate: true }], error: null };
      if (name === "claim_contact_email_deliveries") return { data: [], error: null };
      return { data: false, error: null };
    });
    expect(await submitContact(input, { clientIp: "203.0.113.10" })).toEqual({ ok: true, referenceCode: reference, submissionId });
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("rejects invalid and honeypot submissions without database work", async () => {
    expect((await submitContact({ ...input, honeypot: "bot" })).kind).toBe("invalid");
    expect((await submitContact({ ...input, message: "short" })).kind).toBe("invalid");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("fails closed without a real client IP or strong rate-limit secret", async () => {
    expect((await submitContact(input)).kind).toBe("unavailable");
    vi.stubEnv("RATE_LIMIT_SECRET", "change-this-to-a-secure-random-string-at-least-16-chars");
    expect((await submitContact(input, { clientIp: "203.0.113.10" })).kind).toBe("unavailable");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("uses a shared atomic limit and never sends a raw IP to the database", async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    expect((await submitContact(input, { clientIp: "203.0.113.10" })).kind).toBe("rate_limited");
    expect(rpc).toHaveBeenCalledWith("consume_form_rate_limit", expect.objectContaining({ p_key: expect.stringMatching(/^[a-f0-9]{64}$/), p_limit: 10, p_form_kind: "contact" }));
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("does not treat a failed rate-limit check as an allowed request", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "database unavailable" } });
    expect((await submitContact(input, { clientIp: "203.0.113.10" })).kind).toBe("unavailable");
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it("returns immediately after acceptance without waiting for any notification RPC", async () => {
    expect(await submitContact(input, { clientIp: "203.0.113.10" })).toEqual({ ok: true, referenceCode: reference, submissionId });
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("does not emit raw database or customer errors into application logs", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      rpc.mockRejectedValue(new Error("private customer contents"));
      expect((await submitContact(input, { clientIp: "203.0.113.10" })).kind).toBe("unavailable");
      expect(log).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });
});
