import { NextRequest, NextResponse } from "next/server";

import { submitContact } from "../../../features/contact/service.server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { status: "validation_error", message: "Invalid submission payload." },
        { status: 400 },
      );
    }

    const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      ?? request.headers.get("x-real-ip")
      ?? "127.0.0.1";

    const result = await submitContact(body, { clientIp });

    if (result.ok) {
      return NextResponse.json(
        { status: "success", reference: result.referenceCode },
        { status: 200 },
      );
    }

    if (result.kind === "invalid") {
      return NextResponse.json(
        {
          status: "validation_error",
          fieldErrors: result.fieldErrors ?? {},
          message: "Please review the highlighted fields and try again.",
        },
        { status: 400 },
      );
    }

    if (result.kind === "rate_limited") {
      return NextResponse.json(
        {
          status: "unavailable",
          message: "Too many messages sent. Please wait before submitting again or call us directly.",
        },
        { status: 429 },
      );
    }

    return NextResponse.json(
      {
        status: "unavailable",
        message: "We could not process your message right now. Please try again later or call us directly.",
      },
      { status: 500 },
    );
  } catch (error) {
    console.error("Unexpected error in /api/contact-submissions:", error);
    return NextResponse.json(
      {
        status: "unavailable",
        message: "An unexpected error occurred. Please try again later or call us directly.",
      },
      { status: 500 },
    );
  }
}
