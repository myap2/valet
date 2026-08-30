import { describe, expect, it } from "vitest";

import { contactSubmissionSchema } from "./schema";

const valid = {
  submissionToken: "11111111-1111-4111-8111-111111111111",
  name: "Jordan Lee",
  email: "jordan@example.com",
  phone: "555-0100",
  message: "Please call about weekly service.",
  honeypot: "",
};

describe("contactSubmissionSchema", () => {
  it("accepts the complete public message and rejects invalid bounds, tokens, and honeypots", () => {
    expect(contactSubmissionSchema.safeParse(valid).success).toBe(true);
    expect(contactSubmissionSchema.safeParse({ ...valid, name: "J" }).success).toBe(false);
    expect(contactSubmissionSchema.safeParse({ ...valid, email: `${"a".repeat(250)}@x.co` }).success).toBe(false);
    expect(contactSubmissionSchema.safeParse({ ...valid, phone: "123456" }).success).toBe(false);
    expect(contactSubmissionSchema.safeParse({ ...valid, message: "Too short" }).success).toBe(false);
    expect(contactSubmissionSchema.safeParse({ ...valid, message: "x".repeat(4_001) }).success).toBe(false);
    expect(contactSubmissionSchema.safeParse({ ...valid, submissionToken: "not-a-token" }).success).toBe(false);
    expect(contactSubmissionSchema.safeParse({ ...valid, honeypot: "bot" }).success).toBe(false);
  });
});
