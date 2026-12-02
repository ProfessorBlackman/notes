# Integrating a website with Kasa

How to put a Kasa AI agent on an external website (for example, a charity or organisation site) so visitors can chat with it. Written for testing against a **local** Kasa instance; the same steps apply to a deployed one with the URLs swapped (see [Going to production](#going-to-production)).

There are two ways to integrate. Pick one before you start:

| | **A. Website widget** | **B. REST API** |
|---|---|---|
| What you get | A ready-made chat bubble and panel, dropped onto the page with one `<script>` tag | Raw request/response JSON. You build the chat UI yourself |
| Code on your site | One HTML tag | A small backend endpoint plus your own frontend |
| Auth | None (anonymous; the agent id is enough) | An **Agent Access** API key, which must stay on your server |
| Can call it from the browser? | Yes (CORS is open on `/widget/v1/*`) | **No.** `/api/v1/*` sends no CORS headers, and the key must not be exposed |
| Best for | Getting a working chat on the site quickly | A chat UI that matches your site's design, or using the agent from your backend (forms, emails) |

If you just want visitors chatting with the agent, use **A**. Use **B** when you need full control over the UI or want to call the agent from server-side code.

---

## 1. Prerequisites (both options)

### 1.1 Run Kasa locally

From the Kasa repo root:

```bash
./infrastructure/scripts/dev.sh
```

This starts:

| Service         | URL                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Kasa API        | `http://127.0.0.1:8000` (interactive docs at `/docs`)                                                                    |
| Kasa dashboard  | `http://127.0.0.1:3000` (Next.js picks the next free port, e.g. `3001`, if 3000 is taken. Check the `apps/web` log line) |
| Widget bundle   | `http://127.0.0.1:4173/dist/embed.js`                                                                                    |
| Supabase Studio | `http://127.0.0.1:54323`                                                                                                 |

`apps/api/.env` needs at least `GEMINI_API_KEY` (embeddings and the default model) and `CREDENTIALS_ENCRYPTION_KEY`; see `apps/api/.env.example`. Without a seeded model registry the agent can't reply. `dev.sh` seeds it on startup and prints a warning if that fails.

### 1.2 Create and prepare the agent

In the dashboard:

1. **Create an agent** (**Agents → New agent**). Give it a name, choose a model, and write a system prompt describing who it speaks for and what it should and shouldn't do. For an organisation's website that typically means: answer questions about the organisation, its work, how to donate, volunteer or visit; be warm and concise; don't invent facts; point people to a contact email or phone number for anything it can't answer.
2. **Add knowledge** (agent → **Knowledge** tab). Paste text, upload PDFs, or add a website URL (one page per source; multi-page crawling isn't supported yet). The agent answers from this content, so include the facts you want it to use: about/mission, programmes, donation methods, visiting rules, contact details, FAQs.
3. **Test it** in the agent's builder/test panel until the answers are right. Draft agents can be tested here without publishing.
4. **Publish** the agent. Neither the widget nor API-key access works for unpublished agents.
5. **Connect the channel** (agent → **Channels** tab):
   - Option A: connect **Website widget**.
   - Option B: connect **REST API**.

   Publishing does **not** connect any channel automatically. A published agent with no matching channel connected returns `404 Agent not found`.

6. **Copy the agent id** (a UUID) from the agent's page URL or settings. Both options need it.

---

## 2. Option A: Website widget

### 2.1 Embed it

Add this before `</body>` on every page that should show the chat:

```html
<script
  src="http://127.0.0.1:4173/dist/embed.js"
  data-agent-id="YOUR-AGENT-UUID"
  data-position="bottom-right"
  data-color="#0369a1"
  data-theme="auto"
  async
></script>
```

| Attribute | Required | Values |
|---|---|---|
| `data-agent-id` | yes | The agent's UUID |
| `data-position` | no | `bottom-right` (default) or `bottom-left` |
| `data-color` | no | Any CSS colour, used for the launcher and accents |
| `data-theme` | no | `light`, `dark` or `auto` (default; follows the visitor's OS setting) |
| `data-welcome-message` | no | Overrides the agent's configured welcome message |

That's the whole integration. The widget:

- renders inside its own Shadow DOM, so your site's CSS can't break it and its CSS can't leak into your site;
- remembers each visitor in `localStorage`, so a returning visitor continues the same conversation and sees their earlier messages after a reload;
- renders markdown replies, and (for Complex Builder agents) buttons, carousels, forms, ratings and media.

### 2.2 Notes

- **The API address is baked into `embed.js` at build time** (`VITE_API_BASE_URL` in `apps/widget/.env.local`, default `http://127.0.0.1:8000`). There's no attribute for it. If Kasa's API moves, rebuild the widget (`pnpm build` in `apps/widget`).
- **Your site can run on any origin/port** while testing; `/widget/v1/*` allows all origins.
- **The widget doesn't load on a phone or another machine** when it points at `127.0.0.1`. That address only works on the machine running Kasa. To test from another device, rebuild the widget with `VITE_API_BASE_URL` set to your machine's LAN address (e.g. `http://192.168.x.x:8000`) and serve `embed.js` from that address too, or deploy Kasa.
- To reset a test visitor, clear the site's `localStorage` (or use the "Clear visitor identity & transcript" button on Kasa's widget test page at `http://127.0.0.1:4173/`).

---

## 3. Option B: REST API

### 3.1 Create an Agent Access key

Dashboard → **API Keys** → **New API key**:

- **Type: Agent Access**, with the agent selected. This key can **only** send messages to that one agent.
- An **Operational** key **cannot** send messages to any agent (it's for management endpoints), so it gets `404` from the messages endpoint.

Copy the key when it's shown (it starts with `kasa_`). It's displayed once only. Revoke and recreate it if lost.

Store it as a server-side secret, e.g. in your site's backend `.env`:

```bash
KASA_API_URL=http://127.0.0.1:8000
KASA_AGENT_ID=your-agent-uuid
KASA_API_KEY=kasa_...
```

> **Never put the key in browser JavaScript, HTML, or a public repo.** Anyone holding it can send unlimited messages to your agent at your model-usage cost. Kasa's `/api/v1/*` also deliberately sends no CORS headers, so browser calls fail anyway. Always call it from your backend.

### 3.2 Send a message

```
POST {KASA_API_URL}/api/v1/agents/{agent_id}/messages
X-API-Key: kasa_...
Content-Type: application/json
```

Request body:

```json
{
  "customer_identifier": "visitor-3f9c2a",
  "message": "How can I donate to the home?"
}
```

| Field | Type | Notes |
|---|---|---|
| `customer_identifier` | string, required | Your stable id for the person chatting. **The same identifier continues the same conversation**, so the agent sees earlier turns. Use a fresh value to start a new conversation. See [3.4](#34-choosing-customer_identifier) |
| `message` | string, required | The visitor's text |
| `quick_action_id` | string, optional | Complex Builder agents only: jump straight to the flow node bound to that quick action |

Try it with curl:

```bash
curl -s -X POST "$KASA_API_URL/api/v1/agents/$KASA_AGENT_ID/messages" \
  -H "X-API-Key: $KASA_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"customer_identifier": "test-visitor-1", "message": "Hello! What do you do?"}'
```

### 3.3 The response

`200 OK`:

```json
{
  "conversation_id": "6f1d0c3e-...",
  "message": "We care for ... You can donate by ...",
  "tokens": 412,
  "latency_ms": 1830.5,
  "interactive": null,
  "attachments": null,
  "typing_ms": null,
  "conversation_ended": null
}
```

| Field | Meaning |
|---|---|
| `conversation_id` | Kasa's id for this conversation (also visible in the dashboard's Conversations tab). Stays the same while you reuse `customer_identifier` |
| `message` | The reply. **Markdown** (bold, lists, links), so render it as markdown or strip it |
| `tokens`, `latency_ms` | Usage and timing, for logging |
| `interactive`, `attachments`, `typing_ms`, `conversation_ended` | Only set by **Complex Builder** (workflow) agents; always `null` for Simple agents. See [3.6](#36-complex-builder-agents) |

### 3.4 Choosing `customer_identifier`

- **Anonymous website visitors:** generate a random id per visitor (e.g. `crypto.randomUUID()`), keep it in a cookie or `localStorage`, and send it to your backend with each message. That gives each visitor one continuous conversation.
- **Logged-in users:** a stable internal user id works well. Avoid raw emails or phone numbers; prefix or hash them if needed.
- It's an identifier, **not a secret**. Anyone who knows it can post into that conversation, and there's no anonymous endpoint to read history back. Don't use anything guessable if that matters, and don't rely on it for authentication.

### 3.5 Example: a backend proxy

Your frontend calls **your** backend, and your backend calls Kasa with the key. A minimal version in Node 18+ (built-in `fetch`) with Express:

```js
// server.js
import express from "express";

const app = express();
app.use(express.json());

const { KASA_API_URL, KASA_AGENT_ID, KASA_API_KEY } = process.env;

app.post("/api/chat", async (req, res) => {
  const { visitorId, message } = req.body ?? {};
  if (typeof visitorId !== "string" || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "visitorId and message are required" });
  }
  if (message.length > 2000) {
    return res.status(400).json({ error: "Message too long" });
  }

  try {
    const kasa = await fetch(`${KASA_API_URL}/api/v1/agents/${KASA_AGENT_ID}/messages`, {
      method: "POST",
      headers: { "X-API-Key": KASA_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ customer_identifier: visitorId, message }),
      signal: AbortSignal.timeout(30_000),
    });
    const data = await kasa.json();

    if (!kasa.ok) {
      // Log the details; show visitors something friendly.
      console.error("Kasa error", kasa.status, data?.error ?? data);
      return res.status(502).json({ error: "The assistant is unavailable right now. Please try again shortly." });
    }
    return res.json({ reply: data.message, conversationId: data.conversation_id });
  } catch (err) {
    console.error("Kasa request failed", err);
    return res.status(502).json({ error: "The assistant is unavailable right now. Please try again shortly." });
  }
});

app.listen(3005);
```

The same logic fits a Next.js route handler, a serverless function, PHP, Django, etc.: read the secret from the environment, forward `customer_identifier` + `message`, return `message`.

Browser side:

```js
function visitorId() {
  let id = localStorage.getItem("chat-visitor-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("chat-visitor-id", id);
  }
  return id;
}

async function sendChat(message) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitorId: visitorId(), message }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data.reply; // markdown
}
```

Because Kasa has **no rate limiting yet**, put basic limits in your proxy (per IP or per visitor id, plus a message-length cap like the one above) before exposing it publicly.

### 3.6 Complex Builder agents

If the agent was built in **Complex** (workflow) mode, a response can also carry:

- `interactive`: the flow is waiting for a choice or input. For Quick Reply / List / Carousel it looks like `{"type": "...", "options": [{"id", "label", "subtitle"?, "image_url"?, "button_label"?}]}`. Render the options as buttons and send the chosen option's `label` back as the next `message`. Rating, Ask Question, Form and File Upload nodes have their own shapes (see `docs/DEVIATIONS.md`, Workflow Builder Phase 5).
- `attachments`: `[{"type": "image" | "pdf" | "audio" | "video", "url", "caption"}]`. Display them alongside the text.
- `typing_ms`: optionally show a typing indicator this long before revealing the reply.
- `conversation_ended`: the flow reached an End node. Disable the input for now. The next message from the same `customer_identifier` restarts the flow.

For a plain Q&A assistant, a **Simple** agent avoids all of this.

---

## 4. Errors

Errors from Kasa use this shape:

```json
{ "error": { "message": "Agent not found", "category": "not_found" } }
```

Failures that happen while the agent is running also include `"trace_id"`. Quote it when debugging (it's searchable in Kasa's logs/Sentry).

| Status | Category | Usual cause | Fix |
|---|---|---|---|
| `401` | `authentication` | `X-API-Key` missing, mistyped, or revoked | Check the header name and the key value |
| `404` | `not_found` | **Any** access problem: wrong agent id; Operational key instead of Agent Access; key bound to a different agent; agent not published; matching channel not connected | Walk through [1.2](#12-create-and-prepare-the-agent) and [3.1](#31-create-an-agent-access-key). Kasa deliberately doesn't say which, so agent ids can't be probed |
| `400` | `validation` | Request rejected by the agent pipeline | Read `error.message` |
| `422` | (none) | Malformed body, e.g. missing `customer_identifier` or `message`. FastAPI's own format: `{"detail": [...]}` | Fix the JSON body |
| `502` | `provider` / `execution` | The AI model provider failed (bad or exhausted vendor key, retired model, provider outage) | Check Kasa's API logs and the model registry; retry later |
| `500` | `runtime` / `unknown` | Unexpected Kasa error | Check Kasa's API logs using the `trace_id` |

---

## 5. Troubleshooting checklist

- [ ] Kasa API is up: `curl http://127.0.0.1:8000/docs` returns 200.
- [ ] The agent is **Published**.
- [ ] The right channel is **connected**: *Website widget* for Option A, *REST API* for Option B.
- [ ] Option B: the key is **Agent Access**, bound to **this** agent, and sent as `X-API-Key`.
- [ ] Option B: the call comes from your **server**, not the browser (a browser call shows a CORS error).
- [ ] Option A: the `src` URL actually serves `embed.js` (open it in a browser tab), and the browser console shows no `[Kasa widget]` errors.
- [ ] Replies fail with `502`: the model registry has a working vendor key (`dev.sh` prints whether seeding succeeded; re-run `infrastructure/scripts/seed_model_registry.py` from `apps/api` after changing keys).
- [ ] Conversations appear in the dashboard under the agent's **Conversations** tab, which is useful for checking what the agent actually received and replied.

---

## Going to production

Kasa has no live deployment yet. `docs/DEPLOYMENT.md` covers deploying `apps/api`, `apps/web` and `apps/widget`. Once deployed:

- Replace `http://127.0.0.1:8000` with the public API URL (Option B's `KASA_API_URL`; Option A's `VITE_API_BASE_URL`, then rebuild the widget).
- Replace the widget `src` with the deployed `embed.js` URL.
- Create a new Agent Access key in the production dashboard; local keys don't carry over.
- Keep the proxy's rate limits in place (see [3.5](#35-example-a-backend-proxy)).

## Known limitations

- No rate limiting on either channel yet.
- `customer_identifier` is client-supplied and not a secret (see [3.4](#34-choosing-customer_identifier)).
- No API for an API key to read a conversation's history; keep your own transcript client-side if you need one (the widget does this).
- Website knowledge sources ingest a single URL each, not a whole site.
