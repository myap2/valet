import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";

import { getEmailEnv } from "../../lib/env";
import { createPrivateServerClient } from "../../lib/supabase/private.server";

import { createContactReference } from "./reference";
import { contactSubmissionSchema } from "./schema";
import type { ContactSubmissionInput } from "./types";

export interface ContactSubmissionResult {
  ok: boolean;
  referenceCode?: string;
  kind?: "invalid" | "rate_limited" | "unavailable";
  fieldErrors?: Partial<Record<keyof ContactSubmissionInput, string>>;
  /** Server-only identifier used to schedule delivery; never included in the response. */
  submissionId?: string;
}

export interface ContactRequestContext {
  clientIp?: string;
}

export function hashClientIp(ip: string | undefined, secret = process.env.RATE_LIMIT_SECRET): string {
  if (!ip || !isIP(ip) || !secret || secret.length < 32 || /change.this|placeholder|replace.me/i.test(secret)) {
    throw new Error("Contact rate limiting is not configured.");
  }
  // Canonicalize IPv6 spelling before hashing; never persist the raw address.
  const normalized = isIP(ip) === 6 ? new URL(`http://[${ip}]/`).hostname : ip;
  return createHmac("sha256", secret).update(normalized).digest("hex");
}

export async function submitContact(
  input: unknown,
  context: ContactRequestContext = {},
): Promise<ContactSubmissionResult> {
  const parsed = contactSubmissionSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContactSubmissionInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof ContactSubmissionInput | undefined;
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return { ok: false, kind: "invalid", fieldErrors };
  }

  let saved: { id: string; reference_code: string };
  try {
    const requestKey = hashClientIp(context.clientIp);
    const client = createPrivateServerClient();
    const rateLimit = await client.rpc("consume_form_rate_limit", {
      p_key: requestKey,
      p_form_kind: "contact",
      p_limit: 10,
      p_window_start: new Date(Math.floor(Date.now() / 3_600_000) * 3_600_000).toISOString(),
    });
    if (rateLimit.error || typeof rateLimit.data !== "boolean") return { ok: false, kind: "unavailable" };
    if (!rateLimit.data) return { ok: false, kind: "rate_limited" };

    const valid = parsed.data;
    const reference = createContactReference();
    const env = getEmailEnv();
    const accepted = await client.rpc("accept_contact_submission", {
      p_idempotency_token: valid.submissionToken,
      p_reference_code: reference,
      p_customer_name: valid.name,
      p_email: valid.email,
      p_phone: valid.phone,
      p_message: valid.message,
      p_company_email: {
        from: env.resendFromEmail, to: env.companyNotificationEmail, replyTo: valid.email,
        subject: `New contact inquiry from ${valid.name} [${reference}]`,
        text: `New contact inquiry received:\n\nReference: ${reference}\nName: ${valid.name}\nEmail: ${valid.email}\nPhone: ${valid.phone}\n\nMessage:\n${valid.message}`,
      },
      p_customer_email: {
        from: env.resendFromEmail, to: valid.email, replyTo: env.companyNotificationEmail,
        subject: `Thank you for contacting Red Rock Valet [${reference}]`,
        text: `Hello ${valid.name},\n\nThank you for reaching out to Red Rock Valet. We have received your inquiry (reference: ${reference}) and will follow up with you. This is a request for service; availability and booking details will be confirmed separately.\n\nRed Rock Valet\n(385) 288-8065`,
      },
    });
    const row = accepted.data?.[0];
    if (accepted.error || !row?.id || !row.reference_code) return { ok: false, kind: "unavailable" };
    saved = row;
  } catch {
    // SDK errors can contain customer content or credentials. Return a generic failure.
    return { ok: false, kind: "unavailable" };
  }

  // Return the committed receipt immediately. Delivery runs after the response,
  // with the durable outbox and scheduled worker providing recovery.
  return { ok: true, referenceCode: saved.reference_code, submissionId: saved.id };
}
