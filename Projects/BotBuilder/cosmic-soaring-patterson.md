# Workflow Builder Expansion: 20 new node types + supporting infra

## Context

`docs/WORKFLOW_BUILDER.md` specifies a much larger palette for the Complex Builder than what exists today (Start, Message, AI Response, Quick Reply, List, Carousel, Condition, Set Variable, API Request, Delay — 10 types, executed by `GraphExecutionEngine`). The spec itself flags Message/AI Response/List/Carousel/Condition/Set Variable/API Request/Delay as "already exists," so this plan is additive, not a rewrite: ~20 new node types across Logic, Variables, AI, Actions, Flow Control, Timing, and User Input, plus a real outbound-credential store and (as a discovered prerequisite) actually rendering the interactive data the engine already produces.

Four decisions were confirmed with the user before this plan was finalized:
1. **Plan the whole spec now**, phased, not just a first slice.
2. **Defer the whole "real-time scheduling" category** (Wait Until, the Timing category's Timeout node, Human Handoff, and any wall-clock-triggered follow-up) — there is no job scheduler or push channel anywhere in this codebase today (confirmed absent by grep; the Delay node's own code comment already documents this gap), and building one is out of scope for this round.
3. **Prioritize the Goal node early**, despite it being the most architecturally novel item, per the spec's own framing of it as a signature differentiator.
4. **Build a real, retrievable, encrypted credential store now** for API Request/Webhook auth — today's "API Keys" feature only stores a one-way SHA-256 hash (verify-only, like a password) and cannot support "store a token, then replay it in an outbound header later."

## Judgment calls made in this plan (flag any you'd change)

1. **Goal's "Timeout" output means max-turns-exceeded, not wall-clock silence.** The spec's own config for Goal includes "Maximum Turns," so this reads as achievable without any scheduler — it's a per-message counter in `Session.state`, incremented like everything else the engine already tracks there. This keeps Goal entirely inside today's synchronous request/response model, consistent with judgment call/decision 2 above.
2. **`{{variable}}` interpolation already covers "Get Variable."** It already works in Message text, AI Response instructions, API Request url/headers/body, and Set Variable's expression mode (`packages/runtime/runtime/engine/graph/expressions.py`). A dedicated node that just outputs a variable's value would be redundant — skipped from this plan. Flag if there's a use case interpolation doesn't cover.
3. **"Rich Card" folds into Carousel, not a separate node type.** `carousel`'s existing per-card schema already has `image_url`, `title`, `subtitle`, `button_label` — everything Rich Card asks for. A single-card Carousel *is* a Rich Card. Not building a redundant type.
4. **Interactive rendering (real buttons/cards, not plain text) becomes an early phase, not a footnote.** The engine already produces an `interactive` payload (`ChatMessageResponse.interactive`, `apps/api/schemas.py`) for Quick Reply/List/Carousel, but neither `apps/widget` nor the Builder tab's own "Test Agent" preview panel render it — both are 100% plain-text today (confirmed by reading both). Half of this spec's new node types (Rating, Form, File Upload, Media, Typing Indicator, richer Carousel) are only real features if something actually renders them, so this has to land before those, not after.
5. **AI Classifier/Sentiment/Extract/Goal all lean on the same two small helpers**, not a per-provider structured-output API. `ModelProvider.generate()` (`packages/providers/providers/model/contracts.py`) is free-text-in/free-text-out with no JSON-mode or tool-forcing on either vendor implementation. Rather than extending that ABC per-vendor, two small prompt+parse helpers in `packages/runtime/runtime/engine/graph/ai_helpers.py` do the job, following the exact pattern `prompt_composition.py`'s existing `evaluate_flag()` already established (ask the model for an exact format, regex/JSON.loads it, one retry on parse failure, degrade gracefully): `classify(provider, text, labels, context) -> str | None` (used by Goal's completion check, AI Classifier, AI Sentiment) and `extract_json(provider, text, fields, context) -> dict` (used by AI Extract, and Goal's more detailed criteria evaluation if needed).
6. **File Upload's new anonymous endpoint gets size/type caps, not new rate-limiting infra.** The widget channel's authenticator already documents "no rate limiting yet (that's Phase 12 hardening)" as an accepted, existing gap for the whole anonymous channel. This plan matches that posture (bounded read + content-type allowlist, mirroring the existing PDF-upload endpoint's `MAX_PDF_SIZE_BYTES` pattern in `apps/api/routers/knowledge.py`) rather than trying to solve platform-wide rate limiting as a side effect of one node type.
7. **Credentials are workspace-scoped, referenced by id, never inlined in `Agent.flow`.** `Agent.flow` is returned via `GET /agents/{id}/flow` to any operational caller — not a safe place for a secret. A new `Credential` model (workspace-scoped, like `Agent`) stores a Fernet-encrypted value (key from a new `CREDENTIALS_ENCRYPTION_KEY` env var — no KMS exists in this stack, and building one is out of scope); API Request/Webhook node `data` holds a `credential_id`, resolved and decrypted server-side only at execution time.
8. **Random Split is the one explicitly non-deterministic node**, per the spec's own Implementation Guideline #6 ("deterministic except for Random Split and AI reasoning nodes") — flagged in its palette description so authors aren't surprised.
9. **Go To / Restart Flow rely on the existing `MAX_HOPS_PER_TURN = 25` cap for loop safety**, same as today's Condition-based loops — no new cycle detection. A misconfigured Go To loop burns hops and hits the existing generic fallback message, same failure mode that already exists.
10. **Deferred out of this plan entirely** (flag any you want pulled forward): Wait Until, the Timing category's Timeout node, Human Handoff, Tool ("Future Feature" in the spec itself), Subflow (no reusable-workflow precedent exists anywhere in this codebase — would need a new workspace-scoped table and its own design pass), the three-tier Conversation/Session/Temporary Variable Scope model (today's single Session-scoped variable bag stays as-is; note that "Session" already has a distinct, documented meaning in this codebase's glossary, which the spec's terminology would need to be reconciled with before adopting it literally), per-node Execution Logs/metrics (count/avg duration/last run/errors — would need new aggregate persistence beyond today's per-message `node_trace`), and everything in the spec's own "Future Components (Not MVP)" list.

## Phase 1 — Goal node + the `classify`/`extract_json` AI helpers

Prioritized first per the user's explicit instruction, and because it's the one node type needing new AI-reasoning infrastructure the rest of the plan reuses.

- New `packages/runtime/runtime/engine/graph/ai_helpers.py`: `classify()` and `extract_json()`, built on the existing `ModelProvider.generate()` contract, following `prompt_composition.py::evaluate_flag()`'s prompt-for-exact-format-then-parse precedent (never raises; returns `None`/`{}` on unparseable output so callers can degrade gracefully, matching `handle_api_request`'s "never break the turn" philosophy).
- New `goal` node type: `data = {description, completion_criteria, max_turns, response_variable?}`. Engine treats it as a new waiting-family member (alongside `WAITING_TYPES` in `graph_engine.py`) that can also "loop on itself": each incoming message while at a Goal node (a) generates the next follow-up question via the model if still in progress, (b) calls `classify()` with labels `["achieved", "failed", "in_progress"]` against the recent transcript + criteria, (c) increments a turn counter in `Session.state`, (d) routes to the `achieved`/`failed` edge immediately if classified as such, or to `timeout` once the turn counter exceeds `max_turns`, or continues waiting otherwise.
- Frontend: `node-defs.ts` gains a `goal` entry (new `"ai"` category) with `branchKey` covering its three fixed outputs (achieved/failed/timeout — not a variable-length list like other branch types, so `branchIds`/`branchLabel` need a small extension to support a fixed-handle node alongside the existing dynamic-array ones); `node-panel.tsx` gains a `case "goal":` field block (description, criteria, max turns, optional response variable).
- Schema/validation: add `"goal"` to the three per-type-string gates (`apps/web/lib/types.ts`'s `FlowNodeType`, `apps/api/schemas.py`'s `FlowNode.type` Literal, `packages/agents/agents/flow_validation.py`'s `NODE_TYPES`/`_BRANCH_KEY_BY_TYPE`) — this same three-place update repeats for every node type in every phase below and won't be re-stated per phase.

**Verification**: `packages/runtime` unit tests for `classify()`/`extract_json()` (well-formed response, malformed response degrades to `None`/`{}`, one retry consumed correctly) and for the Goal node's three-way routing + turn-counter timeout; a real-browser + real-model end-to-end check building a small "collect the visitor's email, keep asking until achieved or 3 turns" goal flow and running it through the Test Agent panel.

## Phase 2 — Interactive rendering foundation

Unlocks real value from Quick Reply/List/Carousel (which exist today but aren't tappable anywhere) and is a prerequisite for Phase 5's User Input nodes.

- Enrich the engine's `interactive` payload (`graph_engine.py`, currently `{"type": ..., "options": {id: label}}`) to carry what List/Carousel already model server-side but don't expose: item `subtitle`/`image_url`, card `button_label`. Widen `ChatMessageResponse.interactive` accordingly (still a loose `dict` — no schema explosion needed).
- `apps/widget/src/api.ts`: add `interactive` to `ChatMessageResult`. `apps/widget/src/widget.ts`: render real tappable buttons (Quick Reply), a real item list, and a real horizontally-scrollable card carousel (images via `<img>`, honoring the widget's existing small-bundle discipline — plain DOM, no new dependency) instead of dropping the field. Clicking an option sends it as the next message exactly like today's static `quick_actions` buttons already do (reuse that click-to-send wiring).
- `apps/web/components/agent/builder-tab.tsx`'s `TestPanel`: same rendering, reusing existing web UI primitives (`Button`, `Card`) instead of raw DOM, so builders can verify a flow's actual visitor experience without leaving the canvas.
- A small "typing…" indicator state in the same response contract (a boolean or duration hint), rendered in both surfaces — used by Phase 3's new Typing Indicator node and by Delay generally.

**Verification**: real-browser Playwright pass confirming a Quick Reply/List/Carousel node's options render as real clickable elements (not text) in both the Test Agent panel and a real published widget conversation, and that clicking one advances the flow correctly — this is the first time these existing node types will have been verified end-to-end as actually usable by a real visitor, not just data-shape-correct.

## Phase 3 — Credential store

Unblocks Phase 4's Webhook and enriches API Request's auth.

- New model (new `packages/credentials` domain, or a new module inside `packages/agents` if a whole new package feels like overkill for one table — lean toward a new small package, matching this codebase's existing one-package-per-domain convention): `Credential(id, workspace_id FK, name, type: Enum[bearer|api_key_header|basic|custom_header], encrypted_value, created_at)`. Value encrypted at rest via `cryptography.fernet.Fernet`, key from `CREDENTIALS_ENCRYPTION_KEY`.
- CRUD API (`GET/POST/DELETE /api/v1/credentials`, workspace-scoped like Agents) — plaintext value accepted once on create, never returned again (same "shown once" precedent as the existing API Keys feature), only `name`/`type`/`id` listed thereafter.
- Small new "Credentials" page (sibling to the existing API Keys page, `apps/web/app/(dashboard)/api-keys/`) — distinct from API Keys deliberately, since API Keys authenticate *inbound* callers to Kasa and Credentials authenticate Kasa's *outbound* calls to third parties; conflating them would be confusing.
- `api_request`'s schema gains an optional `credential_id`; new `webhook` node type (Phase 4) uses the same field. `handle_api_request`/new `handle_webhook` resolve + decrypt just-in-time and inject into the configured header — the decrypted value never enters `variables`, the trace, or any persisted response.

**Verification**: `packages/credentials` unit tests (round-trip encrypt/decrypt, plaintext never in `__repr__`/serialized output); an `apps/api` test creating a credential, wiring it into an API Request node, and confirming the outbound call actually carries the header — without the plaintext ever appearing in the `GET /agents/{id}/flow` response.

## Phase 4 — Mechanical Logic / Variables / Actions / Flow Control nodes

The bulk of the new count, all low architectural risk — each follows an existing pattern exactly.

- **`switch`**: multi-case + required default, reuses the `branchKey`/`hasElseHandle` pattern verbatim (cases array instead of Condition's rules array; each case is `{id, variable, value, label}`, matched via `expressions.py`'s existing equality logic).
- **`random_split`**: same `branchKey` array shape, each item `{id, label, percentage}`; save-time validation (`flow_validation.py`) gains a "percentages sum to 100" check; engine picks a branch via `random.choices` weighted by percentage (the one deliberately non-deterministic node, per judgment call 8).
- **`increment_variable`** / **`delete_variable`**: tiny new functions next to `apply_set_variable` in `graph/nodes.py`; trivial single-field panels.
- **`webhook`**: fire-and-forget variant of `handle_api_request` (reuses `fetch_with_ssrf_guard` from `packages/common/common/outbound_http.py` verbatim) — no response wait, no `response_variable`, optional `credential_id` from Phase 3.
- **`go_to`**: `data = {target_node_id}`; engine just overrides `current_node_id` directly (judgment call 9 — relies on the existing hop cap for safety, no new cycle detection).
- **`restart_flow`** / **`stop_flow`**: trivial engine branches — reset `current_node_id` to the flow's start node, or terminate the turn immediately (same "true terminal" path a node with no outgoing edges already takes today).
- **`typing_indicator`**: reuses Delay's seconds-cap pattern (1–15s per spec, engine still enforces its own ceiling) plus Phase 2's typing-indicator signal.
- **`end_conversation`**: an explicit terminal node that also sets a small "conversation ended" flag in the response so the widget can visibly disable its input box, distinct from today's implicit "no outgoing edge" terminal which doesn't communicate anything to the visitor.
- Shared node features, folded in here since they're nearly free: `disabled` (bool) and `notes` (string, builder-only) on `FlowNode` — `flow_validation.py` skips disabled nodes' outgoing-edge requirement at publish time; the canvas dims a disabled node and shows its note in the existing hover tooltip.
- New `"Flow Control"` and keep existing `"Logic"`/`"Actions"` palette categories; `switch`/`random_split`/`go_to`/`restart_flow`/`stop_flow`/`increment_variable`/`delete_variable` join `"logic"`, `webhook` joins `"actions"`, `typing_indicator`/`end_conversation` join `"respond"`.

**Verification**: `packages/agents` unit tests for the new validation rules (Random Split percentage sum, disabled-node exemption); `packages/runtime` unit tests per new handler; one real-browser canvas test per node type confirming it drags on, configures, saves, and round-trips; one real end-to-end conversation test chaining Switch → Increment Variable → Go To to confirm loop behavior hits the hop cap safely rather than hanging.

## Phase 5 — User Input nodes (the waiting-node family grows)

Depends on Phase 2's rendering foundation for real UI value.

- **`ask_question`**: generalizes today's fixed-option waiting mechanism to type-validated free text. `data = {question, input_type: text|email|phone|number|date|url, required, min_length?, max_length?, regex?, retry_message, response_variable}`. Extends `WAITING_TYPES`/the resume-matching logic in `graph_engine.py` with a validate-instead-of-match path; on invalid input, re-prompts with `retry_message` and stays at the same node (bounded by the existing hop cap, same as everything else).
- **`rating`**: waiting node, `data = {scale: stars|numeric_10, prompt, response_variable}`; widget/Test Panel render a real star-picker or 1–10 button row (Phase 2's rendering work extended one more step).
- **`form`**: waiting node collecting several fields in one exchange (`fields: [{key, label, type}]`, output as one object into `response_variable`); needs a real multi-input form UI in the widget (a bigger rendering lift than the single-control nodes above, scoped as its own item within this phase).
- **`file_upload`**: waiting node for a file. New anonymous-safe endpoint (`POST /widget/v1/conversations/{id}/upload` or similar), bounded read + content-type allowlist mirroring `MAX_PDF_SIZE_BYTES`'s pattern (judgment call 6 — no new rate-limiting infra), storing via the existing `StorageProvider` (already used for knowledge PDFs); resulting URL lands in `response_variable`.
- **`media`** (send, not receive): `data = {media_type: image|pdf|audio|video, media_url, caption}` — the file itself is uploaded once from the authenticated builder UI (reusing the existing upload pattern, not the new anonymous endpoint above), so this is lower-risk than File Upload.
- New `"input"` palette category for `ask_question`/`rating`/`form`/`file_upload`; `quick_reply` stays in `"respond"` (unchanged) to avoid unnecessary churn.

**Verification**: `packages/runtime` unit tests for Ask Question's per-type validation (email/phone/number/date/url regex, retry-on-invalid, resume-with-valid); an `apps/api` test for the new upload endpoint (oversized rejected, wrong content-type rejected, valid upload stored and URL returned); real-browser tests for each node's widget rendering (star tap, form submit, file picker) via the Test Agent panel.

## Phase 6 — Remaining AI nodes

Reuses Phase 1's `classify()`/`extract_json()` helpers — no new AI infrastructure.

- **`ai_classifier`**: `data = {prompt, classes: [{id, label}], fallback required}` — one output per class via the existing `branchKey` pattern + a required fallback edge (`classify()` returning `None` or an unrecognized label routes there). Spec's literal "Confidence Threshold" is scoped down to "did the model name one of the given classes at all" — no real calibrated confidence score is obtainable from either provider today, flagged here rather than silently ignored.
- **`ai_extract`**: `data = {fields: [{name, description}], response_variable}` — `extract_json()`, stored as one object (or spread into individual variables — leaning toward one object under `response_variable`, matching the spec's "Structured JSON... stored as variables" loosely and avoiding a proliferation of dynamically-named variables the canvas can't statically know about).
- **`ai_summarize`**: single `handle_ai_response`-style call with a fixed summarization instruction, output to `response_variable`.
- **`ai_sentiment`**: `classify()` with fixed labels `["positive", "neutral", "negative"]`, one output per label (fixed 3-handle node, same small `branchIds` extension as Goal from Phase 1).
- All four join the `"ai"` palette category alongside Goal.

**Verification**: `packages/runtime` unit tests per node (real model calls, not mocked, per this session's standing testing convention) confirming correct branch routing and variable storage; a real end-to-end conversation test chaining AI Sentiment → different Message nodes per branch.

## Explicitly out of scope for this plan (deferred, not silently dropped)

Wait Until, the Timing category's Timeout node, Human Handoff, Tool, Subflow, the three-tier Variable Scope model, per-node Execution Logs/metrics, and the spec's own "Future Components (Not MVP)" list (Database/SQL Query, Loop, Iterator, Parallel Execution, AI Planner, Multi-Agent Router, Memory Update, MCP Tool, Email/SMS/WhatsApp Sender, Calendar Scheduler, Stripe Payment, Retry Policy Node, Exception Handler, Custom Code Node). All of these either need infrastructure that doesn't exist yet (a scheduler, a push channel, a reusable-workflow data model) or were already marked "Future" in the spec itself.

### Critical files
- `packages/runtime/runtime/engine/graph_engine.py`, `graph/nodes.py`, `graph/expressions.py`, new `graph/ai_helpers.py`
- `packages/agents/agents/flow_validation.py` (the `NODE_TYPES`/`_BRANCH_KEY_BY_TYPE` gate, extended every phase)
- `apps/api/schemas.py` (`FlowNode.type` Literal, `ChatMessageResponse.interactive`), new `apps/api/routers/credentials.py`
- `apps/web/lib/types.ts` (`FlowNodeType` union), `components/agent/builder/lib/node-defs.ts`, `node-panel.tsx`, `nodes/flow-node-card.tsx` (small fixed-handle extension for Goal/AI Sentiment)
- `apps/web/components/agent/builder-tab.tsx` (`TestPanel` rendering), `apps/widget/src/widget.ts` + `api.ts`
- New `packages/credentials` (model, repository, service), new `apps/web/app/(dashboard)/credentials/`
- `packages/providers/providers/storage/` (reused, not modified, for File Upload/Media)
