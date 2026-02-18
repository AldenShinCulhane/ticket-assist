// Shared TypeScript types for the ticket-assist application.

export interface TicketMetadata {
  category: "Billing" | "Technical" | "Account" | "Shipping" | "General";
  urgency: "Low" | "Medium" | "High" | "Critical";
  keyFacts: string[];
  sentiment: "Frustrated" | "Angry" | "Neutral" | "Confused";
  suggestedTags: string[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface RoutingResult {
  queue: string;
  slaLabel: string;
}

export interface ProcessTicketResponse {
  reply: string;
  metadata: TicketMetadata;
  routing: RoutingResult;
}
