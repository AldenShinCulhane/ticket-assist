// Tool: Anthropic SDK client factory.
// Server-only — never import from client code.
// SDK reads ANTHROPIC_API_KEY from process.env automatically.

import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    client = new Anthropic();
  }
  return client;
}
