import "dotenv/config";
import express from "express";
import cors from "cors";
import { processTicket } from "../workflows/processTicket.ts";
import type { ChatMessage } from "../types/index.ts";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body as { messages: ChatMessage[] };

    // Input validation — fail fast before hitting the LLM
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res
        .status(400)
        .json({ error: "Request must include a non-empty messages array." });
      return;
    }

    for (const msg of messages) {
      if (
        !msg.role ||
        !msg.content ||
        !["user", "assistant"].includes(msg.role)
      ) {
        res.status(400).json({
          error:
            "Each message must have a valid role ('user' | 'assistant') and content.",
        });
        return;
      }
    }

    const result = await processTicket(messages);
    res.json(result);
  } catch (error) {
    console.error("Error processing ticket:", error);

    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";

    // User-friendly error responses for common Anthropic API issues
    if (message.includes("authentication") || message.includes("API key")) {
      res.status(500).json({
        error: "AI service configuration error. Please check server setup.",
      });
      return;
    }
    if (message.includes("rate limit")) {
      res
        .status(429)
        .json({ error: "Too many requests. Please try again in a moment." });
      return;
    }

    res.status(500).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
