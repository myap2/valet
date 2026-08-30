import { z } from "zod";

import type {
  Faq,
  ProcessStep,
  Service,
  ServiceArea,
  SiteContent,
  SiteSettings,
  Testimonial,
  TrustItem,
} from "./types";

const optionalText = z
  .string()
  .trim()
  .min(1)
  .max(5_000)
  .nullable()
  .optional()
  .transform((value) => value ?? undefined);
const requiredText = (maximum: number) => z.string().trim().min(1).max(maximum);

function snakeCaseKeys(value: unknown): unknown {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`), entry]),
  );
}

const sourceRow = <T extends z.ZodRawShape>(shape: T) =>
  z.preprocess(snakeCaseKeys, z.object(shape).passthrough());

const sourceSettingsSchema = sourceRow({
  company_name: optionalText,
  short_name: optionalText,
  logo_path: optionalText,
  phone_display: optionalText,
  phone_e164: optionalText,
  email: optionalText,
  primary_service_area_summary: optionalText,
  business_timezone: optionalText,
  pricing_language: optionalText,
  services_intro: optionalText,
  process_intro: optionalText,
  about_intro: optionalText,
  homepage_headline: optionalText,
  homepage_body: optionalText,
  social_title: optionalText,
  social_description: optionalText,
  insurance_copy: optionalText,
  procedure_copy: optionalText,
  is_placeholder_branding: z.boolean().optional(),
});

const sourceServiceSchema = sourceRow({
  id: optionalText,
  slug: optionalText,
  name: optionalText,
  description: optionalText,
  image_path: optionalText,
  is_visible: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

const sourceProcessStepSchema = sourceRow({
  title: optionalText,
  description: optionalText,
  image_path: optionalText,
  is_visible: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

const sourceFaqSchema = sourceRow({
  question: optionalText,
  answer: optionalText,
  is_visible: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

const sourceTestimonialSchema = sourceRow({
  quote: optionalText,
  customer_name: optionalText,
  customer_context: optionalText,
  is_verified: z.boolean().default(false),
  is_visible: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

const sourceServiceAreaSchema = sourceRow({
  name: optionalText,
  description: optionalText,
  is_primary: z.boolean().default(false),
  is_visible: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

const sourceTrustItemSchema = sourceRow({
  kind: z.enum(["insurance", "license", "certification", "affiliation", "safety", "procedure"]).optional(),
  title: optionalText,
  description: optionalText,
  image_path: optionalText,
  is_verified: z.boolean().default(false),
  is_visible: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export const siteContentSourceSchema = z.preprocess(
  snakeCaseKeys,
  z
    .object({
      settings: sourceSettingsSchema.optional(),
      services: z.array(sourceServiceSchema).default([]),
      process_steps: z.array(sourceProcessStepSchema).default([]),
      faqs: z.array(sourceFaqSchema).default([]),
      testimonials: z.array(sourceTestimonialSchema).default([]),
      service_areas: z.array(sourceServiceAreaSchema).default([]),
      trust_items: z.array(sourceTrustItemSchema).default([]),
    })
    .passthrough(),
);

const siteSettingsSchema = z.object({
  companyName: requiredText(160),
  shortName: requiredText(80),
  logoPath: optionalText,
  phoneDisplay: requiredText(48),
  phoneE164: z.string().regex(/^\+[1-9][0-9]{7,14}$/),
  email: z.string().email().max(320),
  primaryServiceAreaSummary: requiredText(500),
  businessTimezone: requiredText(100),
  pricingLanguage: optionalText,
  servicesIntro: optionalText,
  processIntro: optionalText,
  aboutIntro: optionalText,
  homepageHeadline: optionalText,
  homepageBody: optionalText,
  socialTitle: optionalText,
  socialDescription: optionalText,
  insuranceCopy: optionalText,
  procedureCopy: optionalText,
  isPlaceholderBranding: z.boolean(),
});

const serviceSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),
  name: requiredText(160),
  description: requiredText(3_000),
  imagePath: optionalText,
  sortOrder: z.number().int(),
});

const processStepSchema = z.object({
  title: requiredText(160),
  description: requiredText(3_000),
  imagePath: optionalText,
  sortOrder: z.number().int(),
});

const faqSchema = z.object({
  question: requiredText(500),
  answer: requiredText(5_000),
  sortOrder: z.number().int(),
});

const testimonialSchema = z.object({
  quote: requiredText(2_000),
  customerName: requiredText(160),
  customerContext: optionalText,
  sortOrder: z.number().int(),
});

const serviceAreaSchema = z.object({
  name: requiredText(160),
  description: optionalText,
  isPrimary: z.boolean(),
  sortOrder: z.number().int(),
});

const trustItemSchema = z.object({
  kind: z.enum(["insurance", "license", "certification", "affiliation", "safety", "procedure"]),
  title: requiredText(160),
  description: requiredText(3_000),
  imagePath: optionalText,
  sortOrder: z.number().int(),
});

const bySortOrder = <T extends { sortOrder: number }>(left: T, right: T) => left.sortOrder - right.sortOrder;

function normalizeSettings(settings: z.infer<typeof sourceSettingsSchema> | undefined, defaults: SiteSettings): SiteSettings {
  if (!settings) {
    return defaults;
  }

  return siteSettingsSchema.parse({
    companyName: settings.company_name,
    shortName: settings.short_name,
    logoPath: settings.logo_path,
    phoneDisplay: settings.phone_display,
    phoneE164: settings.phone_e164,
    email: settings.email,
    primaryServiceAreaSummary: settings.primary_service_area_summary,
    businessTimezone: settings.business_timezone,
    pricingLanguage: settings.pricing_language,
    servicesIntro: settings.services_intro,
    processIntro: settings.process_intro,
    aboutIntro: settings.about_intro,
    homepageHeadline: settings.homepage_headline,
    homepageBody: settings.homepage_body,
    socialTitle: settings.social_title,
    socialDescription: settings.social_description,
    insuranceCopy: settings.insurance_copy,
    procedureCopy: settings.procedure_copy,
    isPlaceholderBranding: settings.is_placeholder_branding,
  });
}

export function normalizeSiteContent(
  source: z.infer<typeof siteContentSourceSchema>,
  defaults: SiteContent,
): SiteContent {
  const services: Service[] = source.services
    .filter((row) => row.is_visible)
    .map((row) =>
      serviceSchema.parse({
        id: row.id,
        slug: row.slug,
        name: row.name,
        description: row.description,
        imagePath: row.image_path,
        sortOrder: row.sort_order,
      }),
    )
    .sort(bySortOrder);
  const processSteps: ProcessStep[] = source.process_steps
    .filter((row) => row.is_visible)
    .map((row) => processStepSchema.parse({ title: row.title, description: row.description, imagePath: row.image_path, sortOrder: row.sort_order }))
    .sort(bySortOrder);
  const faqs: Faq[] = source.faqs
    .filter((row) => row.is_visible)
    .map((row) => faqSchema.parse({ question: row.question, answer: row.answer, sortOrder: row.sort_order }))
    .sort(bySortOrder);
  const serviceAreas: ServiceArea[] = source.service_areas
    .filter((row) => row.is_visible)
    .map((row) => serviceAreaSchema.parse({ name: row.name, description: row.description, isPrimary: row.is_primary, sortOrder: row.sort_order }))
    .sort(bySortOrder);
  const testimonials: Testimonial[] = source.testimonials
    .filter((row) => row.is_visible && row.is_verified)
    .map((row) => testimonialSchema.parse({ quote: row.quote, customerName: row.customer_name, customerContext: row.customer_context, sortOrder: row.sort_order }))
    .sort(bySortOrder);
  const trustItems: TrustItem[] = source.trust_items
    .filter((row) => row.is_visible && row.is_verified)
    .map((row) => trustItemSchema.parse({ kind: row.kind, title: row.title, description: row.description, imagePath: row.image_path, sortOrder: row.sort_order }))
    .sort(bySortOrder);

  return {
    settings: normalizeSettings(source.settings, defaults.settings),
    services,
    processSteps,
    faqs,
    serviceAreas,
    proof:
      testimonials.length > 0 || trustItems.length > 0
        ? { status: "published", testimonials, trustItems }
        : { status: "hidden" },
  };
}
