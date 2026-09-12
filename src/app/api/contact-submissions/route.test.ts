import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { POST } from "./route";

vi.mock("../../../features/contact/service.server", () => ({

  submitContact: vi.fn(async (input: { name?: string; honeypot?: string }) => {
    if (input.honeypot) {
      return { ok: false, kind: "invalid", fieldErrors: { honeypot: "Invalid" } };
    }
    if (!input.name) {
      return { ok: false, kind: "invalid", fieldErrors: { name: "Enter your name." } };
    }
    if (input.name === "Rate Limited") {
      return { ok: false, kind: "rate_limited" };
    }
    return { ok: true, referenceCode: "VC-20261015-XYZ12345" };
  }),
}));

describe("POST /api/contact-submissions", () => {
  it("returns 200 with reference on successful submission", async () => {
    const request = new NextRequest("http://localhost:3000/api/contact-submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionToken: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
        name: "Jane Doe",
        email: "jane@example.com",
        phone: "(435) 555-0100",
        message: "Valet inquiry for wedding.",
        honeypot: "",
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({ status: "success", reference: "VC-20261015-XYZ12345" });
  });

  it("returns 400 when submission is invalid", async () => {
    const request = new NextRequest("http://localhost:3000/api/contact-submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "" }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.status).toBe("validation_error");
    expect(data.fieldErrors.name).toBe("Enter your name.");
  });

  it("returns 429 when rate limit is exceeded", async () => {
    const request = new NextRequest("http://localhost:3000/api/contact-submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Rate Limited" }),
    });

    const response = await POST(request);
    expect(response.status).toBe(429);
  });
});
