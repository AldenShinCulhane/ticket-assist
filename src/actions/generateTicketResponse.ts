// Action: Generate a draft reply + structured ticket metadata from a conversation.
// This is the core LLM action. It owns its prompt template (per CLAUDE.md).
// Single API call: everything returned via one tool_use block (reply + metadata).
//
// Why tool_use for the reply too? Claude (especially Haiku) with tool_choice: "any"
// may return ONLY a tool_use block without a text block. By including replyDraft in
// the tool schema, we guarantee both outputs in every call — no second round-trip.

import type { ChatMessage, TicketMetadata } from "../types/index.ts";
import { getAnthropicClient } from "../tools/anthropicClient.ts";
import {
  ticketMetadataSchema,
  ticketResponseSchema,
  ticketResponseJsonSchema,
} from "../tools/schemas.ts";
import type Anthropic from "@anthropic-ai/sdk";

export interface GenerateTicketResult {
  reply: string;
  metadata: TicketMetadata;
}

// Prompt template — co-located with the action that uses it (CLAUDE.md rule).
const SYSTEM_PROMPT = `You are a senior customer support agent for a technology company.

When a customer sends a message, call the respond_and_classify tool with:
1. A professional, empathetic reply draft (replyDraft field) that addresses the customer directly, acknowledges their issue, and proposes next steps.
2. Accurate structured metadata extracted from the full conversation context.

Rules:
- For multi-turn conversations, update metadata based on ALL messages (new information may change category, urgency, etc.).
- Be concise but thorough. If the customer is frustrated, acknowledge that explicitly.
- Do NOT invent facts not present in the conversation.
- You MUST call the tool — it is your only way to respond.`;

// Model selection — Haiku 4.5 by default (3x cheaper than Sonnet, fast responses).
// Override via CLAUDE_MODEL env var for higher quality if needed.
const MODEL = process.env.CLAUDE_MODEL || "claude-haiku-4-5-20251001";

// Tool definition: combined reply + metadata schema guarantees both in one call.
const RESPOND_AND_CLASSIFY_TOOL: Anthropic.Messages.Tool = {
  name: "respond_and_classify",
  description:
    "Respond to the customer AND classify the ticket. Always call this tool with both a reply draft and metadata.",
  input_schema:
    ticketResponseJsonSchema as Anthropic.Messages.Tool.InputSchema,
};

export async function generateTicketResponse(
  messages: ChatMessage[]
): Promise<GenerateTicketResult> {
  const client = getAnthropicClient();

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    tools: [RESPOND_AND_CLASSIFY_TOOL],
    // "any" forces the model to call the tool — guarantees structured output.
    tool_choice: { type: "any" },
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  // Find the tool_use block — with tool_choice "any", there will always be one.
  let rawInput: unknown = null;
  for (const block of response.content) {
    if (block.type === "tool_use" && block.name === "respond_and_classify") {
      rawInput = block.input;
    }
  }

  if (!rawInput) {
    throw new Error(
      `LLM did not call respond_and_classify. Stop reason: ${response.stop_reason}`
    );
  }

  // Validate the combined response with Zod
  const parseResult = ticketResponseSchema.safeParse(rawInput);
  if (!parseResult.success) {
    throw new Error(
      `LLM returned invalid response: ${JSON.stringify(parseResult.error)}`
    );
  }

  const { replyDraft, ...metadataFields } = parseResult.data;

  if (!replyDraft.trim()) {
    throw new Error("LLM returned an empty reply draft.");
  }

  // Validate metadata separately to ensure type safety
  const metadataResult = ticketMetadataSchema.safeParse(metadataFields);
  if (!metadataResult.success) {
    throw new Error(
      `LLM returned invalid metadata: ${JSON.stringify(metadataResult.error)}`
    );
  }

  return {
    reply: replyDraft.trim(),
    metadata: metadataResult.data as TicketMetadata,
  };
}
