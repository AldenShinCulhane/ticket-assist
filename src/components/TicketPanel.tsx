import type {
  TicketMetadata,
  RoutingResult,
  ChatMessage,
} from "../types/index.ts";
import { ExportButton } from "./ExportButton.tsx";

interface TicketPanelProps {
  metadata: TicketMetadata | null;
  routing: RoutingResult | null;
  messages: ChatMessage[];
}

const URGENCY_COLORS: Record<TicketMetadata["urgency"], string> = {
  Critical: "bg-red-600 text-white",
  High: "bg-orange-500 text-white",
  Medium: "bg-yellow-400 text-gray-900",
  Low: "bg-green-500 text-white",
};

export function TicketPanel({ metadata, routing, messages }: TicketPanelProps) {
  if (!metadata || !routing) {
    return (
      <div className="w-96 flex items-center justify-center border-l border-gray-200 bg-gray-50">
        <div className="text-center text-gray-400 p-8">
          <p className="text-lg font-medium">No ticket data</p>
          <p className="text-sm mt-1">
            Send a message to generate ticket metadata.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-96 border-l border-gray-200 bg-gray-50 overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Ticket Details</h2>
        <ExportButton metadata={metadata} routing={routing} messages={messages} />
      </div>

      <div className="p-4 space-y-4">
        {/* Category */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Category
          </label>
          <p className="text-sm font-medium mt-1">{metadata.category}</p>
        </div>

        {/* Urgency */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Urgency
          </label>
          <div className="mt-1">
            <span
              className={`inline-block px-2 py-1 rounded text-xs font-bold ${URGENCY_COLORS[metadata.urgency]}`}
            >
              {metadata.urgency}
            </span>
          </div>
        </div>

        {/* Sentiment */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Sentiment
          </label>
          <p className="text-sm mt-1">{metadata.sentiment}</p>
        </div>

        {/* Queue */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Assigned Queue
          </label>
          <p className="text-sm font-medium mt-1">{routing.queue}</p>
        </div>

        {/* SLA */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            SLA Target
          </label>
          <p className="text-sm font-medium mt-1">{routing.slaLabel}</p>
        </div>

        {/* Key Facts */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Key Facts
          </label>
          <ul className="mt-1 space-y-1">
            {metadata.keyFacts.map((fact, i) => (
              <li
                key={i}
                className="text-sm text-gray-700 flex items-start gap-2"
              >
                <span className="text-gray-400 mt-0.5 shrink-0">•</span>
                {fact}
              </li>
            ))}
          </ul>
        </div>

        {/* Tags */}
        <div>
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Suggested Tags
          </label>
          <div className="mt-1 flex flex-wrap gap-1">
            {metadata.suggestedTags.map((tag, i) => (
              <span
                key={i}
                className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
