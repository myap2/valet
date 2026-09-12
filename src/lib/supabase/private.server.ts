import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getServerEnv } from "../env";

import type { Database } from "./database.types";

export function createPrivateServerClient() {
  const env = getServerEnv();

  return createClient<Database>(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
