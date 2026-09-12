import "server-only";

import { createHash } from "node:crypto";
import { Resend } from "resend";

import { createContactReference } from "./reference";
import { contactSubmissionSchema } from "./schema";
import type { ContactSubmissionInput } from "./types";

export interface ContactSubmissionResult {
  ok: boolean;
  referenceCode?: string;
  kind?: "invalid" | "rate_limited" | "unavailable";
  fieldErrors?: Partial<Record<keyof ContactSubmissionInput, string>>;
  notification?: "sent" | "pending";
}

export interface ContactRequestContext {
  clientIp?: string;
}

export interface ContactDependencies {
  insertSubmission?: (record: {
    idempotencyToken: string;
    referenceCode: string;
    customerName: string;
    email: string;
    phone: string;
    message: string;
  }) => Promise<{ id?: string; referenceCode: string; duplicate?: boolean }>;
  consumeRateLimit?: (key: string, limit: number) => Promise<boolean>;
  sendEmails?: (params: {
    submissionId?: string;
    referenceCode: string;
    customerName: string;
    customerEmail: string;
    phone: string;
    message: string;
  }) => Promise<{ sent: boolean }>;
}

// In-memory rate limiting fallback
const memoryRateLimits = new Map<string, { count: number; resetAt: number }>();

function checkMemoryRateLimit(key: string, limit: number, windowMs = 3600_000): boolean {
  const now = Date.now();
  const entry = memoryRateLimits.get(key);

  if (!entry || entry.resetAt <= now) {
    memoryRateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= limit) {
    return false;
  }

  entry.count += 1;
  return true;
}

export function hashClientIp(ip: string | undefined, secret = process.env.RATE_LIMIT_SECRET ?? "default-secret-salt"): string {
  return createHash("sha256")
    .update(`${ip ?? "127.0.0.1"}:${secret}`)
    .digest("hex");
}

export async function submitContact(
  input: unknown,
  context: ContactRequestContext = {},
  dependencies?: ContactDependencies,
): Promise<ContactSubmissionResult> {
  const parseResult = contactSubmissionSchema.safeParse(input);

  if (!parseResult.success) {
    const fieldErrors: Partial<Record<keyof ContactSubmissionInput, string>> = {};
    for (const issue of parseResult.error.issues) {
      const field = issue.path[0] as keyof ContactSubmissionInput | undefined;
      if (field && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return { ok: false, kind: "invalid", fieldErrors };
  }

  const valid = parseResult.data;
  const requestKey = hashClientIp(context.clientIp);

  // Rate limiting (10 per hour)
  const isAllowed = dependencies?.consumeRateLimit
    ? await dependencies.consumeRateLimit(requestKey, 10)
    : checkMemoryRateLimit(requestKey, 10);

  if (!isAllowed) {
    return { ok: false, kind: "rate_limited" };
  }

  const referenceCode = createContactReference();

  let submissionId: string | undefined;
  let finalReference: string = referenceCode;


  // Persist submission
  if (dependencies?.insertSubmission) {
    const inserted = await dependencies.insertSubmission({
      idempotencyToken: valid.submissionToken,
      referenceCode,
      customerName: valid.name,
      email: valid.email,
      phone: valid.phone,
      message: valid.message,
    });
    submissionId = inserted.id;
    finalReference = inserted.referenceCode;

    if (inserted.duplicate) {
      return { ok: true, referenceCode: finalReference, notification: "sent" };
    }
  } else if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const { createPrivateServerClient } = await import("../../lib/supabase/private.server");
      const client = createPrivateServerClient();


      // Check existing submission by token
      const existing = await client
        .from("contact_submissions")
        .select("id, reference_code")
        .eq("idempotency_token", valid.submissionToken)
        .maybeSingle();

      if (existing.data) {
        return { ok: true, referenceCode: existing.data.reference_code, notification: "sent" };
      }

      const insertResult = await client
        .from("contact_submissions")
        .insert({
          idempotency_token: valid.submissionToken,
          reference_code: referenceCode,
          customer_name: valid.name,
          email: valid.email,
          phone: valid.phone,
          message: valid.message,
          status: "new",
        })
        .select("id")
        .single();

      if (insertResult.data) {
        submissionId = insertResult.data.id;
      }
    } catch (error) {
      console.error("Supabase contact persistence error:", error);
    }
  }

  // Send transactional email
  let notificationStatus: "sent" | "pending" = "pending";

  if (dependencies?.sendEmails) {
    const emailResult = await dependencies.sendEmails({
      submissionId,
      referenceCode: finalReference,
      customerName: valid.name,
      customerEmail: valid.email,
      phone: valid.phone,
      message: valid.message,
    });
    notificationStatus = emailResult.sent ? "sent" : "pending";
  } else if (process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL && process.env.COMPANY_NOTIFICATION_EMAIL) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const companyNotificationEmail = process.env.COMPANY_NOTIFICATION_EMAIL;
      const resendFromEmail = process.env.RESEND_FROM_EMAIL;

      // Send company notification
      const companyEmail = await resend.emails.send({
        from: resendFromEmail,
        to: companyNotificationEmail,
        replyTo: valid.email,
        subject: `New contact inquiry from ${valid.name} [${finalReference}]`,
        text: `New contact inquiry received:\n\nReference: ${finalReference}\nName: ${valid.name}\nEmail: ${valid.email}\nPhone: ${valid.phone}\n\nMessage:\n${valid.message}`,
        headers: {
          "X-Entity-Ref-ID": `contact:${valid.submissionToken}:company`,
        },
      });

      // Send customer confirmation
      await resend.emails.send({
        from: resendFromEmail,
        to: valid.email,
        replyTo: companyNotificationEmail,
        subject: `Thank you for contacting Red Rock Valet [${finalReference}]`,
        text: `Hello ${valid.name},\n\nThank you for reaching out to Red Rock Valet. We have received your inquiry (reference: ${finalReference}) and will follow up with you promptly.\n\nBest regards,\nRed Rock Valet Team\nSaint George, Utah`,
        headers: {
          "X-Entity-Ref-ID": `contact:${valid.submissionToken}:customer`,
        },
      });

      if (!companyEmail.error) {
        notificationStatus = "sent";
      }
    } catch (error) {
      console.error("Resend contact email error:", error);
      notificationStatus = "pending";
    }
  }

  return { ok: true, referenceCode: finalReference, notification: notificationStatus };
}
