// Workflows: High-level orchestrations that compose actions into end-to-end flows.
// Workflows call actions, never tools directly.
// Workflows handle sequencing, parallelism, and error recovery.
// See CLAUDE.md for architectural rules.

export { processTicket } from "./processTicket.ts";
