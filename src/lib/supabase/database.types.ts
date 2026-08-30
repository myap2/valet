export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      site_settings: Table<SiteSettingsRow>;
      services: Table<ServiceRow>;
      process_steps: Table<ProcessStepRow>;
      faqs: Table<FaqRow>;
      testimonials: Table<TestimonialRow>;
      service_areas: Table<ServiceAreaRow>;
      trust_items: Table<TrustItemRow>;
      quote_requests: Table<QuoteRequestRow>;
      quote_attachments: Table<QuoteAttachmentRow>;
      contact_submissions: Table<ContactSubmissionRow>;
      email_deliveries: Table<EmailDeliveryRow>;
      form_rate_limits: Table<FormRateLimitRow>;
    };
    Views: Record<string, never>;
    Functions: {
      consume_form_rate_limit: {
        Args: { p_key: string; p_form_kind: string; p_limit: number; p_window_start: string };
        Returns: boolean;
      };
    };
    Enums: {
      lead_status: LeadStatus;
      parking_location: ParkingLocation;
      engagement_type: EngagementType;
      email_delivery_status: EmailDeliveryStatus;
      trust_item_kind: TrustItemKind;
    };
    CompositeTypes: Record<string, never>;
  };
};

type Table<Row> = { Row: Row; Insert: Partial<Row>; Update: Partial<Row>; Relationships: [] };

type AuditColumns = { id: string; created_at: string; updated_at: string };
export type LeadStatus = "new" | "contacted" | "quote_sent" | "follow_up" | "won" | "lost";
export type ParkingLocation = "onsite" | "offsite" | "unknown";
export type EngagementType = "one_time" | "recurring";
export type EmailDeliveryStatus = "pending" | "sent" | "failed";
export type TrustItemKind = "insurance" | "license" | "certification" | "affiliation" | "safety" | "procedure";

export type SiteSettingsRow = AuditColumns & {
  singleton: boolean; company_name: string; short_name: string; logo_path: string | null; phone_display: string; phone_e164: string; email: string;
  primary_service_area_summary: string; business_timezone: string; pricing_language: string | null; services_intro: string | null; process_intro: string | null;
  about_intro: string | null; homepage_headline: string | null; homepage_body: string | null; social_title: string | null; social_description: string | null;
  insurance_copy: string | null; procedure_copy: string | null; is_placeholder_branding: boolean;
};
export type ServiceRow = AuditColumns & { slug: string; name: string; description: string; image_path: string | null; is_visible: boolean; sort_order: number };
export type ProcessStepRow = AuditColumns & { title: string; description: string; image_path: string | null; is_visible: boolean; sort_order: number };
export type FaqRow = AuditColumns & { question: string; answer: string; is_visible: boolean; sort_order: number };
export type TestimonialRow = AuditColumns & { quote: string; customer_name: string; customer_context: string | null; is_verified: boolean; is_visible: boolean; sort_order: number };
export type ServiceAreaRow = AuditColumns & { name: string; description: string | null; is_primary: boolean; is_visible: boolean; sort_order: number };
export type TrustItemRow = AuditColumns & { kind: TrustItemKind; title: string; description: string; image_path: string | null; is_verified: boolean; is_visible: boolean; sort_order: number };
export type QuoteRequestRow = AuditColumns & {
  idempotency_token: string; reference_code: string; customer_name: string; company_name: string | null; email: string; phone: string; event_address: string;
  service_id: string; service_label: string; event_date: string; start_time: string; end_time: string; ends_next_day: boolean; event_timezone: string;
  estimated_vehicles: number; estimated_guests: number; engagement: EngagementType; parking_location: ParkingLocation; parking_description: string | null;
  special_instructions: string | null; status: LeadStatus;
};
export type QuoteAttachmentRow = AuditColumns & { quote_request_id: string; object_path: string; original_filename: string; mime_type: string; byte_size: number };
export type ContactSubmissionRow = AuditColumns & { idempotency_token: string; reference_code: string; customer_name: string; email: string; phone: string | null; message: string; status: LeadStatus };
export type EmailDeliveryRow = AuditColumns & { quote_request_id: string | null; contact_submission_id: string | null; idempotency_key: string; message_kind: string; recipient: string; resend_message_id: string | null; attempt_count: number; status: EmailDeliveryStatus; last_error_summary: string | null };
export type FormRateLimitRow = { request_key: string; form_kind: string; bucket_start: string; count: number; created_at: string; updated_at: string };
