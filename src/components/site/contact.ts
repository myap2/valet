import type { SiteSettings } from "../../content/types";

export function getPublishedContact(settings: SiteSettings) {
  const phone = settings.phoneE164.trim();
  const email = settings.email.trim();
  const hasValidPhone = /^\+[1-9]\d{7,14}$/.test(phone);
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (settings.isPlaceholderBranding || !hasValidPhone || !hasValidEmail) {
    return null;
  }

  return { phone, email };
}
