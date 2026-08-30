import { z } from "zod";

import { quoteAttachmentMimeTypes, type QuoteRequestInput } from "./types";

export const MAX_QUOTE_ATTACHMENTS = 3;
export const MAX_QUOTE_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const acceptedQuoteAttachmentTypes = quoteAttachmentMimeTypes;

function isIsoCalendarDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match;
  const parsed = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return parsed.getUTCFullYear() === Number(year) && parsed.getUTCMonth() + 1 === Number(month) && parsed.getUTCDate() === Number(day);
}

export function createQuoteRequestSchema(minimumDate: string) {
  if (!isIsoCalendarDate(minimumDate)) {
    throw new RangeError("A valid minimum date is required.");
  }

  return z
  .object({
    submissionToken: z.string().uuid(),
    name: z.string().trim().min(2, "Enter your name.").max(100),
    organization: z.string().trim().max(120).optional(),
    email: z.string().trim().email("Enter a valid email address.").max(254),
    phone: z.string().trim().min(7, "Enter a phone number.").max(30),
    eventAddress: z.string().trim().min(5, "Enter the event or business address.").max(300),
    serviceId: z.string().uuid("Choose a service type."),
    eventDate: z.string().refine(isIsoCalendarDate, "Use a valid YYYY-MM-DD date.").refine((value) => value >= minimumDate, "Choose a current or future event date."),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm."),
    endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm."),
    endsNextDay: z.boolean(),
    estimatedVehicles: z.coerce.number().int().min(1, "Enter at least one vehicle.").max(10_000),
    estimatedGuests: z.coerce.number().int().min(1, "Enter at least one guest.").max(50_000),
    engagement: z.enum(["one_time", "recurring"]),
    parkingLocation: z.enum(["onsite", "offsite", "unknown"]),
    parkingDescription: z.string().trim().min(3, "Describe the vehicle parking location.").max(1_000),
    specialInstructions: z.string().trim().max(2_000).optional(),
  })
  .refine((value) => value.endsNextDay || value.endTime > value.startTime, {
    path: ["endTime"],
    message: "End time must be later than start time, or choose next-day end.",
  });
}

export function normalizeQuoteRequest(values: QuoteRequestInput): QuoteRequestInput {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]),
  ) as QuoteRequestInput;
}
