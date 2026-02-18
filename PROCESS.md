# Human + AI Collaboration Process

This documents how I built Ticket Assist using Claude Code as an AI pair programmer. The assignment evaluates thought process, technical decision-making, and how I work with AI — so this is the most important file in the repo.

## My Approach to Working with AI

I used Claude Code as an implementation partner, not an autopilot. My workflow:

1. **I set the constraints first.** Before any code was written, I defined the architecture rules in CLAUDE.md — three layers, strict separation, explicit rules for what each layer can and can't do. This gave the AI a framework to operate within. Without these constraints, AI-generated code tends to collapse everything into monolithic files with no separation of concerns.

2. **I evaluated every proposal against my constraints.** When Claude suggested an approach, I asked: does this fit the budget? Does it follow the architecture? Is it the simplest thing that works? Several times I pushed back or redirected.

3. **I owned the quality gates.** I decided when to test, what to test first, and when something was good enough to ship. The AI doesn't know my budget, my risk tolerance, or what the evaluator cares about — I do.

## Decision Log

Each row shows what was decided, who drove it, and my reasoning at the time.

| # | Decision | Who Drove It | My Reasoning |
|---|---|---|---|
| 1 | Three-layer architecture (workflows → actions → tools) | I defined this | I wrote the architecture rules in CLAUDE.md before asking the AI to write any code. I wanted strict separation: stateless tools at the bottom, single-purpose actions in the middle, orchestration on top. This prevents the coupling problems you get when LLM calls, business logic, and utilities are tangled together. **Without this constraint, Claude would have put the API call, validation, routing, and prompt all in one file.** |
| 2 | Tech stack: React + TS + Tailwind + Vite + Express | I chose this | The assignment spec suggested this stack. I chose Vite over CRA for build speed, Express over Next.js because we only need one API route (no SSR), and Tailwind v4 for rapid styling without custom CSS. |
| 3 | Single LLM call (reply + metadata together) | Claude proposed, I approved | Claude suggested one call returning both the reply and metadata vs. two separate calls. I approved because it aligned with my cost constraint — fewer calls means lower cost and simpler error handling. I also considered that two parallel calls would need coordination logic that adds complexity without clear benefit for a demo. |
| 4 | Claude tool_use for structured output | Claude proposed, I approved after evaluating | Claude proposed tool_use over JSON mode. I approved it specifically because of the Zod integration — one schema definition gives runtime validation, the JSON Schema for Claude's tool definition, and TypeScript types. That's three uses from one definition. JSON mode would have required separate validation logic. |
| 5 | Pivot from Sonnet to Haiku 4.5 | I initiated this | After seeing the cost breakdown ($3/$15 per MTok for Sonnet vs $1/$5 for Haiku), I questioned whether Sonnet was necessary. My reasoning: the tool schema constrains the output structure regardless of model, so the quality difference would mainly show in the reply draft — which is acceptable for a demo. I made it configurable via `CLAUDE_MODEL` env var as a safety net. **Claude's default was Sonnet. I overrode that choice.** |
| 6 | $5 budget constraint | I set this | I had $5 in API credits. Rather than treat this as a limitation, I used it as a design constraint that drove better decisions — single-call architecture, Haiku pricing, zero-cost testing first. Constraints force discipline. |
| 7 | Security: no secrets in git | I enforced this | When Claude was ready to make the first commit, I stopped it and asked to verify no API keys or secrets would be included. I required .gitignore coverage for .env files and inspected the staged files before approving the push. **This wasn't something the AI flagged — I caught it.** |
| 8 | tool_choice "auto" → "any" + combined schema | Claude proposed the fix, I evaluated it | During testing, we hit a real bug: Haiku with tool_choice "auto" returned only a tool_use block with no text reply. Claude proposed embedding the reply draft inside the tool schema and switching to tool_choice "any". I approved because: (a) it solved the problem in one call, not two, which preserved my cost constraint, and (b) it's actually more reliable since all output is in one structured block. **I rejected the idea of just retrying or switching to Sonnet — both would have been the lazy fix.** |
| 9 | Testing strategy: zero-cost first | I drove this | I insisted on running typecheck, build, server validation, and UI rendering tests before making a single paid API call. Only after every free check passed did I authorize 2 targeted LLM calls. Total test cost: ~$0.005. The AI would have started with an end-to-end test immediately — I sequenced it to minimize risk. |
| 10 | dotenv over Node --env-file | Claude proposed, I approved | We discovered tsx doesn't reliably forward Node's --env-file flag. Claude proposed adding dotenv. I approved: one dependency, zero config, solves the problem without fighting the toolchain. |

## Where I Pushed Back on the AI

These moments show the difference between directing AI and following it:

- **Model selection:** Claude defaulted to Sonnet. I asked for cost research, saw the numbers, and made the call to switch to Haiku. The AI wouldn't have optimized for cost on its own.
- **Commit safety:** Claude was ready to commit and push. I stopped it to verify no secrets were staged. AI doesn't think about operational security unless you tell it to.
- **Testing order:** Claude would have tested end-to-end immediately (costing API credits). I sequenced the tests to run all free checks first.
- **Bug response:** When tool_choice "auto" failed, the obvious fix was to retry or switch models. I evaluated the proposed schema restructure against my constraints instead of taking the easy path.

## What I Would Do Differently

- **Start with a failing test.** I tested manually via curl and the browser. With more time, I'd write unit tests for the deterministic routing (pure functions, trivially testable) and integration tests for the workflow.
- **Add streaming.** I deferred it to avoid complexity, but SSE would meaningfully improve the UX. The loading state feels slow on longer replies.
- **Smaller commits.** The git history shows a few large commits. In a real project, I'd commit after each layer — tools, then actions, then workflows, then UI — to show the build-up incrementally.

## What Worked Well

- **Architecture-first with AI.** CLAUDE.md acted as a contract. When the AI generated code, it followed my rules because the rules were explicit. This is the most important thing I learned: give AI structure before giving it tasks.
- **Constraints as a feature.** The $5 budget wasn't a limitation — it drove better decisions at every level. Cost-aware engineering is a skill, and working with AI makes it more important, not less.
- **Debugging together.** The tool_choice "auto" → "any" pivot is a real debugging story. I set up the test, we hit the error, Claude proposed a fix, I evaluated it against my constraints, and we shipped it. Neither of us could have done this as efficiently alone.
- **AI as an accelerator, not a replacement.** Claude wrote 730 lines of TypeScript across 21 files faster than I could. But it wouldn't have made the architecture, cost, security, or testing decisions I made. The value is in the combination.
