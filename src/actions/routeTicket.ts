// Action: Determine ticket routing from metadata.
// Thin wrapper around the getRouting tool — respects the architecture rule
// that workflows call actions, never tools directly.
// This is where business logic would accumulate (e.g., VIP overrides).

import type { TicketMetadata, RoutingResult } from "../types/index.ts";
import { getRouting } from "../tools/routingTable.ts";

export function routeTicket(
  category: TicketMetadata["category"],
  urgency: TicketMetadata["urgency"]
): RoutingResult {
  return getRouting(category, urgency);
}
