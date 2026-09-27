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

export function createContactReference(date = new Date()): ContactReference {
  const year = date.getUTCFullYear().toString().padStart(4, "0");
  const month = (date.getUTCMonth() + 1).toString().padStart(2, "0");
  const day = date.getUTCDate().toString().padStart(2, "0");
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let random = "";
  for (let i = 0; i < 8; i++) {
    random += chars[bytes[i] % chars.length];
  }
  return `VC-${year}${month}${day}-${random}` as ContactReference;
}
