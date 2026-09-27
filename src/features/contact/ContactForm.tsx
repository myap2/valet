"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useMemo, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { Dialog } from "../../components/ui/Dialog";
import { FormErrorSummary } from "../../components/forms/FormErrorSummary";
import { FormField } from "../../components/forms/FormField";
import { InlineStatus } from "../../components/forms/InlineStatus";
import { useUnsavedGuard } from "../../components/forms/use-unsaved-guard";
import { httpContactGateway } from "./contact-gateway.client";
import { contactSubmissionSchema } from "./schema";
import { parseContactReference } from "./reference";
import type { ContactGateway, ContactSubmissionInput } from "./types";

type Props = { gateway?: ContactGateway; navigate?: (href: string) => void };
const names: Array<keyof ContactSubmissionInput> = ["name", "email", "phone", "message"];
const uncertainMessage = "We could not confirm whether your message was received. Your details are still here. Please try again or call us directly.";

function createToken() {
  if (typeof globalThis.crypto?.randomUUID !== "function") throw new Error("Secure random UUID generation is required for contact messages.");
  return globalThis.crypto.randomUUID();
}

export function ContactForm({ gateway = httpContactGateway, navigate = (href) => window.location.replace(href) }: Props) {
  const [submissionToken] = useState(createToken);
  const [status, setStatus] = useState<string>();
  const [acceptedReference, setAcceptedReference] = useState<string>();
  const [pendingInput, setPendingInput] = useState<ContactSubmissionInput>();
  const requestState = useRef<"idle" | "pending" | "accepted">("idle");
  const form = useForm<ContactSubmissionInput>({
    resolver: zodResolver(contactSubmissionSchema),
    shouldFocusError: false,
    defaultValues: { submissionToken, name: "", email: "", phone: "", message: "", honeypot: "" },
  });
  const { register, formState: { errors, isDirty, isSubmitting }, handleSubmit, setError, setFocus } = form;
  const guard = useUnsavedGuard(isDirty && !acceptedReference, (href) => window.location.assign(href));
  const errorList = useMemo(() => names.flatMap((name) => errors[name]?.message ? [{ id: `contact-${name}`, message: errors[name]?.message ?? "" }] : []), [errors]);
  const focusError = useCallback((name?: keyof ContactSubmissionInput) => {
    setTimeout(() => setFocus(name && names.includes(name) ? name : "name"), 0);
  }, [setFocus]);
  const invalid = useCallback((invalidFields: Partial<Record<keyof ContactSubmissionInput, unknown>>) => {
    focusError(names.find((name) => name in invalidFields));
  }, [focusError]);

  const valid = async (input: ContactSubmissionInput) => {
    setStatus(undefined);
    // An interrupted response may hide a committed request. Retry its exact
    // payload/token rather than pairing edited details with the original token.
    const attempt = pendingInput ?? { ...input, name: input.name.trim(), email: input.email.trim(), phone: input.phone.trim(), message: input.message.trim() };
    setPendingInput(attempt);
    let result;
    try {
      result = await gateway.submit(attempt);
    } catch {
      setStatus(uncertainMessage);
      return;
    }

    if (result.status === "success") {
      const reference = parseContactReference(result.reference);
      if (!reference) {
        setStatus(uncertainMessage);
        return;
      }
      requestState.current = "accepted";
      setAcceptedReference(reference);
      guard.disarm();
      // Browser storage is optional. A confirmed request stays successful if it
      // is blocked; the inline receipt remains available without resubmitting.
      try {
        sessionStorage.setItem(`contact-success:${reference}`, "1");
        navigate(`/contact/thank-you?reference=${encodeURIComponent(reference)}`);
      } catch { /* The inline receipt already confirms the saved message. */ }
      return;
    }
    if (result.status === "validation_error") {
      setPendingInput(undefined);
      Object.entries(result.fieldErrors).forEach(([name, message]) => {
        if (message && names.includes(name as keyof ContactSubmissionInput)) setError(name as keyof ContactSubmissionInput, { message });
      });
      focusError(names.find((name) => name in result.fieldErrors));
    }
    setStatus(result.message);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (requestState.current !== "idle") return;
    requestState.current = "pending";
    try { await handleSubmit(valid, invalid)(event); }
    finally { if (requestState.current === "pending") requestState.current = "idle"; }
  };
  const field = (name: keyof ContactSubmissionInput, help = false) => ({
    id: `contact-${name}`,
    readOnly: isSubmitting || Boolean(pendingInput),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": `${help ? `contact-${name}-help ` : ""}contact-${name}-error`,
  });

  return (
    <section className="contact-form-panel" aria-label="Contact form">
      {acceptedReference ? (
        <InlineStatus>Your message was received. Thank you for contacting us. Your reference is <strong>{acceptedReference}</strong>.</InlineStatus>
      ) : (
        <>
          <FormErrorSummary errors={errorList} focusOnError={false} />
          <form noValidate onSubmit={submit} className="contact-form">
            <FormField id="contact-name" label="Name" required error={errors.name?.message}>
              <input {...field("name")} {...register("name")} required autoComplete="name" />
            </FormField>
            <FormField id="contact-email" label="Email" required error={errors.email?.message}>
              <input {...field("email")} {...register("email")} required type="email" autoComplete="email" />
            </FormField>
            <FormField id="contact-phone" label="Phone" required error={errors.phone?.message}>
              <input {...field("phone")} {...register("phone")} required type="tel" autoComplete="tel" />
            </FormField>
            <FormField id="contact-message" label="Message" help="Include your event date, venue or address, service hours, and estimated guest or vehicle count. Share any parking details you already know." required error={errors.message?.message}>
              <textarea className="resize-none" {...field("message", true)} {...register("message")} required rows={3} />
            </FormField>
            <div className="contact-honeypot" aria-hidden="true">
              <label htmlFor="contact-honeypot">Leave this field empty</label>
              <input id="contact-honeypot" tabIndex={-1} autoComplete="off" {...register("honeypot")} />
            </div>
            {status ? <InlineStatus tone="error">{status}</InlineStatus> : null}
            {pendingInput && !isSubmitting ? (
              <InlineStatus>Your original details are preserved while receipt is unconfirmed. Send again to check the same message without creating a duplicate. To change these details, use Call above.</InlineStatus>
            ) : null}
            <button className="button button--solid button--brand" type="submit" disabled={isSubmitting} aria-busy={isSubmitting || undefined}>
              <span>{isSubmitting ? "Sending message" : "Send message"}</span>
            </button>
          </form>
        </>
      )}
      <Dialog open={guard.guardOpen} title="Discard your message?" onClose={guard.stay}>
        <p>You have unsaved changes. Discard them?</p>
        <div className="dialog__actions">
          <button type="button" className="button button--outline button--neutral" data-dialog-initial-focus onClick={guard.stay}>Keep editing</button>
          <button type="button" className="button button--solid button--danger" onClick={guard.discard}>Discard and leave</button>
        </div>
      </Dialog>
    </section>
  );
}
