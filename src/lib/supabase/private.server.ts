import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getPrivateDatabaseEnv } from "../env";

import type { Database } from "./database.types";

export function createPrivateServerClient() {
  const env = getPrivateDatabaseEnv();

  return createClient<Database>(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input, init) => {
        const deadline = new AbortController();
        const timer = setTimeout(() => deadline.abort(), 5_000);
        const signal = init?.signal
          ? AbortSignal.any([init.signal, deadline.signal])
          : deadline.signal;
        try {
          const response = await fetch(input, { ...init, signal });
          // Keep the deadline active through the response body, not just headers.
          const body = response.body ? await response.arrayBuffer() : null;
          return new Response(body, {
            status: response.status,
            statusText: response.statusText,
            headers: response.headers,
          });
        } finally {
          clearTimeout(timer);
        }
      },
    },
  });
}
