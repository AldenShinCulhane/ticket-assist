// Tool: Deterministic routing from category + urgency.
// Pure function — no LLM involvement. Assignment requires this to be predictable and testable.

import type { TicketMetadata, RoutingResult } from "../types/index.ts";

const QUEUE_MAP: Record<TicketMetadata["category"], string> = {
  Billing: "Billing & Payments",
  Technical: "Technical Support",
  Account: "Account Management",
  Shipping: "Shipping & Logistics",
  General: "General Inquiries",
};

const SLA_MAP: Record<TicketMetadata["urgency"], string> = {
  Critical: "Respond within 1 hour",
  High: "Respond within 4 hours",
  Medium: "Respond within 24 hours",
  Low: "Respond within 72 hours",
};

export function getRouting(
  category: TicketMetadata["category"],
  urgency: TicketMetadata["urgency"]
): RoutingResult {
  return {
    queue: QUEUE_MAP[category],
    slaLabel: SLA_MAP[urgency],
  };
}
