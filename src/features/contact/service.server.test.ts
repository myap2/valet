import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { sendEmail } = vi.hoisted(() => ({ sendEmail: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendEmail };
  },
}));

import { submitContact } from "./service.server";


function validSubmission() {
  return {
    submissionToken: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    name: "Jane Doe",
    email: "jane@example.com",
    phone: "(435) 555-0100",
    message: "We need valet service for a wedding of 150 guests in October.",
    honeypot: "",
  };
}

describe("submitContact", () => {
  it("processes a valid contact submission and returns reference code", async () => {
    const insertSubmission = vi.fn().mockResolvedValue({
      id: "sub-123",
      referenceCode: "VC-20261015-ABCD1234",
    });
    const sendEmails = vi.fn().mockResolvedValue({ sent: true });

    const result = await submitContact(validSubmission(), { clientIp: "192.168.1.1" }, {
      insertSubmission,
      sendEmails,
    });

    expect(result.ok).toBe(true);
    expect(result.referenceCode).toMatch(/^VC-\d{8}-[A-Z0-9]{8}$/);
    expect(result.notification).toBe("sent");
    expect(insertSubmission).toHaveBeenCalledTimes(1);
    expect(sendEmails).toHaveBeenCalledTimes(1);
  });

  it("fails validation when required fields are missing or invalid", async () => {
    const result = await submitContact({
      submissionToken: "invalid-uuid",
      name: "",
      email: "not-an-email",
      phone: "123",
      message: "short",
      honeypot: "",
    });

    expect(result.ok).toBe(false);
    expect(result.kind).toBe("invalid");
    expect(result.fieldErrors?.name).toBeDefined();
    expect(result.fieldErrors?.email).toBeDefined();
    expect(result.fieldErrors?.phone).toBeDefined();
    expect(result.fieldErrors?.message).toBeDefined();
  });

  it("rejects bot submissions that fill the honeypot", async () => {
    const result = await submitContact({
      ...validSubmission(),
      honeypot: "spam content",
    });

    expect(result.ok).toBe(false);
    expect(result.kind).toBe("invalid");
  });

  it("enforces rate limits per client IP", async () => {
    const consumeRateLimit = vi.fn().mockResolvedValue(false);

    const result = await submitContact(validSubmission(), { clientIp: "10.0.0.1" }, {
      consumeRateLimit,
    });

    expect(result.ok).toBe(false);
    expect(result.kind).toBe("rate_limited");
    expect(consumeRateLimit).toHaveBeenCalledWith(expect.any(String), 10);
  });

  it("handles duplicate submission idempotently without re-sending emails", async () => {
    const insertSubmission = vi.fn().mockResolvedValue({
      id: "sub-123",
      referenceCode: "VC-20261015-ABCD1234",
      duplicate: true,
    });
    const sendEmails = vi.fn();

    const result = await submitContact(validSubmission(), { clientIp: "192.168.1.1" }, {
      insertSubmission,
      sendEmails,
    });

    expect(result.ok).toBe(true);
    expect(result.referenceCode).toBe("VC-20261015-ABCD1234");
    expect(sendEmails).not.toHaveBeenCalled();
  });

  describe("email reply routing", () => {
    beforeEach(() => {
      vi.stubEnv("RESEND_API_KEY", "re_test_contact_reply_routing");
      vi.stubEnv("RESEND_FROM_EMAIL", "Red Rock Valet <notifications@valet.example>");
      vi.stubEnv("COMPANY_NOTIFICATION_EMAIL", "redrockvalet.requests@gmail.com");
      vi.stubEnv("RATE_LIMIT_SECRET", "contact-reply-routing-test-secret");
      sendEmail.mockResolvedValue({ data: { id: "email-123" }, error: null, headers: null });
    });

    afterEach(() => {
      vi.unstubAllEnvs();
      sendEmail.mockReset();
    });

    it("directs company notification replies to the validated customer email", async () => {
      await submitContact({ ...validSubmission(), email: "  jane@example.com  " }, {}, {
        consumeRateLimit: vi.fn().mockResolvedValue(true),
        insertSubmission: vi.fn().mockResolvedValue({ referenceCode: "VC-20261015-ABCD1234" }),
      });

      expect(sendEmail).toHaveBeenCalledTimes(2);
      expect(sendEmail).toHaveBeenNthCalledWith(1, expect.objectContaining({
        from: "Red Rock Valet <notifications@valet.example>",
        to: "redrockvalet.requests@gmail.com",
        replyTo: "jane@example.com",
      }));
    });

    it("directs customer confirmation replies to the configured company inbox", async () => {
      await submitContact(validSubmission(), {}, {
        consumeRateLimit: vi.fn().mockResolvedValue(true),
        insertSubmission: vi.fn().mockResolvedValue({ referenceCode: "VC-20261015-ABCD1234" }),
      });

      expect(sendEmail).toHaveBeenCalledTimes(2);
      expect(sendEmail).toHaveBeenNthCalledWith(2, expect.objectContaining({
        from: "Red Rock Valet <notifications@valet.example>",
        to: "jane@example.com",
        replyTo: "redrockvalet.requests@gmail.com",
      }));
    });
  });
});
