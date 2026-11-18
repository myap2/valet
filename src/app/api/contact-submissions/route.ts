import { isIP } from "node:net";
import { after, NextRequest, NextResponse } from "next/server";

import { submitContact } from "../../../features/contact/service.server";
import { processContactNotifications } from "../../../features/contact/notifications.server";

export const runtime = "nodejs";
export const maxDuration = 60;
const maximumBodyBytes = 32_768;

function unavailable() {
  return NextResponse.json({
    status: "unavailable",
    message: "We could not confirm your request right now. Please try again or call (385) 288-8065.",
  }, { status: 503, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  try {
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return NextResponse.json({ status: "validation_error", message: "Use a JSON submission." }, { status: 415 });
    }
    // Select only the configured host's edge-supplied header. Never fall back to
    // client-controlled x-forwarded-for, x-real-ip, or a different host's header.
    const ipHeader = process.env.HOSTING_PROVIDER === "netlify"
      ? "x-nf-client-connection-ip"
      : process.env.VERCEL === "1" ? "x-vercel-forwarded-for" : undefined;
    const clientIp = ipHeader ? request.headers.get(ipHeader)?.trim() : undefined;
    if (!clientIp || !isIP(clientIp)) return unavailable();

    const reader = request.body?.getReader();
    if (!reader) return NextResponse.json({ status: "validation_error", message: "Invalid submission payload." }, { status: 400 });
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > maximumBodyBytes) {
          await reader.cancel();
          return NextResponse.json({ status: "validation_error", message: "Submission is too large." }, { status: 413 });
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    let body: unknown;
    try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { return NextResponse.json({ status: "validation_error", message: "Invalid submission payload." }, { status: 400 }); }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ status: "validation_error", message: "Invalid submission payload." }, { status: 400 });
    }
    const result = await submitContact(body, { clientIp });
    if (result.ok && result.referenceCode) {
      if (result.submissionId) {
        const submissionId = result.submissionId;
        try {
          after(async () => {
            try { await processContactNotifications(submissionId, 2); }
            catch { /* Cron retries unfinished durable deliveries after any lease expires. */ }
          });
        } catch {
          // Scheduling failure cannot undo acceptance. Cron also finds unclaimed rows.
        }
      }
      return NextResponse.json({ status: "success", reference: result.referenceCode }, { headers: { "Cache-Control": "no-store" } });
    }
    if (result.kind === "invalid") {
      return NextResponse.json({ status: "validation_error", fieldErrors: result.fieldErrors ?? {}, message: "Please review the highlighted fields and try again." }, { status: 400 });
    }
    if (result.kind === "rate_limited") {
      return NextResponse.json({ status: "unavailable", message: "Too many messages sent. Please wait before submitting again or call us directly." }, { status: 429, headers: { "Retry-After": "3600" } });
    }
    return unavailable();
  } catch {
    return unavailable();
  }
}
