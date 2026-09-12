import "server-only";

import { Resend } from "resend";
import { z } from "zod";

import { getEmailEnv } from "../../lib/env";
import { createPrivateServerClient } from "../../lib/supabase/private.server";

const emailPayloadSchema = z.object({
  from: z.string().min(1), to: z.string().email(), replyTo: z.string().email(),
  subject: z.string().min(1), text: z.string().min(1),
}).strict();

export interface NotificationBatchResult {
  attempted: number;
  sent: number;
  pending: number;
  manualReview: number;
}

async function withSendDeadline<T>(operation: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Email response timed out.")), 8_000); }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function processContactNotifications(submissionId?: string, limit = 4): Promise<NotificationBatchResult> {
  const env = getEmailEnv();
  const client = createPrivateServerClient();
  const resend = new Resend(env.resendApiKey);
  const claimed = await client.rpc("claim_contact_email_deliveries", {
    p_submission_id: submissionId ?? null,
    p_limit: Math.min(Math.max(limit, 1), 4),
  });
  if (claimed.error || !claimed.data) throw new Error("Notification queue unavailable.");
  const result: NotificationBatchResult = { attempted: 0, sent: 0, pending: 0, manualReview: 0 };

  for (const delivery of claimed.data) {
    let status: "sent" | "retry" | "manual_review" = "retry";
    let messageId: string | null = null;
    let errorSummary: string | null = "Email provider response unavailable.";
    const payload = emailPayloadSchema.safeParse(delivery.email_payload);
    const firstAttempt = Date.parse(delivery.first_attempt_at);
    if (!payload.success || !Number.isFinite(firstAttempt) || Date.now() - firstAttempt >= 23 * 3_600_000) {
      status = "manual_review";
      errorSummary = "Delivery requires review before another send attempt.";
    } else {
      result.attempted += 1;
      try {
        // Both the payload and key are immutable snapshots, including after a deploy.
        // The 23-hour cutoff leaves a margin within Resend's 24-hour idempotency window.
        const response = await withSendDeadline(resend.emails.send(payload.data, { idempotencyKey: delivery.idempotency_key }));
        if (!response.error && response.data?.id) {
          status = "sent";
          messageId = response.data.id;
          errorSummary = null;
        } else if (response.error?.name === "invalid_idempotent_request") {
          status = "manual_review";
          errorSummary = "Provider idempotency conflict requires review.";
        }
      } catch {
        // Never persist raw provider responses: they may echo customer details.
      }
    }
    const finished = await client.rpc("finish_contact_email_delivery", {
      p_delivery_id: delivery.id,
      p_lease_token: delivery.lease_token,
      p_status: status,
      p_resend_message_id: messageId,
      p_error_summary: errorSummary,
    });
    if (finished.error || finished.data !== true) throw new Error("Notification state could not be recorded.");
    if (status === "sent") result.sent += 1;
    else if (status === "manual_review") result.manualReview += 1;
    else result.pending += 1;
  }
  return result;
}
