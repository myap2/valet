export interface ContactSubmissionInput { submissionToken: string; name: string; email: string; phone: string; message: string; honeypot: ""; }
export type ContactGatewayResult =
  | { status: "success"; reference: string }
  | { status: "validation_error"; fieldErrors: Partial<Record<keyof ContactSubmissionInput, string>>; message: string }
  | { status: "unavailable"; message: string };
export interface ContactGateway { submit(input: ContactSubmissionInput): Promise<ContactGatewayResult>; }
