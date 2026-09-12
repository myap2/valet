import { afterEach, expect, it, vi } from "vitest";
import { httpContactGateway } from "./contact-gateway.client";

const input = { submissionToken: "f0dd63c3-160a-4d10-af63-36d03b4b6830", name: "Jordan Lee", email: "jordan@example.com", phone: "555-0100", message: "Please call about weekly service.", honeypot: "" as const };

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

it("treats a lost connection as uncertain completion", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Network error")));
  const result = await httpContactGateway.submit(input);
  expect(result).toMatchObject({ status: "unavailable", message: expect.stringMatching(/could not confirm whether/i) });
  expect("message" in result && result.message).not.toMatch(/not sent or stored/i);
});

it("does not expose malformed error payloads as field messages", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "validation_error", message: { internal: "bad" }, fieldErrors: { email: "Check your email", name: { bad: true }, submissionToken: "Internal token detail" } }), { status: 400 })));
  expect(await httpContactGateway.submit(input)).toEqual({ status: "validation_error", message: "Please review the highlighted fields and try again.", fieldErrors: { email: "Check your email" } });
});

it("ends a stalled request with a safe retry message", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", vi.fn((_url, options: RequestInit) => new Promise((_resolve, reject) => {
    options.signal?.addEventListener("abort", () => reject(new DOMException("Timeout", "AbortError")));
  })));
  const response = httpContactGateway.submit(input);
  await vi.advanceTimersByTimeAsync(30_000);
  expect(await response).toMatchObject({ status: "unavailable", message: expect.stringMatching(/could not confirm/i) });
});
