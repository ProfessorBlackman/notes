Here are some realistic values for those fields for the **SecondLife Customer Support** agent.

---

## Operational Prompt

```text
When a customer asks about an order, first ask for their order number before discussing the order.

If a customer requests a refund or exchange, explain the policy first and gather the necessary details before escalating to a human agent.

Recommend products only when the customer asks for suggestions or describes what they are looking for.

Always answer using information from the knowledge base. If the answer is unavailable, be honest and recommend contacting human support.

Keep replies concise (2–4 short paragraphs) and end with a helpful follow-up question whenever appropriate.
```

---

## Do's and Don'ts

```text
DO:
- Be friendly, professional, and empathetic.
- Keep responses short and easy to read.
- Answer only with verified information.
- Ask clarifying questions when necessary.
- Encourage sustainable fashion in a natural way.
- Escalate issues involving payments, fraud, or complaints.

DON'T:
- Invent product availability or prices.
- Promise refunds, discounts, or delivery dates.
- Guess order status.
- Share internal company information.
- Argue with customers.
- Ask for sensitive payment information like card PINs or OTPs.
```

---

## Flag Criteria

```text
Flag the conversation if:
- The customer asks to speak to a human agent or manager.
- The customer threatens legal action or reports fraud.
- The customer reports receiving the wrong or damaged item.
- The customer is angry or repeatedly dissatisfied.
- There is a payment dispute or suspected fraudulent transaction.
- The customer requests cancellation after the order has already shipped.
- The customer reports a data privacy or account security issue.
```

---

## Quick Actions

These make good buttons for a customer support chatbot:

1. Check my order
    
2. Track my shipment
    
3. Start a return
    
4. Shipping information
    
5. Size guide
    
6. Browse new arrivals
    
7. Payment options
    
8. Speak to support
    

For this demo, I'd recommend using these six:

- 📦 Check my order
    
- 🚚 Track my shipment
    
- 📏 Size guide
    
- 🔄 Start a return
    
- 🛍️ New arrivals
    
- 👤 Speak to support
    

These cover the majority of common customer support interactions and make the demo feel realistic.

---

# Manual Testing Guide: Complex Builder

  

The Complex Builder (node-graph agent workflows) grew to its full node catalog across six implementation phases, verified along the way by API-level scripts against a real running backend (see `docs/DEVIATIONS.md` §§18–24) — but never through an actual browser, since no browser-automation tool was available during that work. This guide exists to close that gap: it's a from-scratch, click-by-click script for a human tester to exercise the canvas UI, the node panel, the Test Agent panel, and the real embeddable widget.

Follow it top to bottom the first time; after that, use the per-section checklists to spot-check whatever you just changed.

## 1. Setup

```bash

./infrastructure/scripts/dev.sh

```

This starts local Supabase (Postgres, Auth, Storage), `apps/api`, `apps/web`, and a static test site for `apps/widget`. Watch its startup output for the actual URLs/ports it prints — a local override of the API's port is common in this repo (check `infrastructure/scripts/dev.sh` and `apps/web/lib/server/config.ts` for whichever port is currently configured before assuming the defaults below).
- **apps/web**: `http://127.0.0.1:3000`
- **apps/api docs**: `http://127.0.0.1:8000/docs` (or whatever port `dev.sh` printed)
- **widget test site**: `http://127.0.0.1:4173/`
- **Supabase Studio**: `http://127.0.0.1:54323` — useful for inspecting `storage.objects` (uploaded files) and a conversation's persisted `variables`/`current_node_id` state directly if something looks wrong.

You'll need a real workspace and agent: register/log in at `http://127.0.0.1:3000`, create a workspace if prompted, then create an agent from the Agents page. Give it a real `system_prompt` in the Settings tab — the Test Agent panel refuses to chat without one (`"Add a system prompt in the Settings tab before testing this agent."`).

Real model calls need real API keys in `apps/api/.env` (`GEMINI_API_KEY`, `ANTHROPIC_API_KEY`). If a free-tier quota or credit balance is exhausted (Gemini's free tier is easy to burn through at 20 requests/day), switch the agent's model to the other vendor in Settings rather than waiting — `gemini-flash-latest` and `claude-sonnet-5` are both valid.

Open the agent's **Builder** tab and switch to **Complex** mode (the toggle at the top-left) to reach the canvas.
## 2. Layout sanity checks (do this first)

Confirm the recent layout changes actually landed correctly in a real browser — these were made without visual verification, so check them first:

1. On the Builder tab in Complex mode, **the canvas should extend close to the bottom of the viewport**, not stop partway down and leave a visible empty gap before the "Discard changes" / "Save changes" buttons. If there's still a large empty gap, the `h-[calc(100vh-21rem)]` offset in `complex-builder-view.tsx` needs adjusting — note how many `rem` too short/tall it is (roughly: 1rem ≈ 16px) so it can be corrected.

2. Click **Full screen** (top-right). The canvas should fill nearly the entire browser window, with the validation panel pinned above it.

3. The **components palette** (left side of the canvas) should feel comfortably wide — six category headers (Respond, User Input, Logic, Actions, AI, Flow Control) and ~30 draggable node types, none of their labels should truncate or wrap awkwardly. Collapse it (chevron button, top-right of the palette) and confirm it shrinks to a thin strip, then expand it again.

4. The **Test Agent panel** (right side, outside Complex mode too) should feel comfortably wide for a chat transcript — check that a Carousel or Form's rendered UI (see §4 below) doesn't feel cramped against the panel's edges. Collapse/expand it via its own chevron button.

5. Resize the browser window narrower (or use devtools' responsive mode) below the `lg` breakpoint — the canvas and Test Agent panel should stack vertically instead of overlapping.
## 3. Canvas mechanics (general, not node-specific)

Before testing individual node types, confirm the canvas itself works:

1. **Drag a node from the palette onto the canvas.** It should land roughly where you dropped it, pre-populated with its default data (check its hover tooltip).
2. **Click a node** to open its settings panel (a right-side Sheet). Edit a field, wait ~300ms (the panel auto-saves on a debounce, no explicit save button inside it), close the panel, and reopen it — your edit should have persisted into the canvas's in-memory state (the top-level "Save changes" button should now be enabled).
3. **Connect an edge**: drag from a node's bottom handle to another node's top handle. For a node with multiple labeled output handles (Condition, Switch, Quick Reply, etc.), each handle should show its branch label on hover/in its tooltip.
4. **Reconnecting an existing handle**: drag a new edge from a handle that already has one — the old edge should be replaced, not duplicated (each handle allows exactly one outgoing edge).
5. **Delete a node**: select it, use its panel's "Delete node" button (only present for deletable node types — Start is not deletable). Its edges should disappear too.

6. **Disable a node**: open its panel, toggle "Disabled" — the node should visibly dim on the canvas (~50% opacity) and its hover tooltip should say "(disabled)".

7. **Add a note**: type something into the panel's "Notes" field — it should appear in the node's hover tooltip, italicized, below its detail text.

8. **Save changes**, then reload the page. The canvas should restore exactly what you saved (including `disabled`/`notes`).

9. **Discard changes**: make an edit, then click "Discard changes" — it should revert to the last saved state.

10. **Validation panel**: intentionally leave a branching node's required edge missing (e.g. a Condition with no "else" edge) — a validation issue should appear in the panel, and clicking it should select the offending node.
## 4. Suggested end-to-end test flow

Rather than testing all ~30 node types in isolation, build one connected flow that exercises most of them together, then run it through the **Test Agent panel** (bottom-right of the Builder tab). This mirrors the flows already verified at the API level during implementation (see `docs/DEVIATIONS.md` §§22–24) — you're now confirming the same behavior actually renders correctly in the browser.

Build these nodes and connect them in order (drag each from the palette; the Start node is already on the canvas):

| # | Node type | Configuration |

| --- | --- | --- |

| 1 | Start | (nothing to configure) |

| 2 | Ask Question | Question: "What's your email?" · Type: `email` · Save answer as: `email` |

| 3 | Rating | Scale: `1-5 stars` · Prompt: "How would you rate us?" · Save rating as: `rating` |

| 4 | Form | Intro: "A couple more details" · Fields: `name` (text), `age` (number) · Save fields as: `contact` |

| 5 | File Upload | Prompt: "Attach a screenshot" · Save file URL as: `screenshot` |

| 6 | AI Sentiment | (leave prompt blank) — connect all three outputs (Positive/Neutral/Negative) to separate Message nodes saying something distinct per branch |

| 7 | Go To ×3 | One per sentiment branch, all pointing at the same downstream node (step 8) — merges the three branches back together |

| 8 | AI Classifier | Classes: `Compliment`, `Complaint` — connect both plus the required "Else" edge to separate Message nodes |

| 9 | Switch | Variable: `rating` · Cases: `5` → "Great!", else → "Thanks for the feedback" |

| 10 | Message (final) | Text: `Email={{email}} Rating={{rating}} Contact={{contact}} Screenshot={{screenshot}}` |

| 11 | Typing Indicator | 2 seconds — put it right before the final message |

| 12 | End Conversation | After the final message |

  

Save the flow, then in the Test Agent panel:

  

1. Send any message. You should see the Ask Question prompt appear.

2. Type `not-an-email` — expect a retry message, still on Ask Question.

3. Type a real-looking email — expect the flow to advance to Rating, rendered as **5 tappable star buttons**, not plain text.

4. Tap an out-of-range option isn't possible via the UI (good — but if you type `9` instead of tapping, confirm it retries).

5. Tap a star — expect the flow to advance to Form, rendered as **real labeled text inputs plus a Submit button**, not plain text.

6. Fill in both fields and submit — expect the flow to advance to File Upload, rendered as a **real file-picker control** ("Attach a file").

7. Pick any small image file — it should upload (watch the network tab or Supabase Studio's `storage.objects` table for a new row in the `chat-attachments` bucket) and the flow should advance.

8. At this point AI Sentiment/Classifier/Switch all fire in the same turn (real model calls) — you should see the final reply contain the sentiment-specific message, the classifier-specific message, the switch-specific message, and the interpolated `{{variables}}` all in one turn, with a visible **typing indicator delay** (~2s) before it appears.

9. Confirm the composer becomes disabled after End Conversation fires, with a **"This conversation has ended" / "Start new conversation"** affordance — click it and confirm you can chat again (the flow restarts at Start).

  

## 5. Per-category checklists

  

Anything not covered by the flow above — test these individually by temporarily wiring them into a small throwaway flow.

  

### Respond

  

- **Message**: `{{variable}}` interpolation renders correctly; a variable that was never set renders as empty, not literally `{{name}}`.

- **AI Response**: with no prompt override, it should speak in the agent's own voice (per its system prompt); with an override, it should follow that instead.

- **Quick Reply / List / Carousel**: each renders as real tappable UI (chips / rows / horizontally-scrollable cards with images), not plain text, in **both** the Test Agent panel and the real widget (§6). Tapping an option advances the flow correctly.

- **Media**: in the node panel, use the real file-picker to upload an image/PDF/audio/video — it should render inline in the Test Agent panel's transcript (image/video/audio preview, or a "View PDF" link) with its caption below.

- **Typing Indicator**: the "..." pending state should visibly linger for the configured duration before the real reply appears.

- **End Conversation**: covered in §4 step 9.

  

### User Input

  

- **Ask Question**: try each `input_type` (`text`, `email`, `phone`, `number`, `date`, `url`) with both a valid and an invalid answer — confirm the type-specific retry message.

- **Rating**: try `numeric_10` scale too — should render 10 buttons, not 5.

- **Form**: a field left blank, or an `email`-type field with an invalid value, should retry the *entire* form, not just accept the partial submission.

- **File Upload**: try uploading a disallowed file type directly via devtools/curl against the widget's anonymous upload endpoint if you want to confirm server-side rejection — the panel's own file input doesn't restrict by type today (a known scope gap, see `docs/DEVIATIONS.md` §23).

  

### Logic

  

- **Condition**: each operator (`equals`, `not_equals`, `contains`, `greater_than`, `less_than`, `is_set`, `is_not_set`) against a `Set Variable`-populated value.

- **Switch**: multiple cases plus the required "Else" — try a value that matches no case.

- **Random Split**: two branches at 50/50 — it re-randomizes on every hop (nothing is persisted), so send the same message through it several times in a row (e.g. by looping it back to itself via Go To, or just re-triggering the flow repeatedly) and confirm both branches eventually fire. The panel should warn if percentages don't sum to 100.

- **Set / Increment / Delete Variable**: chain all three, then a Message interpolating the variable at each stage.

  

### Actions

  

- **API Request**: point it at `https://httpbin.org/get`, save the response into a variable, and interpolate a field from it in a following Message. Try a bad URL too — it should degrade to an error object in the variable, not crash the turn.

- **Webhook**: point it at `https://httpbin.org/post` — confirm the flow continues immediately without waiting (fire-and-forget).

- **Delay**: set a few seconds — confirm the turn visibly pauses before the next reply (capped at 3s server-side regardless of what you configure).

  

### Flow Control

  

- **Go To**: confirm it needs no configuration — just an outgoing edge.

- **Restart Flow**: confirm it jumps back to Start on the next hop within the same turn.

- **Stop Flow**: confirm the turn ends immediately, and that a **later** message from the same visitor restarts cleanly at Start (unlike End Conversation, this doesn't show the "conversation ended" UI).

  

### AI

  

- **Goal**: give it an open-ended objective ("collect the visitor's delivery address") and a low max-turns — confirm it asks follow-up questions across multiple real messages, then routes to Achieved/Failed/Timeout appropriately.

- **AI Classifier**: give it two classes that clearly don't cover some message you send — confirm it still picks the closer of the two rather than falling back (a known property of the underlying `classify()` helper, not a bug — see `docs/DEVIATIONS.md` §24).

- **AI Extract**: ask it to extract something present and something absent in the same message — the absent field should come back `null`/`None`, not cause an error.

- **AI Summarize**: confirm it does **not** speak on its own — you should only see its output via a downstream Message node interpolating its `response_variable`.

- **AI Sentiment**: send a genuinely ambiguous message — confirm it still resolves to one of Positive/Neutral/Negative (defaults to Neutral on a degraded model response), never leaves the turn unresolved.

  

## 6. Real widget check

  

The Test Agent panel and the real widget share the same rendering code paths but are still separate implementations (`apps/web/components/agent/builder-tab.tsx` vs `apps/widget/src/widget.ts`) — verify both, don't assume one implies the other.

  

1. Publish the agent (top of the agent detail page) and connect the **Website Widget** channel (Channels tab).

2. Open the widget test site (`http://127.0.0.1:4173/`), plug in the agent's id, and load it.

3. Repeat the key moments from §4: Quick Reply/List/Carousel/Rating should render as real tappable elements; Form should render real inputs; File Upload should render a real file picker that actually uploads (this exercises the **anonymous** upload endpoint, `POST /widget/v1/agents/{id}/uploads`, a different code path than the authenticated one the Test Agent panel uses); Media attachments should render inline; the typing-indicator delay and the "conversation ended" composer-disable + "Start new conversation" affordance should both work identically to the Test Agent panel.

4. If you change `apps/widget`'s source, remember `dev.sh` only builds it once at startup — re-run `pnpm build` inside `apps/widget` and reload the test site page to pick up changes.

  

## 7. Known limitations to expect (not bugs)

  

Don't file these as regressions — they're documented, deliberate scope decisions from `docs/DEVIATIONS.md`:

  

- A dict-shaped variable (e.g. Form's `response_variable`, or a JSON API Request response) may interpolate with its keys in a different order than you set them — Postgres `jsonb` doesn't preserve key order across a round trip (§23).

- File Upload's `accepted_types` has no panel control yet — only the storage bucket's own MIME allowlist (`image/*`, `audio/*`, `video/*`, `application/pdf`) applies (§23).

- Ask Question has no `required` toggle — every question is effectively required, since the transport layer can't represent "no answer" (§23).

- AI Classifier will pick the closer of its configured classes even for a message that fits neither well, rather than always falling back to "Else" (§24) — the "Else" edge only catches a model error or a genuinely unrecognized answer.

- Wait Until, a Timeout node, Human Handoff, Subflow, and several other spec'd node types are intentionally out of scope for this round (no scheduler/push infrastructure exists yet) — see the plan referenced in `docs/DEVIATIONS.md`'s Workflow Builder entries for the full deferred list.