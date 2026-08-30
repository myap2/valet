export const quoteEngagements = ["one_time", "recurring"] as const;
export const parkingLocations = ["onsite", "offsite", "unknown"] as const;
export type QuoteEngagement = (typeof quoteEngagements)[number];
export type ParkingLocation = (typeof parkingLocations)[number];

export interface QuoteRequestInput {
  submissionToken: string;
  name: string;
  organization?: string;
  email: string;
  phone: string;
  eventAddress: string;
  serviceId: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  endsNextDay: boolean;
  estimatedVehicles: number;
  estimatedGuests: number;
  engagement: QuoteEngagement;
  parkingLocation: ParkingLocation;
  parkingDescription: string;
  specialInstructions?: string;
}

export type QuoteGatewayResult =
  | { status: "success"; reference: string }
  | { status: "validation_error"; fieldErrors: Partial<Record<keyof QuoteRequestInput, string>>; message: string }
  | { status: "unavailable"; message: string };

export interface QuoteGateway {
  submit(values: QuoteRequestInput, files: File[]): Promise<QuoteGatewayResult>;
}

export type QuoteStep = "contact" | "schedule" | "parking" | "review";
