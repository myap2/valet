import type { ContactGateway, ContactGatewayResult, ContactSubmissionInput } from "./types";

export const unavailableContactGateway: ContactGateway = {
  async submit() {
    return {
      status: "unavailable",
      message: "Online contact submission is not connected yet. Your message was not sent or stored.",
    };
  },
};

export const httpContactGateway: ContactGateway = {
  async submit(input: ContactSubmissionInput): Promise<ContactGatewayResult> {
    try {
      const response = await fetch("/api/contact-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await response.json().catch(() => null);

      if (response.ok && data?.status === "success" && typeof data.reference === "string") {
        return { status: "success", reference: data.reference };
      }

      if (response.status === 400 && data?.status === "validation_error") {
        return {
          status: "validation_error",
          fieldErrors: data.fieldErrors ?? {},
          message: data.message ?? "Please review the highlighted fields and try again.",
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
        message: data?.message ?? "We could not send your message right now. Please try again later or call us directly.",
      };
    } catch {
      return {
        status: "unavailable",
        message: "A network issue occurred while sending your message. Please try again or call us directly.",
      };
    }
  },
};
