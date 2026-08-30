import { z } from "zod";

const publicEnvironmentSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

const optionalPublicEnvironmentSchema = publicEnvironmentSchema.partial();

const serverEnvironmentSchema = publicEnvironmentSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM_EMAIL: z.string().min(1),
  COMPANY_NOTIFICATION_EMAIL: z.string().email(),
  RATE_LIMIT_SECRET: z.string().min(16),
  SITE_LAUNCH_READY: z.enum(["true", "false"]).default("false"),
});

export type PublicServerEnv = {
  siteUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
};

export type ServerEnv = PublicServerEnv & {
  supabaseServiceRoleKey: string;
  resendApiKey: string;
  resendFromEmail: string;
  companyNotificationEmail: string;
  rateLimitSecret: string;
  siteLaunchReady: boolean;
};

export function getPublicServerEnv(): PublicServerEnv {
  const environment = publicEnvironmentSchema.parse(process.env);

  return {
    siteUrl: environment.NEXT_PUBLIC_SITE_URL,
    supabaseUrl: environment.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: environment.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function getOptionalPublicServerEnv(): PublicServerEnv | undefined {
  const environment = optionalPublicEnvironmentSchema.parse(process.env);

  if (Object.values(environment).every((value) => value === undefined)) {
    return undefined;
  }

  return getPublicServerEnv();
}

export function getServerEnv(): ServerEnv {
  const environment = serverEnvironmentSchema.parse(process.env);

  return {
    siteUrl: environment.NEXT_PUBLIC_SITE_URL,
    supabaseUrl: environment.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: environment.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    supabaseServiceRoleKey: environment.SUPABASE_SERVICE_ROLE_KEY,
    resendApiKey: environment.RESEND_API_KEY,
    resendFromEmail: environment.RESEND_FROM_EMAIL,
    companyNotificationEmail: environment.COMPANY_NOTIFICATION_EMAIL,
    rateLimitSecret: environment.RATE_LIMIT_SECRET,
    siteLaunchReady: environment.SITE_LAUNCH_READY === "true",
  };
}
