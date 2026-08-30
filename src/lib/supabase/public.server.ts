import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getPublicServerEnv } from "@/lib/env";

import type { Database } from "./database.types";

export function createPublicServerClient() {
  const env = getPublicServerEnv();

  return createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
