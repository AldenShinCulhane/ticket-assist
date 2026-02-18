// Workflow: End-to-end ticket processing.
// Orchestrates: LLM call (action) → deterministic routing (action).
// Handles error recovery — the only layer that knows the full picture.

import type { ChatMessage } from "../types/index.ts";
import type { ProcessTicketResponse } from "../types/index.ts";
import { generateTicketResponse } from "../actions/generateTicketResponse.ts";
import { routeTicket } from "../actions/routeTicket.ts";

export async function processTicket(
  messages: ChatMessage[]
): Promise<ProcessTicketResponse> {
  try {
    // Step 1: Call LLM action for reply draft + structured metadata
    const { reply, metadata } = await generateTicketResponse(messages);

    // Step 2: Deterministic routing from metadata (action wraps the pure tool)
    const routing = routeTicket(metadata.category, metadata.urgency);

    return { reply, metadata, routing };
  } catch (error) {
    // Re-throw with context for the server to format as user-friendly error
    const message =
      error instanceof Error ? error.message : "Unknown error processing ticket";
    throw new Error(`Ticket processing failed: ${message}`);
  }
}
