"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FileUpload } from "../../components/forms/FileUpload";
import { FormErrorSummary } from "../../components/forms/FormErrorSummary";
import { FormField } from "../../components/forms/FormField";
import { InlineStatus } from "../../components/forms/InlineStatus";
import { Dialog } from "../../components/ui/Dialog";
import type { Service } from "../../content/types";
import { unavailableQuoteGateway } from "./quote-gateway.client";
import { normalizeQuoteRequest, quoteRequestSchema } from "./schema";
import { QuoteStepper, quoteStepLabel, quoteSteps } from "./QuoteStepper";
import type { QuoteGateway, QuoteRequestInput, QuoteStep } from "./types";
import { useUnsavedGuard } from "./use-unsaved-guard";

type QuoteFormProps = { services: readonly Service[]; gateway?: QuoteGateway; contact?: { phone: string; email: string; phoneDisplay: string } };
const fields: Record<QuoteStep, Array<keyof QuoteRequestInput>> = {
  contact: ["name", "email", "phone", "eventAddress", "serviceType"],
  schedule: ["eventDate", "startTime", "endTime", "endsNextDay", "estimatedVehicles", "estimatedGuests", "engagement"],
  parking: ["parkingLocation", "parkingDescription", "specialInstructions"],
  review: [],
};

function inputError(error?: { message?: string }) { return error?.message; }

export function QuoteForm({ services, gateway = unavailableQuoteGateway, contact }: QuoteFormProps) {
  const [step, setStep] = useState<QuoteStep>("contact");
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<string>();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const form = useForm<QuoteRequestInput>({
    resolver: zodResolver(quoteRequestSchema),
    shouldUnregister: false,
    defaultValues: { name: "", organization: "", email: "", phone: "", eventAddress: "", serviceType: "", eventDate: "", startTime: "", endTime: "", endsNextDay: false, estimatedVehicles: 1, estimatedGuests: 1, engagement: "one_time", parkingLocation: "unknown", parkingDescription: "", specialInstructions: "" },
  });
  const { register, trigger, formState: { errors, isDirty, isSubmitting }, setError, handleSubmit } = form;
  const values = useWatch({ control: form.control });
  const guard = useUnsavedGuard(isDirty, (href) => window.location.assign(href));
  const currentIndex = quoteSteps.indexOf(step);
  useEffect(() => { headingRef.current?.focus(); }, [step]);
  const currentErrors = useMemo(() => fields[step].flatMap((name) => errors[name]?.message ? [{ id: `quote-${name}`, message: errors[name].message }] : []), [errors, step]);
  const move = async (next: QuoteStep) => {
    setStatus(undefined);
    if (quoteSteps.indexOf(next) <= currentIndex) { setStep(next); return; }
    if (await trigger(fields[step])) setStep(next);
  };
  const submit = handleSubmit(async (submitted) => {
    setStatus(undefined);
    const result = await gateway.submit(normalizeQuoteRequest(submitted), files);
    if (result.status === "success") { window.location.replace(`/request-a-quote/thank-you?reference=${encodeURIComponent(result.reference)}`); return; }
    if (result.status === "validation_error") {
      Object.entries(result.fieldErrors).forEach(([name, message]) => { if (message) setError(name as keyof QuoteRequestInput, { message }); });
      const invalid = Object.keys(result.fieldErrors)[0] as keyof QuoteRequestInput | undefined;
      const invalidStep = quoteSteps.find((candidate) => invalid && fields[candidate].includes(invalid));
      if (invalidStep) setStep(invalidStep);
    }
    setStatus(result.message);
  });
  const field = (name: keyof QuoteRequestInput) => ({ id: `quote-${name}`, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": `quote-${name}-error` });
  return <section className="quote-experience site-shell reading-shell">
    <div className="quote-experience__ticket"><p className="eyebrow">Arrival plan / request</p><QuoteStepper step={step} onStep={move} /></div>
    <form noValidate onSubmit={submit} className="quote-form">
      <FormErrorSummary errors={currentErrors} />
      <header className="quote-form__header"><p className="eyebrow">Step {currentIndex + 1} of 4</p><h1 ref={headingRef} tabIndex={-1}>{quoteStepLabel(step)}</h1><p>{step === "review" ? "Check the details before submitting your request." : "Fields marked with an asterisk are required."}</p></header>
      {step === "contact" ? <div className="quote-form__grid">
        <FormField {...field("name")} label="Name" required error={inputError(errors.name)}><input {...field("name")} {...register("name")} autoComplete="name" /></FormField>
        <FormField {...field("organization")} label="Organization" error={inputError(errors.organization)}><input {...field("organization")} {...register("organization")} autoComplete="organization" /></FormField>
        <FormField {...field("email")} label="Email" required error={inputError(errors.email)}><input {...field("email")} {...register("email")} type="email" autoComplete="email" /></FormField>
        <FormField {...field("phone")} label="Phone" required error={inputError(errors.phone)}><input {...field("phone")} {...register("phone")} type="tel" autoComplete="tel" /></FormField>
        <FormField {...field("eventAddress")} label="Event or business address" required error={inputError(errors.eventAddress)}><input {...field("eventAddress")} {...register("eventAddress")} autoComplete="street-address" /></FormField>
        <FormField {...field("serviceType")} label="Service type" required error={inputError(errors.serviceType)}><select {...field("serviceType")} {...register("serviceType")}><option value="">Select a service</option>{services.map((service) => <option key={service.slug} value={service.slug}>{service.name}</option>)}</select></FormField>
      </div> : null}
      {step === "schedule" ? <div className="quote-form__grid">
        <FormField {...field("eventDate")} label="Event date" required error={inputError(errors.eventDate)}><input {...field("eventDate")} {...register("eventDate")} type="date" /></FormField>
        <FormField {...field("startTime")} label="Start time" required error={inputError(errors.startTime)}><input {...field("startTime")} {...register("startTime")} type="time" /></FormField>
        <FormField {...field("endTime")} label="End time" required error={inputError(errors.endTime)}><input {...field("endTime")} {...register("endTime")} type="time" /></FormField>
        <label className="checkbox-field"><input {...register("endsNextDay")} type="checkbox" /> End time is the next day</label>
        <FormField {...field("estimatedVehicles")} label="Estimated vehicles" required error={inputError(errors.estimatedVehicles)}><input {...field("estimatedVehicles")} {...register("estimatedVehicles", { valueAsNumber: true })} type="number" min="1" /></FormField>
        <FormField {...field("estimatedGuests")} label="Estimated guests" required error={inputError(errors.estimatedGuests)}><input {...field("estimatedGuests")} {...register("estimatedGuests", { valueAsNumber: true })} type="number" min="1" /></FormField>
        <fieldset className="quote-form__fieldset"><legend>Engagement</legend><label><input {...register("engagement")} type="radio" value="one_time" /> One-time event</label><label><input {...register("engagement")} type="radio" value="recurring" /> Recurring service</label></fieldset>
      </div> : null}
      {step === "parking" ? <div className="quote-form__grid">
        <FormField {...field("parkingLocation")} label="Parking location" required error={inputError(errors.parkingLocation)}><select {...field("parkingLocation")} {...register("parkingLocation")}><option value="onsite">Onsite</option><option value="offsite">Offsite</option><option value="unknown">Not sure yet</option></select></FormField>
        <FormField {...field("parkingDescription")} label="Vehicle parking description" help="Share any curb, lot, garage, or access details." error={inputError(errors.parkingDescription)}><textarea className="resize-none" {...field("parkingDescription")} {...register("parkingDescription")} rows={4} /></FormField>
        <FileUpload value={files} onChange={setFiles} disabled={isSubmitting} />
        <FormField {...field("specialInstructions")} label="Special instructions" error={inputError(errors.specialInstructions)}><textarea className="resize-none" {...field("specialInstructions")} {...register("specialInstructions")} rows={5} /></FormField>
      </div> : null}
      {step === "review" ? <div className="quote-review"><dl><div><dt>Contact</dt><dd>{values.name} · {values.email} · {values.phone}</dd><button type="button" onClick={() => setStep("contact")}>Edit contact</button></div><div><dt>Schedule</dt><dd>{values.eventDate} · {values.startTime}–{values.endTime}</dd><button type="button" onClick={() => setStep("schedule")}>Edit schedule</button></div><div><dt>Parking</dt><dd>{values.parkingLocation}{files.length ? ` · ${files.length} file${files.length === 1 ? "" : "s"}` : ""}</dd><button type="button" onClick={() => setStep("parking")}>Edit parking</button></div></dl><p className="quote-review__notice">Submitting is not connected on this preview. Your details will remain in this form unless a live gateway is supplied.</p></div> : null}
      {status ? <InlineStatus tone="error">{status}{contact ? <> For urgent requests, call <a href={`tel:${contact.phone}`}>{contact.phoneDisplay}</a> or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</> : null}</InlineStatus> : null}
      <div className="quote-form__actions">{currentIndex > 0 ? <button type="button" className="button button--outline button--neutral" onClick={() => setStep(quoteSteps[currentIndex - 1])}>Back</button> : null}{step === "review" ? <button className="button button--solid button--brand" type="submit" disabled={isSubmitting} aria-busy={isSubmitting || undefined}>Submit quote request</button> : <button className="button button--solid button--brand" type="button" onClick={() => move(quoteSteps[currentIndex + 1])}>Continue</button>}</div>
    </form>
    <Dialog open={guard.guardOpen} title="Discard your quote request?" onClose={guard.stay}><p>You have unsaved changes. Discard them?</p><div className="dialog__actions"><button type="button" className="button button--outline button--neutral" data-dialog-initial-focus onClick={guard.stay}>Keep editing</button><button type="button" className="button button--solid button--danger" onClick={guard.discard}>Discard and leave</button></div></Dialog>
  </section>;
}
