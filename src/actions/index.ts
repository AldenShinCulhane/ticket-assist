// Actions: Single-purpose business logic units.
// One action = one job. If it does two things, split it.
// Actions call tools, never other actions.
// Each action that talks to the LLM owns its own prompt template.
// See CLAUDE.md for architectural rules.

export {
  generateTicketResponse,
  type GenerateTicketResult,
} from "./generateTicketResponse.ts";
export { routeTicket } from "./routeTicket.ts";
