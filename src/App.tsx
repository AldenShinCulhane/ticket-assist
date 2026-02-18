import { useState } from "react";
import type {
  ChatMessage,
  TicketMetadata,
  RoutingResult,
} from "./types/index.ts";
import { ChatPane } from "./components/ChatPane.tsx";
import { TicketPanel } from "./components/TicketPanel.tsx";

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [metadata, setMetadata] = useState<TicketMetadata | null>(null);
  const [routing, setRouting] = useState<RoutingResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendMessage = async (content: string) => {
    // Add user message to conversation optimistically
    const userMessage: ChatMessage = { role: "user", content };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setError(null);

    try {
      // Send full conversation history — supports multi-turn (metadata updates as context grows)
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      if (!res.ok) {
        const errorData = await res
          .json()
          .catch(() => ({ error: "Request failed" }));
        throw new Error(errorData.error || `Server error: ${res.status}`);
      }

      const data = await res.json();

      // Add assistant reply to conversation
      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.reply,
      };
      setMessages([...updatedMessages, assistantMessage]);

      // Update ticket panel
      setMetadata(data.metadata);
      setRouting(data.routing);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-white">
      <ChatPane
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        error={error}
      />
      <TicketPanel metadata={metadata} routing={routing} messages={messages} />
    </div>
  );
}

export default App;
