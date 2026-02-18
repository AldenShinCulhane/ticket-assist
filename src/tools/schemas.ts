// Tool: Zod schema for TicketMetadata — single source of truth.
// Used to: (1) validate LLM output at runtime, (2) generate JSON Schema for Claude's tool_use input_schema.

import { z, toJSONSchema } from "zod";

export const ticketMetadataSchema = z.object({
  category: z.enum(["Billing", "Technical", "Account", "Shipping", "General"]),
  urgency: z.enum(["Low", "Medium", "High", "Critical"]),
  keyFacts: z
    .array(z.string())
    .describe("Key facts extracted from the customer complaint"),
  sentiment: z.enum(["Frustrated", "Angry", "Neutral", "Confused"]),
  suggestedTags: z
    .array(z.string())
    .describe("Suggested tags for categorization"),
});

export type TicketMetadataFromSchema = z.infer<typeof ticketMetadataSchema>;

// Combined schema: reply draft + metadata in one tool call.
// Why: Claude (especially Haiku) may return ONLY a tool_use block without text.
// By including replyDraft in the tool schema, we guarantee both outputs in one call.
export const ticketResponseSchema = z.object({
  replyDraft: z
    .string()
    .describe(
      "Professional, empathetic reply to the customer addressing their issue and proposing next steps"
    ),
  category: ticketMetadataSchema.shape.category,
  urgency: ticketMetadataSchema.shape.urgency,
  keyFacts: ticketMetadataSchema.shape.keyFacts,
  sentiment: ticketMetadataSchema.shape.sentiment,
  suggestedTags: ticketMetadataSchema.shape.suggestedTags,
});

// JSON Schema for Claude tool_use input_schema
export const ticketResponseJsonSchema = toJSONSchema(ticketResponseSchema);

// Keep original metadata-only JSON schema for reference
export const ticketMetadataJsonSchema = toJSONSchema(ticketMetadataSchema);
