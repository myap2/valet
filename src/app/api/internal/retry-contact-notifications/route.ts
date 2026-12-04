import { timingSafeEqual } from "node:crypto";

import { processContactNotifications } from "../../../../features/contact/notifications.server";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32 || /change.this|placeholder|replace.me/i.test(secret)) {
    return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const received = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return Response.json({ status: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  try {
    // Netlify's scheduler has a 30-second limit. Two deliveries leave room for
    // database calls around the existing per-email eight-second send deadline.
    const limit = new URL(request.url).searchParams.get("limit") === "2" ? 2 : 4;
    const result = await processContactNotifications(undefined, limit);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
