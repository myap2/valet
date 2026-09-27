import type { ContactGateway, ContactGatewayResult, ContactSubmissionInput } from "./types";

export const unavailableContactGateway: ContactGateway = {
  async submit() {
    return {
      status: "unavailable",
      message: "Online contact submission is unavailable. We could not confirm your message. Please call us directly.",
    };
  },
};

export const httpContactGateway: ContactGateway = {
  async submit(input: ContactSubmissionInput): Promise<ContactGatewayResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetch("/api/contact-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => null);

      if (response.ok && data?.status === "success" && typeof data.reference === "string") {
        return { status: "success", reference: data.reference };
      }

      if (response.status === 400 && data?.status === "validation_error") {
        const fieldErrors = typeof data.fieldErrors === "object" && data.fieldErrors !== null
          ? Object.fromEntries(Object.entries(data.fieldErrors).filter(([name, message]) => ["name", "email", "phone", "message"].includes(name) && typeof message === "string"))
          : {};
        return {
          status: "validation_error",
          fieldErrors,
          message: typeof data.message === "string" ? data.message : "Please review the highlighted fields and try again.",
        };
      }

      if (response.status === 429) {
        return {
          status: "unavailable",
          message: "Too many messages sent. Please wait before submitting again or call us directly.",
        };
      }

      return {
        status: "unavailable",
        message: typeof data?.message === "string" ? data.message : "We could not confirm whether your message was received. Please try again or call us directly.",
      };
    } catch {
      return {
        status: "unavailable",
        message: "We could not confirm whether your message was received because of a connection issue. Please try again or call us directly.",
      };
    } finally { clearTimeout(timeout); }
  },
};
