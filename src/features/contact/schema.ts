import { z } from "zod";

export const contactSubmissionSchema = z.object({
  submissionToken: z.string().uuid(), name: z.string().trim().min(2, "Enter your name.").max(100), email: z.string().trim().email("Enter a valid email address.").max(254), phone: z.string().trim().min(7, "Enter a phone number.").max(30), message: z.string().trim().min(10, "Enter a message of at least 10 characters.").max(4_000), honeypot: z.literal(""),
});
