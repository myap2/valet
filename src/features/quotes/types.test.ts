import { expect, it } from "vitest";

import { quoteAttachmentMimeTypes, type AttachmentManifest, type QuoteSubmissionResult } from "./types";

it("exposes the backend attachment and submission-result contract", () => {
  const attachment: AttachmentManifest = {
    objectPath: "pending/11111111-1111-4111-8111-111111111111/arrival-map.pdf",
    originalFilename: "arrival-map.pdf",
    mimeType: "application/pdf",
    byteSize: 1024,
  };
  const accepted: QuoteSubmissionResult = { ok: true, referenceCode: "VQ-20300612-AB12CD34", notification: "pending" };
  const invalid: QuoteSubmissionResult = { ok: false, kind: "invalid", fieldErrors: { email: ["Enter a valid email address."] } };

  expect(attachment.mimeType).toBe("application/pdf");
  expect(quoteAttachmentMimeTypes).toEqual(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
  expect(accepted.ok).toBe(true);
  expect(invalid.ok).toBe(false);

  // @ts-expect-error Backend field errors must correspond to collected quote fields.
  const unknownField: QuoteSubmissionResult = { ok: false, kind: "invalid", fieldErrors: { arbitrary: ["Nope"] } };
  void unknownField;
});
