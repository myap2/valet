import { expect, it } from "vitest";

import { CONTACT_REFERENCE_PATTERN, createContactReference, isContactReference } from "./reference";

it("accepts only the planned VC reference format", () => {
  expect(CONTACT_REFERENCE_PATTERN.test("VC-20300612-A1B2C3D4")).toBe(true);
  expect(isContactReference("VC-20300612-A1B2C3D4")).toBe(true);
  expect(isContactReference("CM-2030/AB")).toBe(false);
  expect(isContactReference("VC-20301340-A1B2C3D4")).toBe(false);
  expect(isContactReference("VC-20300612-a1b2c3d4")).toBe(false);
});

it("generates valid contact references conforming to the schema", () => {
  const ref = createContactReference();
  expect(isContactReference(ref)).toBe(true);
  expect(CONTACT_REFERENCE_PATTERN.test(ref)).toBe(true);
});
