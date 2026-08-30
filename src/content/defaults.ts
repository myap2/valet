import type { SiteContent } from "./types";

export const fallbackContent: SiteContent = {
  settings: {
    companyName: "Your Valet Company",
    shortName: "Your Valet Company",
    phoneDisplay: "(000) 000-0000",
    phoneE164: "+10000000000",
    email: "hello@example.com",
    primaryServiceAreaSummary: "Your service area",
    businessTimezone: "America/Denver",
    homepageHeadline: "A clear arrival plan starts with a conversation.",
    homepageBody:
      "This editable launch content is a placeholder until your company details are ready to publish.",
    servicesIntro: "Explore the arrival-support services available for your event or venue.",
    processIntro: "A simple, editable outline for planning guest arrivals and departures.",
    aboutIntro: "Replace this placeholder with your company story and operating principles.",
    isPlaceholderBranding: true,
  },
  services: [
    { slug: "restaurants", name: "Restaurants", description: "Valet support for restaurant guest arrivals.", sortOrder: 10 },
    { slug: "hotels-and-resorts", name: "Hotels and resorts", description: "Valet support for hotel and resort arrivals.", sortOrder: 20 },
    { slug: "weddings", name: "Weddings", description: "Valet support for wedding guest arrivals.", sortOrder: 30 },
    { slug: "private-events", name: "Private events", description: "Valet support for private-event guest arrivals.", sortOrder: 40 },
    { slug: "corporate-events", name: "Corporate events", description: "Valet support for corporate-event guest arrivals.", sortOrder: 50 },
    { slug: "medical-offices", name: "Medical offices", description: "Valet support for medical-office arrivals.", sortOrder: 60 },
    { slug: "nightlife-and-entertainment", name: "Nightlife and entertainment venues", description: "Valet support for nightlife and entertainment arrivals.", sortOrder: 70 },
    { slug: "recurring-commercial", name: "Recurring commercial valet", description: "Recurring valet support for commercial locations.", sortOrder: 80 },
  ],
  processSteps: [
    { title: "Plan", description: "Share the event details, guest volume, and parking information.", sortOrder: 10 },
    { title: "Prepare", description: "Confirm an arrival and handoff plan before service begins.", sortOrder: 20 },
    { title: "Welcome", description: "Guide guests through a clear arrival and retrieval process.", sortOrder: 30 },
  ],
  faqs: [
    { question: "How do I request a quote?", answer: "Share your event details and the company can follow up with next steps.", sortOrder: 10 },
    { question: "What should I share about parking?", answer: "Include what you know about onsite, offsite, or unknown parking arrangements.", sortOrder: 20 },
    { question: "Where can I find insurance or license details?", answer: "These details are not published in placeholder content. Contact the company for current information.", sortOrder: 30 },
    { question: "How does tipping work?", answer: "Tipping guidance is not published in placeholder content. Contact the company for current information.", sortOrder: 40 },
    { question: "How are keys handled?", answer: "Key-handling details are not published in placeholder content. Contact the company for current information.", sortOrder: 50 },
    { question: "What event size can I request?", answer: "Share your expected vehicle and guest counts so the company can discuss your event needs.", sortOrder: 60 },
    { question: "What is the cancellation policy?", answer: "Cancellation details are not published in placeholder content. Contact the company for current information.", sortOrder: 70 },
    { question: "How is liability handled?", answer: "Liability details are not published in placeholder content. Contact the company for current information.", sortOrder: 80 },
  ],
  serviceAreas: [
    { name: "Your service area", description: "Replace with the locations you serve.", isPrimary: true, sortOrder: 10 },
  ],
  proof: { status: "hidden" },
};
