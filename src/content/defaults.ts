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
      "Welcome your guests and leave the parking to us. Our attendants park and return guest vehicles for weddings, private events, restaurants, and local venues.",
    servicesIntro: "Choose valet parking for a single event or recurring service at your business. Our attendants meet guests at the drop-off point, park their vehicles, and bring them back when requested.",
    processIntro: "With valet parking, guests leave their vehicle with an attendant, enjoy their visit, and request their vehicle when they are ready to leave.",
    aboutIntro: `${COMPANY_NAME} provides valet parking for weddings, private events, and local businesses in Saint George, Utah. Our attendants handle vehicle drop-off, parking, and return so you can focus on your guests.`,
    isPlaceholderBranding: false,
  },
  services: [
    { id: "00000000-0000-4000-8000-000000000010", slug: "restaurants", name: "Restaurants", description: "Let guests drop off their vehicle at your entrance while an attendant handles the parking. Arrange valet service for regular dining hours or your busiest evenings.", sortOrder: 10 },
    { id: "00000000-0000-4000-8000-000000000020", slug: "hotels-and-resorts", name: "Hotels and resorts", description: "Welcome guests at your property’s valet drop-off point. Our attendants park and retrieve vehicles during your scheduled service hours.", sortOrder: 20 },
    { id: "00000000-0000-4000-8000-000000000030", slug: "weddings", name: "Weddings", description: "Give your guests a convenient place to arrive. Our attendants park their vehicles during your wedding and return them when they’re ready to leave.", sortOrder: 30 },
    { id: "00000000-0000-4000-8000-000000000040", slug: "private-events", name: "Private events", description: "Host your celebration while we handle guest parking. Valet attendants park and return vehicles for gatherings at private homes and event venues.", sortOrder: 40 },
    { id: "00000000-0000-4000-8000-000000000050", slug: "corporate-events", name: "Corporate events", description: "Provide valet parking for company celebrations, meetings, and business events. Attendants handle vehicle drop-off and return during the service hours arranged for your event.", sortOrder: 50 },
    { id: "00000000-0000-4000-8000-000000000060", slug: "medical-offices", name: "Medical offices", description: "Give patients and visitors a vehicle drop-off option at your office entrance. Attendants park their vehicles and bring them back when requested.", sortOrder: 60 },
    { id: "00000000-0000-4000-8000-000000000070", slug: "nightlife-and-entertainment", name: "Nightlife and entertainment venues", description: "Offer valet parking for shows, performances, and busy nights at your venue. Schedule attendants around guest arrival times and the end of your event.", sortOrder: 70 },
    { id: "00000000-0000-4000-8000-000000000080", slug: "recurring-commercial", name: "Recurring commercial valet", description: "Arrange ongoing valet service for your business’s regular schedule. Share your preferred days, service hours, and expected vehicle count to request a quote.", sortOrder: 80 },
  ],
  processSteps: [
    { title: "Vehicle drop-off", description: "Pull up to the designated valet drop-off point. An attendant will meet you and explain where to collect your vehicle when you leave.", sortOrder: 10 },
    { title: "We park your vehicle", description: "Hand your keys to the attendant, who parks your vehicle in the arranged parking area while you enjoy your visit.", sortOrder: 20 },
    { title: "Vehicle return", description: "When you’re ready to leave, request your vehicle from an attendant. We’ll bring it to the designated pickup point.", sortOrder: 30 },
  ],
  faqs: [
    { question: "How do I request a quote?", answer: "Call, email, or use our contact form. Include your date, location, service hours, and estimated guest or vehicle count. We’ll follow up about availability and pricing.", sortOrder: 10 },
    { question: "Do I need to know where vehicles will be parked?", answer: "Tell us about any onsite or nearby parking available to your event. If you haven’t arranged parking yet, include that in your request so we can review the location with you before confirming service.", sortOrder: 20 },
    { question: "Where can I find insurance or license details?", answer: `Contact ${COMPANY_NAME} to discuss your venue's requirements and request current documentation before agreeing to service.`, sortOrder: 30 },
    { question: "How do guests collect their vehicles?", answer: "Guests request their vehicle from an attendant and collect it at the designated pickup point. We’ll confirm the drop-off and pickup locations with you before service.", sortOrder: 50 },
    { question: "What event size can I request?", answer: `Include both your expected guest count and estimated vehicle count in your request. ${COMPANY_NAME} will review those numbers alongside your venue and service hours before confirming availability.`, sortOrder: 60 },
    { question: "What is the cancellation policy?", answer: "Request the cancellation, deposit, and rescheduling terms with your quote and review them before agreeing to service.", sortOrder: 70 },
    { question: "Does submitting a request book my event?", answer: "No. Sending a request does not reserve your date. We’ll review your details and confirm availability, pricing, and service arrangements separately.", sortOrder: 80 },
  ],
  serviceAreas: [
    { name: "Saint George, Utah", description: "Valet parking for local events and businesses. Contact us to check availability at your location.", isPrimary: true, sortOrder: 10 },
  ],
  proof: { status: "hidden" },
};
