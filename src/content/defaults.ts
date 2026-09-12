import type { SiteContent } from "./types";

export const COMPANY_NAME = "Red Rock Valet";

export const fallbackContent: SiteContent = {
  settings: {
    companyName: COMPANY_NAME,
    shortName: COMPANY_NAME,
    phoneDisplay: "(385) 288-8065",
    phoneE164: "+13852888065",
    email: "redrockvalet.requests@gmail.com",
    primaryServiceAreaSummary: "Saint George, Utah",
    businessTimezone: "America/Denver",
    homepageHeadline: "Professional valet parking for events and venues.",
    homepageBody:
      "Professional valet parking helps park and return guest vehicles for events and venues.",
    servicesIntro: "Explore valet parking services for your event, venue, or ongoing guest-arrival needs.",
    processIntro: "See how valet parking moves from vehicle drop-off through key handoff to vehicle return.",
    aboutIntro: `${COMPANY_NAME} provides professional valet parking for events and venues around Saint George, Utah.`,
    isPlaceholderBranding: false,
  },
  services: [
    { id: "00000000-0000-4000-8000-000000000010", slug: "restaurants", name: "Restaurants", description: "Valet support for restaurant guest arrivals.", sortOrder: 10 },
    { id: "00000000-0000-4000-8000-000000000020", slug: "hotels-and-resorts", name: "Hotels and resorts", description: "Valet support for hotel and resort arrivals.", sortOrder: 20 },
    { id: "00000000-0000-4000-8000-000000000030", slug: "weddings", name: "Weddings", description: "Valet support for wedding guest arrivals.", sortOrder: 30 },
    { id: "00000000-0000-4000-8000-000000000040", slug: "private-events", name: "Private events", description: "Valet support for private-event guest arrivals.", sortOrder: 40 },
    { id: "00000000-0000-4000-8000-000000000050", slug: "corporate-events", name: "Corporate events", description: "Valet support for corporate-event guest arrivals.", sortOrder: 50 },
    { id: "00000000-0000-4000-8000-000000000060", slug: "medical-offices", name: "Medical offices", description: "Valet support for medical-office arrivals.", sortOrder: 60 },
    { id: "00000000-0000-4000-8000-000000000070", slug: "nightlife-and-entertainment", name: "Nightlife and entertainment venues", description: "Valet support for nightlife and entertainment arrivals.", sortOrder: 70 },
    { id: "00000000-0000-4000-8000-000000000080", slug: "recurring-commercial", name: "Recurring commercial valet", description: "Recurring valet support for commercial locations.", sortOrder: 80 },
  ],
  processSteps: [
    { title: "Vehicle drop-off", description: "Share the event, venue, guest volume, and parking details.", sortOrder: 10 },
    { title: "Key handoff", description: "Confirm the handoff details needed before valet parking begins.", sortOrder: 20 },
    { title: "Vehicle return", description: "Plan how guest vehicles return at the end of the visit or event.", sortOrder: 30 },
  ],
  faqs: [
    { question: "How do I get in touch?", answer: `Call, email, or send a message on the contact page. ${COMPANY_NAME} prepares quotes after that conversation.`, sortOrder: 10 },
    { question: "What should I share about parking?", answer: "Include what you know about onsite, offsite, or unknown parking arrangements so we can plan staff and route logistics.", sortOrder: 20 },
    { question: "Where can I find insurance or license details?", answer: `${COMPANY_NAME} maintains comprehensive commercial general liability and garagekeepers insurance. Certificates of insurance with venue named as additional insured are available upon booking.`, sortOrder: 30 },
    { question: "How does tipping work?", answer: "Tipping can be handled directly by event guests, or hosts may arrange an all-inclusive gratuity so service is completely complimentary for attendees.", sortOrder: 40 },
    { question: "How are keys handled?", answer: "Vehicle keys are tagged immediately with a serialized claim ticket and stored in a secure, lockable key podium monitored by our lead attendant.", sortOrder: 50 },
    { question: "What event size can I request?", answer: `Share your expected vehicle and guest counts so ${COMPANY_NAME} can discuss your event needs. We accommodate everything from intimate dinner parties to multi-hundred-vehicle galas.`, sortOrder: 60 },
    { question: "What is the cancellation policy?", answer: "Cancellations made at least 72 hours prior to your event date receive a full deposit refund. We work with hosts to accommodate weather-related rescheduling whenever possible.", sortOrder: 70 },
    { question: "How is liability handled?", answer: "Attendants perform a documented pre-park visual intake. In the rare event of an incident, we complete an on-site report before vehicle departure and coordinate directly through our carrier.", sortOrder: 80 },
  ],
  serviceAreas: [
    { name: "Saint George, Utah", description: "Red rock communities around Saint George and nearby venue locations.", isPrimary: true, sortOrder: 10 },
  ],
  proof: { status: "hidden" },
};
