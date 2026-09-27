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
    homepageHeadline: "Professional valet parking in Saint George.",
    homepageBody:
      "Valet attendants park and return guest vehicles for weddings, private events, and local venues. Share your location and date to discuss availability and a quote.",
    servicesIntro: "Arrange valet parking for a single event or regular venue service. Start with the location, timing, and parking arrangements you need.",
    processIntro: "Valet parking begins with a clear place to drop off and collect each vehicle. Here’s what guests can expect from arrival to departure.",
    aboutIntro: `${COMPANY_NAME} provides professional valet parking for events and venues around Saint George, Utah.`,
    isPlaceholderBranding: false,
  },
  services: [
    { id: "00000000-0000-4000-8000-000000000010", slug: "restaurants", name: "Restaurants", description: "Discuss valet coverage for dining hours, busy evenings, and your restaurant’s available parking.", sortOrder: 10 },
    { id: "00000000-0000-4000-8000-000000000020", slug: "hotels-and-resorts", name: "Hotels and resorts", description: "Plan guest arrivals and vehicle retrieval around your property’s entrance and parking layout.", sortOrder: 20 },
    { id: "00000000-0000-4000-8000-000000000030", slug: "weddings", name: "Weddings", description: "Share your venue, guest count, and ceremony timing to discuss arrival and departure coverage.", sortOrder: 30 },
    { id: "00000000-0000-4000-8000-000000000040", slug: "private-events", name: "Private events", description: "Talk through parking and drop-off arrangements for celebrations at private homes or event venues.", sortOrder: 40 },
    { id: "00000000-0000-4000-8000-000000000050", slug: "corporate-events", name: "Corporate events", description: "Coordinate valet needs with your event schedule, expected vehicles, and venue access.", sortOrder: 50 },
    { id: "00000000-0000-4000-8000-000000000060", slug: "medical-offices", name: "Medical offices", description: "Discuss vehicle drop-off and retrieval for patients and visitors at your office entrance.", sortOrder: 60 },
    { id: "00000000-0000-4000-8000-000000000070", slug: "nightlife-and-entertainment", name: "Nightlife and entertainment venues", description: "Plan for concentrated arrivals and departures around performances, opening hours, and closing time.", sortOrder: 70 },
    { id: "00000000-0000-4000-8000-000000000080", slug: "recurring-commercial", name: "Recurring commercial valet", description: "Share the days, hours, and vehicle volume you expect to discuss an ongoing service arrangement.", sortOrder: 80 },
  ],
  processSteps: [
    { title: "Vehicle drop-off", description: "Guests arrive at the designated valet point and meet an attendant before leaving their vehicle.", sortOrder: 10 },
    { title: "Key handoff", description: "Guests hand their keys to an attendant and receive instructions for requesting their vehicle when they are ready to leave.", sortOrder: 20 },
    { title: "Vehicle return", description: "Guests request their vehicle and collect it at the agreed pickup point. Confirm the retrieval arrangements with us before your event.", sortOrder: 30 },
  ],
  faqs: [
    { question: "How do I get in touch?", answer: `Call, email, or send a message on the contact page. ${COMPANY_NAME} prepares quotes after that conversation.`, sortOrder: 10 },
    { question: "What should I share about parking?", answer: "Include what you know about onsite, offsite, or unknown parking arrangements so we can plan staff and route logistics.", sortOrder: 20 },
    { question: "Where can I find insurance or license details?", answer: `Contact ${COMPANY_NAME} to discuss your venue's requirements and request current documentation before agreeing to service.`, sortOrder: 30 },
    { question: "How does tipping work?", answer: "Ask about gratuity arrangements when discussing your event so the expectations for hosts and guests are clear before service.", sortOrder: 40 },
    { question: "How are keys handled?", answer: "Ask us to walk through the proposed key handoff and vehicle return arrangements for your venue.", sortOrder: 50 },
    { question: "What event size can I request?", answer: `Share your expected vehicle and guest counts so ${COMPANY_NAME} can confirm availability and discuss your event needs.`, sortOrder: 60 },
    { question: "What is the cancellation policy?", answer: "Request the cancellation, deposit, and rescheduling terms with your quote and review them before agreeing to service.", sortOrder: 70 },
    { question: "Does submitting a request book my event?", answer: "A request starts a conversation. Availability, pricing, and service arrangements must be confirmed separately.", sortOrder: 80 },
  ],
  serviceAreas: [
    { name: "Saint George, Utah", description: "Red rock communities around Saint George and nearby venue locations.", isPrimary: true, sortOrder: 10 },
  ],
  proof: { status: "hidden" },
};
