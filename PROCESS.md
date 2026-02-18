# Human + AI Collaboration Process

This document captures how I worked with Claude Code (AI pair programmer) to build Ticket Assist. The goal isn't to show a polished product — it's to show how I think, make decisions, and direct AI as a tool.

## How I Used AI

I treated Claude Code as a junior engineer that I directed. I set the architecture, made the strategic decisions, and drove the priorities. Claude wrote the implementation code and proposed technical approaches that I evaluated and approved, rejected, or modified.

**My role:** Architecture, decision-making, cost strategy, quality gates, testing priorities
**AI's role:** Code generation, API research, implementation of my decisions

## Decision Log

| # | Decision | Proposed By | Decided By | My Reasoning |
|---|---|---|---|---|
| 1 | Three-layer architecture (workflows → actions → tools) | Me | Me | I defined this in CLAUDE.md before any code was written. I wanted strict separation of concerns — stateless tools at the bottom, single-purpose actions in the middle, orchestration on top. This makes each layer independently testable and prevents the kind of spaghetti you get when LLM calls, business logic, and utilities are mixed together. |
| 2 | Tech stack: React + TS + Tailwind + Vite + Express | Me | Me | The assignment spec suggested this stack. I chose Vite over CRA for speed, Express over Next.js to keep the backend simple (one API route, no SSR needed), and Tailwind v4 for rapid UI without writing custom CSS. |
| 3 | Single LLM call (reply + metadata together) | AI proposed | Me | Claude suggested one call returning both outputs vs. two parallel calls. I approved because fewer calls = lower cost and simpler error handling. With a $5 budget, every call matters. |
| 4 | Claude tool_use for structured output | AI proposed | Me | Claude proposed tool_use over JSON mode. I chose it because Zod becomes the single source of truth — one schema definition gives us runtime validation, the JSON Schema for Claude's input_schema, and TypeScript types. Three uses from one definition. JSON mode only guarantees valid JSON, not schema conformance. |
| 5 | Pivot from Sonnet to Haiku 4.5 | Me | Me | I initiated this after seeing cost projections. Sonnet is $3/$15 per MTok vs Haiku at $1/$5. For a demo where the tool schema constrains the output structure anyway, Haiku is sufficient. I made it configurable via `CLAUDE_MODEL` env var so I could upgrade if quality was an issue — it wasn't. |
| 6 | $5 budget strategy | Me | Me | I set a hard constraint: $5 total credits, minimize every call. This drove several downstream decisions — single-call architecture, Haiku pricing, testing non-LLM layers first, only 2 targeted API calls for the full test suite. |
| 7 | Security: .env + no secrets in git | Me | Me | I rejected the first commit attempt and insisted on verifying no API keys or secrets would be committed. Required .gitignore coverage for .env files and a manual check before any push. |
| 8 | tool_choice "auto" → "any" + combined schema | AI proposed fix | Me | During testing, we discovered Haiku returns ONLY a tool_use block without text when tool_choice is "auto". Claude proposed embedding the reply draft inside the tool schema itself. I approved because it solved the problem without adding a second API call — which would have violated my cost strategy. |
| 9 | Testing strategy: zero-cost tests first | Me | Me | I drove the priority: typecheck, build, server validation, and UI rendering checks BEFORE any paid API call. Only after everything else passed did I authorize 2 targeted LLM calls. Total test cost: ~$0.005. |
| 10 | dotenv over Node --env-file | AI proposed | Me | We discovered tsx doesn't reliably forward Node's --env-file flag. Claude proposed adding dotenv. I approved — one small dependency, zero config, solves the problem. Pragmatic fix over fighting the toolchain. |

## What I Would Do Differently

- **Start with a failing test, not a passing build.** I tested manually via curl and the browser. With more time, I'd write integration tests for the workflow and unit tests for the deterministic routing — these are pure functions that are trivially testable.
- **Add streaming earlier.** I deferred it to avoid complexity, but even a basic SSE implementation would have significantly improved the UX. The loading state feels slow on longer replies.
- **Smaller commits.** The git history shows two large commits. In a real project, I'd commit after each layer was complete — tools, then actions, then workflows, then UI. This would show the build-up more clearly.

## What Worked Well

- **Defining architecture before code.** CLAUDE.md acted as a contract between me and the AI. When Claude generated code, it followed my rules because the rules were explicit. Without this, the AI tends to put everything in one file.
- **Cost-driven decisions.** Setting a $5 budget forced disciplined choices at every level — model selection, call strategy, testing approach. These constraints made the decisions more interesting, not less.
- **Catching the tool_choice bug together.** The "auto" → "any" pivot is a real debugging story. I set up the test, we hit the error, Claude proposed a fix, I evaluated whether it fit the constraints (no extra cost), and we shipped it. That's how human+AI collaboration should work.
- **AI as an accelerator, not a replacement.** I couldn't have written 730 lines of TypeScript across 21 files this quickly on my own. But the AI also wouldn't have made the architecture, cost, or security decisions I made. The combination is what made it work.
