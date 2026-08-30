import type { QuoteGateway } from "./types";

export const unavailableQuoteGateway: QuoteGateway = {
  async submit() {
    return {
      status: "unavailable",
      message: "Online quote submission is not connected yet. Your request has not been sent or stored.",
    };
  },
};
