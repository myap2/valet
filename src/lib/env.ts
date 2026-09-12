import { z } from "zod";

const publicContentSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().trim().min(1),
});
const privateDatabaseSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().trim().min(1),
});
const senderSchema = z.string().trim().refine((value) => {
  const address = value.match(/^[^<>\r\n]+<([^<>]+)>$/)?.[1] ?? value;
  return !/[\r\n]/.test(value) && z.string().email().safeParse(address).success;
}, "Enter an email address, optionally with a display name.");
const emailSchema = z.object({
  RESEND_API_KEY: z.string().trim().min(1),
  RESEND_FROM_EMAIL: senderSchema,
  COMPANY_NOTIFICATION_EMAIL: z.string().trim().email(),
});

export type PublicServerEnv = { supabaseUrl: string; supabaseAnonKey: string };

export function getPublicServerEnv(): PublicServerEnv {
  const environment = publicContentSchema.parse(process.env);
  return { supabaseUrl: environment.NEXT_PUBLIC_SUPABASE_URL, supabaseAnonKey: environment.NEXT_PUBLIC_SUPABASE_ANON_KEY };
}

export function getOptionalPublicServerEnv(): PublicServerEnv | undefined {
  // The optional public content backend is separate from private request storage.
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()) return undefined;
  return getPublicServerEnv();
}

export function getPrivateDatabaseEnv() {
  const environment = privateDatabaseSchema.parse({
    SUPABASE_URL: process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
  return { supabaseUrl: environment.SUPABASE_URL, supabaseServiceRoleKey: environment.SUPABASE_SERVICE_ROLE_KEY };
}

export function getEmailEnv() {
  const environment = emailSchema.parse(process.env);
  return {
    resendApiKey: environment.RESEND_API_KEY,
    resendFromEmail: environment.RESEND_FROM_EMAIL,
    companyNotificationEmail: environment.COMPANY_NOTIFICATION_EMAIL,
  };
}
