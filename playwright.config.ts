import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:3100",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run build && npm run start -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 120_000,
    // Build and run an isolated preview. These explicit blanks override .env.local
    // and prevent browser tests from connecting to real providers or sending mail.
    env: {
      VALET_E2E: "true",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3100",
      SITE_LAUNCH_READY: "false",
      SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      RESEND_API_KEY: "",
      RESEND_FROM_EMAIL: "",
      COMPANY_NOTIFICATION_EMAIL: "",
      RATE_LIMIT_SECRET: "",
      CRON_SECRET: "",
      VERCEL: "",
    },
  },
});
