import { afterEach, describe, expect, it, vi } from "vitest";

const { createClient } = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@supabase/supabase-js", () => ({ createClient }));
vi.mock("../env", () => ({ getPrivateDatabaseEnv: () => ({ supabaseUrl: "https://database.example", supabaseServiceRoleKey: "private-test-key" }) }));
import { createPrivateServerClient } from "./private.server";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe("private database transport", () => {
  it("aborts an unresponsive database request before the route deadline", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn((_input, init) => new Promise((_resolve, reject) => {
      init.signal.addEventListener("abort", () => reject(new Error("request aborted")));
    })));
    createPrivateServerClient();
    const transport = createClient.mock.calls[0][2].global.fetch;
    const result = expect(transport("https://database.example")).rejects.toThrow("request aborted");
    await vi.advanceTimersByTimeAsync(5_000);
    await result;
  });
  it("keeps the deadline active if headers arrive but the response body stalls", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn(async (_input, init) => new Response(new ReadableStream({
      start(controller) {
        init.signal.addEventListener("abort", () => controller.error(new Error("body aborted")));
      },
    }))));
    createPrivateServerClient();
    const transport = createClient.mock.calls[0][2].global.fetch;
    const result = expect(transport("https://database.example")).rejects.toThrow("body aborted");
    await vi.advanceTimersByTimeAsync(5_000);
    await result;
  });
});
