"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useMemo, useState, type FormEvent } from "react";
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
function createToken() { if (typeof globalThis.crypto?.randomUUID !== "function") throw new Error("Secure random UUID generation is required for contact messages."); return globalThis.crypto.randomUUID(); }
export function ContactForm({ gateway = httpContactGateway, navigate = (href) => window.location.replace(href) }: Props) {

  const [status, setStatus] = useState<string>();
  const form = useForm<ContactSubmissionInput>({ resolver: zodResolver(contactSubmissionSchema), defaultValues: { submissionToken: createToken(), name: "", email: "", phone: "", message: "", honeypot: "" } });
  const { register, trigger, getFieldState, formState: { errors, isDirty, isSubmitting }, handleSubmit, setError, setFocus } = form;
  const guard = useUnsavedGuard(isDirty, (href) => window.location.assign(href));
  const errorList = useMemo(() => names.flatMap((name) => errors[name]?.message ? [{ id: `contact-${name}`, message: errors[name]?.message ?? "" }] : []), [errors]);
  const focusError = useCallback((name?: keyof ContactSubmissionInput) => { setTimeout(() => setFocus(name && names.includes(name) ? name : "name"), 0); }, [setFocus]);
  const invalid = useCallback((invalidFields: Partial<Record<keyof ContactSubmissionInput, unknown>>) => focusError(names.find((name) => name in invalidFields)), [focusError]);
  const valid = useCallback(async (input: ContactSubmissionInput) => { setStatus(undefined); try { const result = await gateway.submit({ ...input, name: input.name.trim(), email: input.email.trim(), phone: input.phone.trim(), message: input.message.trim() }); if (result.status === "success") { const reference = parseContactReference(result.reference); if (!reference) { setStatus("We could not confirm your message reference. Your message was not sent or stored; please try again later."); return; } guard.disarm(); sessionStorage.setItem(`contact-success:${reference}`, "1"); navigate(`/contact/thank-you?reference=${encodeURIComponent(reference)}`); return; } if (result.status === "validation_error") { Object.entries(result.fieldErrors).forEach(([name, message]) => message && setError(name as keyof ContactSubmissionInput, { message })); focusError(Object.keys(result.fieldErrors)[0] as keyof ContactSubmissionInput); } setStatus(result.message); } catch { setStatus("Online contact submission is unavailable right now. Your message was not sent or stored; please try again later."); } }, [gateway, guard, navigate, setError, focusError]);
  const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const ok = await trigger(names); if (!ok) { focusError(names.find((name) => getFieldState(name).invalid)); return; } void handleSubmit(valid, invalid)(event); };
  const field = (name: keyof ContactSubmissionInput, help = false) => ({ id: `contact-${name}`, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": `${help ? `contact-${name}-help ` : ""}contact-${name}-error` });
  return <section className="contact-form-panel" aria-label="Contact form"><FormErrorSummary errors={errorList} /><form noValidate onSubmit={submit} className="contact-form"><FormField id="contact-name" label="Name" required error={errors.name?.message}><input {...field("name")} {...register("name")} required autoComplete="name" /></FormField><FormField id="contact-email" label="Email" required error={errors.email?.message}><input {...field("email")} {...register("email")} required type="email" autoComplete="email" /></FormField><FormField id="contact-phone" label="Phone" required error={errors.phone?.message}><input {...field("phone")} {...register("phone")} required type="tel" autoComplete="tel" /></FormField><FormField id="contact-message" label="Message" help="Tell us what you need help planning." required error={errors.message?.message}><textarea className="resize-none" {...field("message", true)} {...register("message")} required rows={3} /></FormField>
<div className="contact-honeypot" aria-hidden="true"><label htmlFor="contact-honeypot">Leave this field empty</label><input id="contact-honeypot" tabIndex={-1} autoComplete="off" {...register("honeypot")} /></div>{status ? <InlineStatus tone="error">{status}</InlineStatus> : null}<button className="button button--solid button--brand" type="submit" disabled={isSubmitting} aria-busy={isSubmitting || undefined}><span>{isSubmitting ? "Sending message" : "Send message"}</span></button></form><Dialog open={guard.guardOpen} title="Discard your message?" onClose={guard.stay}><p>You have unsaved changes. Discard them?</p><div className="dialog__actions"><button type="button" className="button button--outline button--neutral" data-dialog-initial-focus onClick={guard.stay}>Keep editing</button><button type="button" className="button button--solid button--danger" onClick={guard.discard}>Discard and leave</button></div></Dialog></section>;

}
