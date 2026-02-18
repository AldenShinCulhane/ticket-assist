# Ticket Assist

A chat-based customer support tool that takes a customer complaint and produces a suggested reply draft plus structured ticket metadata — powered by Claude Haiku 4.5.

## Quick Start

```bash
git clone https://github.com/AldenShinCulhane/ticket-assist.git
cd ticket-assist
npm install
cp .env.example .env
# Add your Anthropic API key to .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — paste a complaint in the chat, get a reply draft + ticket metadata.

## How It Works

1. User pastes a customer complaint in the chat pane
2. Frontend sends the full conversation history to `POST /api/chat`
3. Express server calls the `processTicket` workflow:
   - `generateTicketResponse` action — single Claude API call returns both a reply draft and structured metadata via `tool_use`
   - `routeTicket` action — deterministic queue/SLA assignment derived from the metadata
4. Reply appears in the chat pane; metadata populates the ticket panel
5. Follow-up messages send full history — metadata updates as context grows

## Architecture

Three-layer separation of concerns:

```
src/workflows/    Orchestrations — composes actions into end-to-end flows
  processTicket.ts        generateTicketResponse → routeTicket → response

src/actions/      Business logic — single-purpose operations
  generateTicketResponse.ts   Claude API call (reply + metadata in one tool_use)
  routeTicket.ts              Wraps routing tool (architecture compliance)

src/tools/        Stateless utilities — no business knowledge
  schemas.ts                Zod schemas → JSON Schema → TypeScript types
  routingTable.ts           Deterministic queue/SLA maps
  formatMarkdown.ts         Export formatter (client-safe)
  anthropicClient.ts        Anthropic SDK singleton (server-only)
```

**Rules:** Tools have zero business logic. Actions call tools, never other actions. Workflows call actions, never tools directly. Each action that talks to the LLM owns its own prompt template.

## Key Technical Decisions

| Decision | Choice | Why |
|---|---|---|
| Single vs. dual LLM call | Single call, combined tool schema | Haiku sometimes omits text when calling tools. Embedding `replyDraft` in the tool schema guarantees both outputs every time. |
| Structured output | Claude `tool_use` + Zod | One schema definition: runtime validation, JSON Schema for Claude, TypeScript types. |
| Model | Haiku 4.5 (configurable) | 3x cheaper than Sonnet. Tool schema constrains output quality regardless of model. |
| tool_choice | `"any"` | Forces tool call — guarantees structured output in every response. |
| Routing | Deterministic (not LLM) | Queue and SLA derived from category + urgency via hardcoded maps. Predictable and testable. |
| State management | `useState` | Flat state, single component tree. No external store needed. |

Full rationale for all 10 decisions in [CLAUDE.md](CLAUDE.md). For the human+AI collaboration log and decision-making process, see [PROCESS.md](PROCESS.md).

## Tech Stack

React 19 + TypeScript + Tailwind CSS v4 + Vite 7 (frontend), Express 5 (backend), Claude Haiku 4.5 via `@anthropic-ai/sdk`, Zod 4 (schema validation)

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite + Express dev servers (concurrent) |
| `npm run build` | TypeScript check + Vite production build |
| `npm run typecheck` | TypeScript check only (`tsc --noEmit`) |
