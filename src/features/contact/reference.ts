export const CONTACT_REFERENCE_PATTERN = /^VC-(\d{4})(\d{2})(\d{2})-([A-Z0-9]{8})$/;

export type ContactReference = `VC-${string}-${string}`;

export function parseContactReference(value: string | undefined): ContactReference | undefined {
  if (!value) return undefined;
  const match = CONTACT_REFERENCE_PATTERN.exec(value);
  if (!match) return undefined;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() + 1 !== Number(month) || date.getUTCDate() !== Number(day)) return undefined;
  return value as ContactReference;
}

export function isContactReference(value: string | undefined): value is ContactReference {
  return parseContactReference(value) !== undefined;
}
