# Agent Instructions

## What Matters Most

This is a take-home assignment. The evaluators care about **thought process, technical decision-making, and how we work together as human + AI** — not production polish. That means:

- **Document the "why" ruthlessly.** Every meaningful choice should be captured in the decisions table below or in code comments. "I chose X over Y because Z" is more valuable than X being perfectly implemented.
- **Tradeoffs > perfection.** If you face a fork (e.g., one LLM call vs. two), pick one, document why, and note what you'd revisit with more time.
- **Keep it working and clear, not overengineered.** A clean demo that runs beats a half-finished production system.

---

## How to Operate

**1. Check before you create**
Before building anything, check `workflows/`, `actions/`, and `tools/`. Only create new modules when nothing exists for the task.

**2. Document as you build**
When you make a technical choice — update the decisions table below. When you hit a wall and change approach — document what failed and why. This trail of reasoning is part of the deliverable.

**3. Learn and adapt when things fail**
Read the full error, fix the module, retest. If it involves paid API calls, check with me before re-running. Add what you learned as code comments.

**4. Don't overwrite this file without asking.**

---

## Architecture: Workflows → Actions → Tools

The codebase follows a three-layer separation of concerns:

```
src/workflows/    → High-level orchestrations (multi-step sequences)
src/actions/      → Single-purpose business logic units
src/tools/        → Pure utility functions with no business logic
```

### `tools/`
Stateless, reusable utilities. No business knowledge — just capability.

**Rules:**
- Zero business logic. A tool doesn't know what a "ticket" or "reply draft" is.
- Pure inputs → outputs. No side effects, no state mutation.
- Independently testable.

### `actions/`
Single-purpose operations that combine tools with business logic.

**Rules:**
- One action = one job. If it does two things, split it.
- Actions call tools, never other actions (to avoid hidden coupling).
- Each action that talks to the LLM owns its own prompt template.

### `workflows/`
Orchestrations that compose multiple actions into end-to-end flows.

**Rules:**
- Workflows call actions, never tools directly.
- Workflows handle sequencing, parallelism, and error recovery.
- A workflow is the only layer that knows the full picture of a feature.

---

## Key Technical Decisions

Track every meaningful decision here. This is the interview cheat sheet.

| Decision | Options Considered | Choice | Why |
|---|---|---|---|
| Single vs. dual LLM call | One call returning both draft + metadata vs. two parallel calls | Single call returning text + tool_use block | Fewer API calls = lower latency, lower cost, simpler error handling. The text content is the draft reply; the tool_use block returns structured metadata. Revisit if streaming is added later. |
| Structured output method | Function calling / JSON mode / prompt-engineered schema | Claude tool_use (function calling) with Zod schema | tool_use guarantees structured JSON conforming to our schema. Zod gives runtime validation + TypeScript types from a single source of truth. JSON mode only guarantees valid JSON, not schema adherence. |
| Streaming | Stream reply draft while parsing metadata after | Skip initially | Adds UI complexity (partial rendering, handling tool_use block arriving after text chunks). A clean loading state is sufficient for the demo. Would add later for perceived latency — stream text via SSE while awaiting tool_use. |
| State management | useState / useReducer / zustand | *TBD — decide during UI build* | No need to commit yet. Will evaluate once component structure is clearer. |
| Ticket routing logic | Hardcoded rules vs. LLM-determined | Deterministic (hardcoded from category + urgency) | Assignment requires queue/SLA to be derived deterministically — keeps routing predictable, testable, and not dependent on LLM whims. |
| Backend approach | Express server / Next.js API routes / other | Express + Vite | Express proxies LLM calls (API key stays server-side). Vite serves the React frontend with HMR. `concurrently` runs both with one `npm run dev`. |
| Prompt template strategy | Co-located in actions / separate prompts folder / inline | Co-located in actions | CLAUDE.md says "each action that talks to the LLM owns its own prompt template." Prompt is visible right next to the code that calls it — no indirection. |

---

## Known Tradeoffs and Future Considerations

Document anything you'd do differently with more time:

- Skipped streaming for now — would add it to improve perceived latency on the reply draft. Would stream the text response via SSE while awaiting the tool_use block for metadata.
- No test framework yet — will add when the first testable unit (likely a tool or action) exists. Avoids configuring mocks for modules that don't exist.
- State management TBD — deferring until the UI component structure is clear to avoid premature abstraction.

---

## Bottom Line

Your job: follow the layered architecture, make smart decisions, and **document your reasoning as you go.** The code should work and be clear — but the thinking behind it matters more than the polish on top of it.
