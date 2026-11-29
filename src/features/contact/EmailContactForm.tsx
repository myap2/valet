"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "../../components/forms/FormField";
import { FormErrorSummary } from "../../components/forms/FormErrorSummary";
import { InlineStatus } from "../../components/forms/InlineStatus";
import { Dialog } from "../../components/ui/Dialog";
import { useUnsavedGuard } from "../../components/forms/use-unsaved-guard";
import { contactSubmissionSchema } from "./schema";

const schema = contactSubmissionSchema.pick({ name: true, email: true, phone: true, message: true });
type Details = z.infer<typeof schema>;
const fields = ["name", "email", "phone", "message"] as const;

const subscribeToHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function EmailContactForm({ email, phone }: { email: string; phone: string }) {
  const hydrated = useSyncExternalStore(subscribeToHydration, clientSnapshot, serverSnapshot);
  const [draft, setDraft] = useState<string>();
  const [copyStatus, setCopyStatus] = useState<string>();
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<Details>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", message: "" },
  });
  const guard = useUnsavedGuard(isDirty, (href) => window.location.assign(href));
  const prepare = (details: Details) => {
    setDraft(`Valet service inquiry\n\nName: ${details.name}\nEmail: ${details.email}\nPhone: ${details.phone}\n\n${details.message}`);
    setCopyStatus(undefined);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft ?? "");
      setCopyStatus("Draft copied. Paste it into an email and send it to us.");
    } catch {
      draftRef.current?.focus();
      draftRef.current?.select();
      setCopyStatus("Select and copy the draft below, then paste it into your email.");
    }
  };
  return (
    <section className="contact-form-panel" aria-label="Contact form">
      <noscript><p>To contact us, use the email or phone links above. The inquiry composer requires JavaScript.</p></noscript>
      <p>Prepare your inquiry here, then send it from your email app. Your details stay in this browser until you choose to email them.</p>
      {draft ? <div className="contact-form">
        <InlineStatus>Your email draft is ready. It has not been sent. Open your email app, review it, and press Send there.</InlineStatus>
        <a className="button button--solid button--brand" href={`mailto:${email}?subject=${encodeURIComponent("Valet service inquiry")}&body=${encodeURIComponent(draft)}`}>Open email app</a>
        <p>No email app opened? Copy the draft and email <a href={`mailto:${email}`}>{email}</a>, or <a href={`tel:${phone}`}>call us</a>.</p>
        <FormField id="email-draft" label="Email draft"><textarea ref={draftRef} id="email-draft" readOnly value={draft} rows={10} className="resize-none" /></FormField>
        <button type="button" className="button button--outline button--neutral" onClick={copy}>Copy draft</button>
        {copyStatus ? <InlineStatus>{copyStatus}</InlineStatus> : null}
        <button type="button" className="button button--outline button--neutral" onClick={() => setDraft(undefined)}>Edit details</button>
      </div> : <>
        <FormErrorSummary errors={fields.flatMap(name => errors[name]?.message ? [{ id: `email-${name}`, message: errors[name]!.message! }] : [])} focusOnError={false} />
        <form noValidate onSubmit={handleSubmit(prepare)} className="contact-form">
          {fields.map(name => <FormField key={name} id={`email-${name}`} label={name[0].toUpperCase() + name.slice(1)} required error={errors[name]?.message} help={name === "message" ? "Include your event date, location, service hours, and estimated guest or vehicle count." : undefined}>
            {name === "message" ? <textarea disabled={!hydrated} {...register(name)} id={`email-${name}`} required maxLength={4000} rows={5} className="resize-none" aria-invalid={Boolean(errors[name])} aria-describedby={`email-${name}-help email-${name}-error`} /> : <input disabled={!hydrated} {...register(name)} id={`email-${name}`} required type={name === "email" ? "email" : name === "phone" ? "tel" : "text"} autoComplete={name === "phone" ? "tel" : name} maxLength={name === "name" ? 100 : name === "phone" ? 30 : 254} aria-invalid={Boolean(errors[name])} aria-describedby={`email-${name}-error`} />}
          </FormField>)}
          <button type="submit" disabled={!hydrated} className="button button--solid button--brand">Prepare email</button>
        </form>
      </>}
      <Dialog open={guard.guardOpen} title="Discard your message?" onClose={guard.stay}>
        <p>You have unsaved details. Discard them?</p>
        <div className="dialog__actions"><button type="button" className="button button--outline button--neutral" data-dialog-initial-focus onClick={guard.stay}>Keep editing</button><button type="button" className="button button--solid button--danger" onClick={guard.discard}>Discard and leave</button></div>
      </Dialog>
    </section>
  );
}
