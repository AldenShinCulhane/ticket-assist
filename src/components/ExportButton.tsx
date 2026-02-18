import { useState } from "react";
import type {
  TicketMetadata,
  RoutingResult,
  ChatMessage,
} from "../types/index.ts";
// Import directly — not via barrel — to avoid pulling in Node-only tools (anthropicClient).
import { formatTicketMarkdown } from "../tools/formatMarkdown.ts";

interface ExportButtonProps {
  metadata: TicketMetadata;
  routing: RoutingResult;
  messages: ChatMessage[];
}

export function ExportButton({
  metadata,
  routing,
  messages,
}: ExportButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleExport = async () => {
    const markdown = formatTicketMarkdown({ metadata, routing, messages });
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Failed to copy to clipboard");
    }
  };

  return (
    <button
      onClick={handleExport}
      className="px-3 py-1.5 text-xs font-medium bg-gray-200 hover:bg-gray-300 rounded transition-colors"
    >
      {copied ? "Copied!" : "Export Markdown"}
    </button>
  );
}
