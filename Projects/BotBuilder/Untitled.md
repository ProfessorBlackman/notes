 Full Agent Builder: Simple + Complex (node-based) views

 Context

 The Builder tab today is three plain-text fields (operational_prompt, dos_and_donts, flag_criteria) plus quick_actions — a deliberate placeholder ("the Builder tab's foundation ahead of the real flow-based builder," per the field's own docstring) standing in for the real feature: a Voiceflow/Botpress-style drag-and-drop node canvas. This was explicitly named as deferred future scope in docs/PRODUCT_EXPERIENCE_DECISIONS.md (the bot_page.png mockup's canvas/palette portion) and docs/PRD.md's MVP-exclusion list ("Workflow builder... the architecture should still anticipate these future capabilities"). Agent.quick_actions[].id was already kept stable specifically so "a future workflow could bind a path to it" (docs/DEVIATIONS.md §12) — this plan is that future arriving.

 The user wants two views, selectable per agent: Simple (what exists today, unchanged) and Complex (the new node canvas: Quick Reply, List, Carousel, Condition, Set Variable, API Request, Delay node types, per the docs' own named palette, plus a Start node and — per explicit decision below — an AI Response node). An agent runs in exactly one mode at a time (Agent.builder_mode); switching is reversible and non-destructive to the other mode's data.

 Two decisions were confirmed with the user before this plan was finalized:
 1. Include an AI Response node — flows can mix structured steps with an open-ended LLM reply, reusing the Simple mode's existing prompt-composition logic. Without this, any flow branch a visitor's free-text input doesn't match hits a dead end.
 2. Persist a per-turn execution trace (which nodes fired) — needed to debug real flows once they have more than a couple of branches; surfaced later in the Conversations tab (this plan persists it; the debug UI itself is out of scope for this plan, see "Explicitly out of scope").

is is a large feature. It's broken into five sequentially-buildable, independently-shippable phases below — each phase compiles, migrates, and is verifiable on its own, tching how every other feature in this session's history has landed (one focused commit per sub-feature, not one giant one).

dgment calls made in this plan (read first — flag any you'd change)

 flow is one JSON column on Agent, not a normalized nodes/edges table — matches this codebase's existing single-document-per-agent config precedent (quick_actions, Deployment.config, Workspace.settings); the graph is always read/written whole, never queried node-by-node in SQL.
 2. Execution trace is a new nullable JSON column on Message, not a new table — a trace belongs to exactly one assistant turn, written once at insert time (same as ken_usage/latency_ms today), so it doesn't violate "Messages are immutable."
 Flow-cursor state (current node, variables) lives in the existing Session.state JSON column — no new persistence layer. This surfaced a real, pre-existing gap: nothing day ever writes Session.state back to the database (ServicePersister.persist() only ever touches Message/Conversation, confirmed by reading the file). Phase 3 below xes this as a prerequisite, not an aside.
 3. A dispatcher ExecutionEngine (AgentModeExecutionEngine) replaces the hardcoded ModelExecutionEngine in apps/api/pipeline.py:build_pipeline(), branching on context.agent.builder_mode inside execute() — the agent isn't resolved until mid-pipeline, so branching can't happen at pipeline-construction time.
 Quick-action-to-node binding travels by id (quick_actions[].node_id), never by label text — matches the whole reason the id was kept stable, and requires widening atMessageRequest/the widget's send call with an optional quick_action_id.
  4. The canvas (React Flow / @xyflow/react) does not go through react-hook-form — a graph has no natural flat field-path to register against. Per-node property edits do get a small scoped RHF instance each (one per open panel), so per-field validation UX stays identical to every other tab; only graph topology (nodes/edges existing and connecting) bypasses RHF.
 5. Explicit Save button, not autosave — matches every other tab's convention, and autosave on a canvas would fire mid-drag/mid-connect, which is actively worse here than elsewhere.
 6. The SSRF guard for the new API Request node is extracted, not reimplemented — packages/knowledge/knowledge/ingestion/website.py's existing _assert_url_targets_a_public_host (confirmed present, used for website-knowledge ingestion) moves to a new shared packages/common/common/outbound_http.py, kept behaviorally identical for its existing caller, and reused by the API Request node with an added byte-size cap.
 7. Per-turn caps on the API Request node: max 3 calls and a 10s wall-clock budget per incoming message — a misconfigured/malicious flow triggered by an anonymous widget visitor must not become an unbounded outbound-request amplifier, independent of the SSRF guard itself.
 8. Delay is a bounded inline sleep (capped ~3s), not a real scheduled multi-message push — this is a synchronous request/response API with no websocket/queue infrastructure, so a "wait N seconds then message the visitor unprompted" Delay is not buildable here; the plan builds the honest, bounded version and documents the limitation in the node's own UI tooltip rather than faking the richer behavior.
 9. A per-message hop limit (25) stops the graph-walker from spinning forever on a Condition loop that never reaches a waiting/terminal node — an availability requirement, not a nice-to-have, since this runs on every anonymous visitor message.
 10. List and Carousel nodes have exactly one outgoing edge in this pass (no per-item branching) — flagged as a documented v1 simplification, not silently built as full branching, to keep scope bounded; upgrading to per-item branches later is additive (more handles), not a breaking change to the flow schema.

ase 1 — Data model, mode field, and API surface (no execution changes yet)

tablishes builder_mode end-to-end (toggle visible, persisted, round-trips) with the Complex view showing only a placeholder — validates the foundation before building e canvas or engine on top of it.
 packages/agents/agents/models.py:
 class AgentBuilderMode(StrEnum):
     SIMPLE = "simple"
     COMPLEX = "complex"
 Add to Agent: builder_mode: Mapped[AgentBuilderMode] = mapped_column(Enum(AgentBuilderMode, native_enum=False, name="agent_builder_mode"), default=AgentBuilderMode.SIMPLE, nullable=False) and flow: Mapped[dict] = mapped_column(JSONColumn, default=dict, nullable=False).

 quick_actions' existing QuickAction schema (apps/api/schemas.py) gains node_id: str | None = None — additive, JSON-internal, no migration needed, NULL-safe for every existing row.

 Migrations (chain off current head cd238d4eba8e, each with a docstring, each stripping the spurious users_id_fkey diff, each verified upgrade head / downgrade -1 / upgrade head against real Postgres):
 1. add_builder_mode_to_agents — server_default='simple' backfill, same pattern as cd238d4eba8e's own quick_actions backfill.
 2. add_flow_to_agents — server_default='{}'.

 Flow shape (nodes: [{id, type, position: {x,y}, data}], edges: [{id, source, target, sourceHandle?}]) — sourceHandle selects which branch/option/rule an edge comes from for multi-output node types (Quick Reply, List, Carousel, Condition — Condition's fallback branch is the literal handle "else"); absent for single-output types (Start, Message, AI Response, Set Variable, API Request, Delay).

 API (apps/api/schemas.py, apps/api/routers/agents.py, new apps/api/routers/flows.py):
 - AgentCreateRequest/AgentUpdateRequest/AgentResponse gain builder_mode (existing exclude_unset-based PATCH semantics need no changes). _agent_response() gets the two new field lines.
 - New FlowNode/FlowEdge/FlowRequest/FlowResponse schemas. New router: GET /api/v1/agents/{id}/flow, PUT /api/v1/agents/{id}/flow (full replace — a graph has no meaningful partial update), both via require_operational_caller + get_owned_agent. AgentService gains set_flow(agent, flow).
Save-time validation (raised as AgentValidationError → 400 on PUT /flow, mirrors publish_agent's existing translation): no duplicate node/edge ids, every edge's urce/target exists, at most one Start node, every sourceHandle matches a real branch/option id on its source node or is "else" on a Condition.
Publish-time validation (AgentService.publish(), Complex-mode branch, additive to the existing Simple-mode "system prompt required" check which becomes Simple-only): actly one Start node, every non-terminal node has ≥1 outgoing edge, every Condition has an "else" edge, every multi-branch waiting node either fully covers its options  has exactly one unhandled fallback edge, every quick_actions[].node_id references a real node, no non-Start node with zero incoming edges. Lives in new ckages/agents/agents/flow_validation.py (authoring-time config validation, not an execution concern — stays out of packages/runtime).

 Frontend (apps/web): Agent/CreateAgentInput/UpdateAgentInput gain builder_mode/flow; builder-tab.tsx gains a view-toggle.tsx (two <Link>s driving a ?view= query param, llowing agent-tabs.tsx's existing real-link convention — not local useState, so it survives reload/back-button) that renders either the existing form (moved verbatim to simple-builder-view.tsx) or a ComplexBuilderView placeholder ("Canvas coming in the next phase").

rification: packages/agents unit tests (default mode, flow default {}), a new apps/api/tests/test_builder_mode.py (create/update/round-trip builder_mode and an empty flow, save-time validation rejects a dangling edge), migration up/down/up, pnpm build + tsc --noEmit on apps/web, a real-browser check that the toggle persists and the placeholder renders.

ase 2 — The canvas editor (apps/web, no backend execution changes)
 Ships the actual node-graph editor. Agent.flow becomes genuinely editable; nothing yet executes it (Complex-mode agents still can't be messaged meaningfully — that's Phase 3).

 - Add @xyflow/react (React Flow v12; React 18/19-compatible, purpose-built for custom multi-handle nodes/edges, loaded via next/dynamic({ssr:false}) so it never inflates any other tab's bundle). No other DnD/canvas library exists in this repo today — confirmed by grep.
 - New apps/web/components/agent/builder/ tree: complex-builder-view.tsx (owns useNodesState/useEdgesState, save/discard, isDirty), flow-canvas.tsx (React Flow wrapper, drag-from-palette via onDrop, isValidConnection — reject self-loops, auto-replace an existing edge on the same source handle rather than allowing two), node-palette.tsx (9 draggable types, Start excluded — it's seeded, never manually added), node-panel.tsx (a right-side Sheet, not a modal or inline-expand — keeps the whole graph visible while editing one node, matching this app's existing Sheet component), validation-panel.tsx (non-blocking structural warnings from lib/flow-validation.ts), plus nodes/*.tsx (one small card component per type: icon + 1-line summary + typed handles) and panels/*.tsx (one scoped react-hook-form + zod schema per type — exact fields per type below), edges/labeled-edge.tsx (shows the source handle's human label on the edge itself), lib/{node-defs,seed-flow,flow-validation,flow-types}.ts.
 - Per-node-type fields (each a small zod schema in lib/node-defs.ts): Start (none, not deletable); Message (text, interpolatable); AI Response (optional prompt override, optional temperature override, optional response-variable name); Quick Reply (prompt + 2–8 options, each an output handle); List (title + 1–10 items, single output — no per-item branching, see judgment call 12); Carousel (same shape as List + optional per-card button label, single output); Condition (1–6 rules {variable, operator, value, label} + fixed non-removable "else" handle); Set Variable (name, regex-validated identifier; static value or opaque expression string); API Request (method, URL, headers list, optional body template, response-variable name, plus an inline note that requests are sanitized server-side — this panel does no client-side SSRF logic itself); Delay (seconds 1–300, capped server-side to 3s regardless of what's entered here — panel copy says so plainly).
 - Property-panel commits are debounced into the node's data on valid change (no separate inner "Apply" step — the outer Save button is the one commit point that matters); Save sends {builder_mode, flow: {nodes, edges}} in one PATCH, Discard resets to the last-saved agent.flow.
 - Brand-new/never-saved Complex agents seed from lib/seed-flow.ts: Start → AI Response, never a blank canvas.
 - Switching to Complex hides (not deletes) the Simple-mode Cards in the Builder tab — the underlying operational_prompt/dos_and_donts/flag_criteria data stays intact server-side for a clean revert, but showing now-inert text fields next to a canvas would wrongly imply they still drive behavior.
 - quick_actions[].node_id is edited from the existing Quick Actions field-array in the Simple-mode Card (a Select populated from agent.flow.nodes, shown only when builder_mode === "complex"), not from inside the canvas.

 Verification: tsc --noEmit + pnpm build; a real headless-browser pass — switch an agent to Complex, drag on a Quick Reply and a Condition node, connect them, edit both panels, Save, reload, confirm the graph persisted exactly; confirm Simple-mode Cards are hidden in Complex mode and the underlying text survives a mode round-trip.

 Phase 3 — GraphExecutionEngine and the session-state write-back fix

 Makes Complex-mode agents actually conversable. This is the core runtime work.

 Prerequisite fix (real, pre-existing gap): apps/api/runtime_persister.py's ServicePersister.persist() never writes Session.state back to the DB today — only ConversationService calls happen there. Add SessionRepository.get_by_id (mirrors get_latest_for_conversation) and SessionService.update_state(session_id, state) (full-value setattr, matching how every other JSON column in this codebase is always replaced wholesale, never mutated in place — quick_actions, settings, config), then have persist() call it whenever context.session is set. Harmless no-op for Simple-mode agents (writes back the same empty {} every turn).

 Shared prompt-composition module: move _compose_system_prompt/_evaluate_flag/_render_transcript/_parse_flag_response out of packages/runtime/runtime/engine/model_engine.py into a new packages/runtime/runtime/engine/prompt_composition.py (pure refactor, zero behavior change to Simple mode) — this is what "the AI Response node reuses the existing logic" concretely means; importing a private underscore function across modules would be the wrong shape.

 packages/runtime/runtime/engine/graph_engine.py — GraphExecutionEngine(model_provider), walking loop per incoming message:
 - Reads current_node_id/variables from a copy of context.session.state (never mutated in place — required for the Phase-3-fix write-back to actually take effect); fresh sessions start at the flow's Start node.
 - Resolves what an incoming message means against a waiting node (Quick Reply/List/Carousel — the only node types that pause): if quick_action_id is present and that action has a node_id binding, teleport straight there (ignoring current_node_id); else match the message text against the waiting node's option labels; on no match, follow that node's designated fallback edge (never a dead end — enforced as a publish-time rule in Phase 1).
 - Auto-advances through Message/AI Response/Condition/Set Variable/API Request/Delay/Start nodes, appending response text and evaluating branches, until hitting a waiting node (stop, respond, persist current_node_id) or a true terminal (stop, reset current_node_id to None so the next message restarts at Start).
 - Hard caps: MAX_HOPS_PER_TURN = 25 (judgment call 11), MAX_API_CALLS_PER_TURN = 3 + MAX_API_WALLCLOCK_SECONDS = 10.0 (judgment call 9, enforced independently of the hop cap).
 - Writes the ordered [{node_id, type, branch?}] trace into context.metadata["node_trace"]; ServicePersister picks it up and stores it on the newly-created assistant Message row (new nullable node_trace JSON column — third migration, add_node_trace_to_messages, no server_default, absent means "predates this feature," same convention as latency_ms).

 Dispatcher: packages/runtime/runtime/engine/dispatch_engine.py's AgentModeExecutionEngine(model_engine, graph_engine) — execute() branches on context.agent.builder_mode, delegates. apps/api/pipeline.py:build_pipeline() wires this in place of the hardcoded ModelExecutionEngine (both delegates constructed once inside the same function, same per-request-cheap-construction pattern already documented in that file's own docstring).

 ExecutableAgent (packages/runtime/runtime/contracts/agent_resolver.py) gains builder_mode, flow, and quick_actions (with node_id); apps/api/runtime_agent_resolver.py's ServiceAgentResolver passes them through — same one-line-per-field pattern as every other field there.

 Wire contract: ChatMessageRequest gains quick_action_id: str | None = None; both send_message/send_widget_message thread it into state. apps/widget/src/widget.ts's buildQuickActions() click handler sends {quick_action_id: action.id, message: action.label} — label still sent as message for the transcript, but the engine resolves the jump via id.

 Verification: packages/runtime unit tests for the graph-walker (auto-advance chain, wait-then-resume, condition branching, hop-limit termination, session write-back actually persisting across two sequential calls — this last one directly proves the Phase-3-fix works); a new apps/api/tests/test_graph_execution.py (real Postgres + real model) walking a small Start→QuickReply→Condition→Message flow end-to-end over two HTTP requests, confirming Session.state survives between them and node_trace lands on the assistant Message row.

 Phase 4 — API Request node security hardening + Delay

 Isolated because it's the one node type with a real security surface (arbitrary outbound HTTP triggered by anonymous, unauthenticated widget visitors).

 - Extract packages/knowledge/knowledge/ingestion/website.py's existing _assert_url_targets_a_public_host into a new, public packages/common/common/outbound_http.py::assert_url_targets_a_public_host (verbatim logic — confirmed present today, scoped to blocking private/link-local hosts and re-checked on every redirect hop) plus a new fetch_with_ssrf_guard(method, url, headers, json_body, timeout_seconds, max_response_bytes, max_redirects=5) that generalizes the ingester's manual-redirect-loop to arbitrary methods/bodies and adds a streaming byte-size cap (new — the ingester didn't need one, raw API responses have no existing cap). packages/knowledge's call site becomes a thin re-export, unchanged behavior, verified by its existing tests still passing.
 - API Request node handler (packages/runtime/runtime/engine/graph/nodes.py): timeout_seconds is clamped to min(author_value, 8.0, remaining_turn_budget) — never trusted as-authored. Any failure (SSRF-blocked, timeout, non-2xx, cap exceeded) writes {"error": true, "status": ...} into the response variable and continues via the node's default edge — never a 500, since a downed/misconfigured third-party integration must degrade gracefully, not break the whole turn.
 - Delay: await asyncio.sleep(min(node.seconds, 3.0)), documented in the Phase 2 panel copy as inline-blocking, not a real scheduled push (judgment call 10).

 Verification: unit tests against the extracted SSRF guard (private-IP URL rejected, redirect-to-private-IP rejected, oversized response truncated/rejected, real public URL succeeds) run in both packages/knowledge (unchanged behavior) and wherever the new node handler lives; an apps/api end-to-end test with a flow containing an API Request node hitting a real small public test endpoint (e.g. a local test server started by the test, not a third-party host) plus one hitting http://127.0.0.1/.../http://169.254.169.254/... to prove the block.

 Explicitly out of scope for this plan (flagged, not silently dropped)

 - The Conversations-tab execution-trace viewer UI — this plan persists node_trace (Phase 3) so it exists to build a viewer against later; the viewer itself is a separate, smaller follow-up.
 - Rich List/Carousel rendering in apps/widget — Phase 2/3 make these node types produce structured response data (quick_replies/list_items/carousel_cards alongside the plain message string, per the ChatMessageResponse widening implied above); actually rendering tappable cards in the <100KB, framework-free widget (vs. the richer apps/web Builder-tab TestPanel) is real, separate frontend work not designed here.
Per-item branching on List/Carousel (judgment call 12) and a real expression engine for Set Variable's "expression" value type (currently opaque, stored/interpolated as teral text) — both additive later without a flow-schema break.
A visual "Simple vs Complex" migration assistant (e.g. auto-generating a starter flow from existing operational_prompt/dos_and_donts text) — switching modes is manual;  auto-conversion is built.

itical files

 - packages/agents/agents/models.py, flow_validation.py (new), services/agent_service.py
apps/api/schemas.py, routers/agents.py, routers/flows.py (new), routers/messages.py, alembic/versions/ (3 new migrations)
packages/runtime/runtime/engine/graph_engine.py (new), dispatch_engine.py (new), prompt_composition.py (new, extracted), engine/graph/nodes.py (new)
packages/conversations/conversations/services/session_service.py, repositories/session_repository.py, apps/api/runtime_persister.py (the write-back fix)
packages/common/common/outbound_http.py (new, extracted SSRF guard), packages/knowledge/knowledge/ingestion/website.py (thin re-export)
 - apps/web/components/agent/builder-tab.tsx + new apps/web/components/agent/builder/ tree (canvas, palette, node/panel components, lib/)
 - apps/web/lib/{types,validation/agent}.ts, hooks/use-agents.ts
apps/widget/src/widget.ts, src/api.ts (quick_action_id on send)