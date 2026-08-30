import { z } from "zod";

import type { QuoteRequestInput } from "./types";

export const MAX_QUOTE_ATTACHMENTS = 3;
export const MAX_QUOTE_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const acceptedQuoteAttachmentTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;

export const quoteRequestSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(160),
    organization: z.string().trim().max(160).optional(),
    email: z.string().trim().email("Enter a valid email address.").max(320),
    phone: z.string().trim().min(7, "Enter a phone number.").max(48),
    eventAddress: z.string().trim().min(5, "Enter the event or business address.").max(500),
    serviceType: z.string().trim().min(1, "Choose a service type."),
    eventDate: z.string().min(1, "Choose an event date."),
    startTime: z.string().min(1, "Choose a start time."),
    endTime: z.string().min(1, "Choose an end time."),
    endsNextDay: z.boolean(),
    estimatedVehicles: z.coerce.number().int().min(1, "Enter at least one vehicle.").max(100_000),
    estimatedGuests: z.coerce.number().int().min(1, "Enter at least one guest.").max(1_000_000),
    engagement: z.enum(["one_time", "recurring"]),
    parkingLocation: z.enum(["onsite", "offsite", "unknown"]),
    parkingDescription: z.string().trim().max(3_000).optional(),
    specialInstructions: z.string().trim().max(5_000).optional(),
  })
  .refine((value) => value.endsNextDay || value.endTime > value.startTime, {
    path: ["endTime"],
    message: "End time must be later than start time, or choose next-day end.",
  });

export function normalizeQuoteRequest(values: QuoteRequestInput): QuoteRequestInput {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]),
  ) as QuoteRequestInput;
}
