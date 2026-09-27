import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, sendEmail } = vi.hoisted(() => ({ rpc: vi.fn(), sendEmail: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("../../lib/supabase/private.server", () => ({ createPrivateServerClient: () => ({ rpc }) }));
vi.mock("../../lib/env", () => ({ getEmailEnv: () => ({ resendApiKey: "re_isolated_test", resendFromEmail: "inquiries@example.com", companyNotificationEmail: "owner@example.com" }) }));
vi.mock("resend", () => ({ Resend: class { emails = { send: sendEmail }; } }));

import { processContactNotifications } from "./notifications.server";

const company = {
  id: "4f20c46c-d43b-4027-a773-de60bdb344ac", lease_token: "fe39b99d-7ae5-42aa-b55a-e09398e8b78d", submission_id: "50dd9905-f54d-4cca-8b82-1d3b31a3795c",
  recipient_kind: "company", idempotency_key: "contact/50dd9905-f54d-4cca-8b82-1d3b31a3795c/company", attempt_count: 1,
  first_attempt_at: new Date().toISOString(),
  email_payload: { from: "snapshot@example.com", to: "owner@example.com", replyTo: "customer@example.com", subject: "Saved company subject", text: "Saved company message" },
};
const customer = { ...company, id: "4e87b9f4-d68f-4594-99b6-4d6dc17c8f83", recipient_kind: "customer", idempotency_key: "contact/50dd9905-f54d-4cca-8b82-1d3b31a3795c/customer", email_payload: { ...company.email_payload, to: "customer@example.com", replyTo: "owner@example.com", subject: "Saved customer subject" } };

beforeEach(() => {
  rpc.mockImplementation(async (name: string) => ({ data: name === "claim_contact_email_deliveries" ? [company, customer] : true, error: null }));
  sendEmail.mockResolvedValue({ data: { id: "provider-email-123" }, error: null });
});
afterEach(() => { vi.resetAllMocks(); vi.useRealTimers(); });

describe("durable notifications", () => {
  it("sends each immutable payload with a distinct provider idempotency key", async () => {
    expect(await processContactNotifications()).toEqual({ attempted: 2, sent: 2, pending: 0, manualReview: 0 });
    expect(sendEmail).toHaveBeenNthCalledWith(1, company.email_payload, { idempotencyKey: company.idempotency_key });
    expect(sendEmail).toHaveBeenNthCalledWith(2, customer.email_payload, { idempotencyKey: customer.idempotency_key });
    expect(rpc).toHaveBeenCalledWith("finish_contact_email_delivery", expect.objectContaining({ p_delivery_id: customer.id, p_lease_token: customer.lease_token, p_status: "sent", p_resend_message_id: "provider-email-123" }));
  });

  it.each(["returned", "thrown"])("persists a %s customer-email failure separately from a sent company email", async (mode) => {
    sendEmail.mockResolvedValueOnce({ data: { id: "company-sent" }, error: null });
    if (mode === "returned") sendEmail.mockResolvedValueOnce({ data: null, error: { name: "application_error", message: "private message echoed by upstream" } });
    else sendEmail.mockRejectedValueOnce(new Error("private message echoed by upstream"));
    expect(await processContactNotifications()).toEqual({ attempted: 2, sent: 1, pending: 1, manualReview: 0 });
    expect(rpc).toHaveBeenCalledWith("finish_contact_email_delivery", expect.objectContaining({ p_delivery_id: customer.id, p_status: "retry", p_error_summary: "Email provider response unavailable." }));
  });

  it("does not resend unclaimed deliveries, including sent and concurrently leased emails", async () => {
    rpc.mockResolvedValueOnce({ data: [], error: null });
    expect(await processContactNotifications()).toEqual({ attempted: 0, sent: 0, pending: 0, manualReview: 0 });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("retries the outstanding recipient with the original snapshot and key", async () => {
    rpc.mockResolvedValueOnce({ data: [{ ...customer, attempt_count: 2 }], error: null });
    expect((await processContactNotifications()).sent).toBe(1);
    expect(sendEmail).toHaveBeenCalledExactlyOnceWith(customer.email_payload, { idempotencyKey: customer.idempotency_key });
  });

  it("stops ambiguous retries before the provider idempotency window expires", async () => {
    rpc.mockResolvedValueOnce({ data: [{ ...company, first_attempt_at: new Date(Date.now() - 23 * 3_600_000).toISOString() }], error: null });
    expect((await processContactNotifications()).manualReview).toBe(1);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledWith("finish_contact_email_delivery", expect.objectContaining({ p_status: "manual_review" }));
  });

  it("requires owner review when the provider reports an idempotency payload conflict", async () => {
    rpc.mockResolvedValueOnce({ data: [company], error: null });
    sendEmail.mockResolvedValueOnce({ data: null, error: { name: "invalid_idempotent_request", message: "conflict" } });
    expect((await processContactNotifications()).manualReview).toBe(1);
  });

  it("reports failure if a sent email could not be recorded, leaving its lease recoverable", async () => {
    rpc.mockResolvedValueOnce({ data: [company], error: null }).mockResolvedValueOnce({ data: false, error: null });
    await expect(processContactNotifications()).rejects.toThrow("Notification state could not be recorded");
  });

  it("bounds provider wait time while keeping the delivery retryable", async () => {
    vi.useFakeTimers();
    rpc.mockResolvedValueOnce({ data: [company], error: null });
    sendEmail.mockImplementationOnce(() => new Promise(() => {}));
    const result = processContactNotifications();
    await vi.advanceTimersByTimeAsync(8_000);
    expect(await result).toEqual({ attempted: 1, sent: 0, pending: 1, manualReview: 0 });
  });
});
