export type TrustItemKind =
  | "insurance"
  | "license"
  | "certification"
  | "affiliation"
  | "safety"
  | "procedure";

export interface SiteSettings {
  readonly companyName: string;
  readonly shortName: string;
  readonly logoPath?: string;
  readonly phoneDisplay: string;
  readonly phoneE164: string;
  readonly email: string;
  readonly primaryServiceAreaSummary: string;
  readonly businessTimezone: string;
  readonly pricingLanguage?: string;
  readonly servicesIntro?: string;
  readonly processIntro?: string;
  readonly aboutIntro?: string;
  readonly homepageHeadline?: string;
  readonly homepageBody?: string;
  readonly socialTitle?: string;
  readonly socialDescription?: string;
  readonly insuranceCopy?: string;
  readonly procedureCopy?: string;
  readonly isPlaceholderBranding: boolean;
}

export interface Service {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly imagePath?: string;
  readonly sortOrder: number;
}

export interface ProcessStep {
  readonly title: string;
  readonly description: string;
  readonly imagePath?: string;
  readonly sortOrder: number;
}

export interface Faq {
  readonly question: string;
  readonly answer: string;
  readonly sortOrder: number;
}

export interface Testimonial {
  readonly quote: string;
  readonly customerName: string;
  readonly customerContext?: string;
  readonly sortOrder: number;
}

export interface ServiceArea {
  readonly name: string;
  readonly description?: string;
  readonly isPrimary: boolean;
  readonly sortOrder: number;
}

export interface TrustItem {
  readonly kind: TrustItemKind;
  readonly title: string;
  readonly description: string;
  readonly imagePath?: string;
  readonly sortOrder: number;
}

export type SiteProof =
  | { readonly status: "hidden" }
  | {
      readonly status: "published";
      readonly testimonials: readonly Testimonial[];
      readonly trustItems: readonly TrustItem[];
    };

export interface SiteContent {
  readonly settings: SiteSettings;
  readonly services: readonly Service[];
  readonly processSteps: readonly ProcessStep[];
  readonly faqs: readonly Faq[];
  readonly serviceAreas: readonly ServiceArea[];
  readonly proof: SiteProof;
}

export interface ContentSource {
  load(): Promise<unknown>;
}
