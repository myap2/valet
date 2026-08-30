import { describe, expect, it } from "vitest";

import { createQuoteRequestSchema } from "./schema";

const valid = {
  submissionToken: "11111111-1111-4111-8111-111111111111",
  name: "Jordan Lee",
  organization: "Venue Co.",
  email: "jordan@example.com",
  phone: "555-0100",
  eventAddress: "100 Main Street",
  serviceId: "22222222-2222-4222-8222-222222222222",
  eventDate: "2030-06-12",
  startTime: "18:00",
  endTime: "22:00",
  endsNextDay: false,
  estimatedVehicles: 20,
  estimatedGuests: 80,
  engagement: "one_time",
  parkingLocation: "onsite",
  parkingDescription: "North curb beside the lobby.",
  specialInstructions: "",
};

describe("createQuoteRequestSchema", () => {
  it("enforces exact public quote bounds and date/time formats", () => {
    const schema = createQuoteRequestSchema("2030-06-10");
    expect(schema.safeParse(valid).success).toBe(true);
    expect(schema.safeParse({ ...valid, name: "J" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, organization: "x".repeat(121) }).success).toBe(false);
    expect(schema.safeParse({ ...valid, email: `${"a".repeat(250)}@x.co` }).success).toBe(false);
    expect(schema.safeParse({ ...valid, phone: "123456" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, eventAddress: "1234" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, serviceId: "weddings" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, eventDate: "06/12/2030" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, eventDate: "2030-02-30" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, eventDate: "2030-06-09" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, startTime: "6pm" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, endTime: "18:00" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, estimatedVehicles: 10_001 }).success).toBe(false);
    expect(schema.safeParse({ ...valid, estimatedGuests: 50_001 }).success).toBe(false);
    expect(schema.safeParse({ ...valid, parkingDescription: "ok" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, specialInstructions: "x".repeat(2_001) }).success).toBe(false);
    expect(schema.safeParse({ ...valid, endTime: "18:00" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, endTime: "18:00", endsNextDay: true }).success).toBe(true);
  });

  it("requires a real configured minimum date instead of a permissive default", () => {
    expect(() => createQuoteRequestSchema("0000-01-01")).toThrow(/minimum date/i);
    expect(() => createQuoteRequestSchema("2030-02-30")).toThrow(/minimum date/i);
  });
});
