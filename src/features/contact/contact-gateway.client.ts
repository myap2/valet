import type { ContactGateway } from "./types";
export const unavailableContactGateway: ContactGateway = { async submit() { return { status: "unavailable", message: "Online contact submission is not connected yet. Your message was not sent or stored." }; } };
