# Meta channel adapters: Messenger + Instagram DM (OAuth-based, Tech Provider track)

## Context

WhatsApp shipped as the first real channel adapter (`a4afd52`). The user has decided to prioritize completing Meta chat coverage — Messenger and Instagram DM — ahead of Phase 3 (Product Experience), with the explicit end goal of publishing Kasa and becoming a **Meta Tech Provider**: other businesses connect their own Facebook Page / Instagram Business account through Kasa, not just Kasa's own test accounts.

That goal has one major consequence already locked in (`docs/META_CHANNEL_ADAPTER_PLAN.md`, updated this session): unlike WhatsApp's v1 manual "paste your access token" shortcut, Messenger/Instagram must use real **Facebook Login for Business OAuth**, because Meta's App Review for `pages_messaging`/`instagram_manage_messages` at Advanced Access expects reviewers to walk through the actual customer-facing connect flow. The user confirmed: Meta Business Manager + Meta App already exist (Dev Mode), and the 24-hour messaging-window policy is deferred to a follow-up.

This plan is the concrete implementation design, informed by three research passes over the current codebase (not just the pre-existing planning doc, which had a few stale assumptions corrected below).
## Key facts from codebase research (corrections to the pre-existing plan doc)

- **No Alembic migration is needed at all.** `Channel` is `native_enum=False` → plain `VARCHAR`, no DB-level CHECK constraint. Adding `MESSENGER`/`INSTAGRAM` to `packages/common/common/enums.py`'s `Channel` class is a pure Python change.

- **`deployments.external_id`** and **`messages.provider_message_id`** already exist as generic, globally-unique nullable string columns (added in `e3a1c9f7b2d4_add_whatsapp_channel_columns.py` for WhatsApp) — Messenger/Instagram reuse them as-is. `external_id` = Page ID (Messenger) / IG Business Account ID (Instagram); `provider_message_id` = Messenger's `mid` / Instagram's message id.

- **The pipeline/runtime is already channel-agnostic.** `build_pipeline` (`apps/api/pipeline.py:27`) takes no channel param; `Runtime.execute`'s `state["channel"]` is read in exactly one place (`apps/api/runtime_conversation_resolver.py`) purely to scope `Conversation.find_or_create` — zero runtime changes needed for new channels.

- **Connect-endpoint dispatch is a simple `if/elif` in `connect_channel`** (`apps/api/routers/deployments.py:96-117`) keyed on `Channel`, with a single fixed `body: ConnectWhatsAppRequest | None` param. New channels need their own request schema and a widened body type (Pydantic union — FastAPI/Pydantic can discriminate since the schemas have different required fields).

- **No OAuth precedent anywhere in this repo** (frontend or backend) — no `FB.login`, no popup-based auth flow, no `NEXT_PUBLIC_`-exposed app ID yet. This is genuinely new infrastructure, not a pattern to copy. The closest precedent for a public, non-secret env var exposed via `NEXT_PUBLIC_` is `NEXT_PUBLIC_WIDGET_EMBED_URL` (`apps/web/components/agent/channels-tab.tsx:52`).

- Existing WhatsApp tests to mirror: `packages/providers/tests/test_whatsapp_adapter.py` (adapter unit tests), `apps/api/tests/test_whatsapp_connect_flow.py`, `apps/api/tests/test_whatsapp_webhook_router.py`.
## Design decisions for this build

1. **Single `MetaAdapter`** class (`platform: Literal["messenger", "instagram"]` constructor arg), not two adapters — Messenger and Instagram share the identical Graph API `/{id}/messages` endpoint and webhook signature scheme. (Confirms `META_CHANNEL_ADAPTER_PLAN.md` Decision 1.)

2. **No shared `signature.py` extraction.** `WhatsAppAdapter.verify_signature` is a 5-line HMAC check; each adapter in this codebase is deliberately self-contained ("pure translation only" per its own docstring). Duplicating those 5 lines in `MetaAdapter` is simpler and safer than refactoring WhatsApp's already-tested code to share a helper — not worth the abstraction.

3. **One `Credential` per `Deployment`, not shared across Messenger+Instagram.** The pre-existing plan doc suggested sharing one `Credential` referenced by both deployments' `config.credential_id` when a Page connects both channels. Rejected: sharing creates a credential-lifecycle bug class (disconnecting Messenger would delete the credential Instagram still needs). Mirroring `_connect_whatsapp` exactly — a fresh `Credential` per connect call — costs a little storage duplication (already encrypted) but avoids that whole bug class.

4. **Two-step OAuth flow**, since Page Access Tokens are sensitive and a user may manage many Pages:

- Step 1 — `POST /api/v1/agents/{agent_id}/channels/meta/oauth/exchange`, body `{user_access_token: str}` (short-lived token from the frontend's `FB.login()` popup). Backend exchanges it for a long-lived user token, calls `/me/accounts` to list Pages (each with its own already-long-lived Page Access Token), and for each Page calls `/{page_id}?fields=instagram_business_account` to detect a linked IG account. Returns `[{page_id, page_name, access_token, instagram_business_account_id: str | null}]` — this is transient, not persisted.

- Step 2 — the existing-shape connect endpoints, `POST /api/v1/agents/{agent_id}/channels/messenger` (`{page_id, access_token}`) and `POST /api/v1/agents/{agent_id}/channels/instagram` (`{page_id, ig_id, access_token}`), called after the frontend's Page picker step, doing the same Credential/Deployment wiring `_connect_whatsapp` does today.

- Passing the Page token through the browser between steps 1 and 2 is consistent with the existing trust model — WhatsApp's connect flow already has the user paste a raw access token into the browser.

1. **24-hour messaging window: unenforced in this pass**, per user decision — a send outside the window just fails at the Graph API level and gets logged, matching WhatsApp's blanket-exception-swallow behavior in the background task today.
## Implementation — backend first, then frontend

### 1. Data model

- `packages/common/common/enums.py`: add `MESSENGER = "messenger"`, `INSTAGRAM = "instagram"` to `Channel`. No migration.
### 2. Config — `apps/api/config.py` + `apps/api/.env.example`

Add, following the exact `os.environ.get(..., "")` "empty = disabled" convention already used for `WHATSAPP_APP_SECRET`/`WHATSAPP_VERIFY_TOKEN`:

- `META_VERIFY_TOKEN`, `FB_APP_ID`, `FB_APP_SECRET`, `FB_CONFIG_ID` (the Facebook Login for Business configuration ID from the Meta App Dashboard, needed by the frontend's `FB.login()` call).

### 3. Adapter — `packages/providers/providers/channel/meta_adapter.py`

Mirrors `whatsapp_adapter.py`'s shape:

- `InboundMetaMessage` frozen dataclass: `platform, recipient_account_id (page_id/ig_id), sender_id, provider_message_id, text: str | None, quick_reply_payload: str | None, timestamp`.

- `MetaAdapter(platform: Literal["messenger","instagram"], *, transport=None)`.

- `verify_signature` (staticmethod) — same HMAC-SHA256-over-`X-Hub-Signature-256` scheme as WhatsApp's.

- `parse_webhook_payload` (staticmethod) — branches on `payload["object"] in ("page", "instagram")`, walks `entry[].messaging[]`, extracts sender id, text, `quick_reply.payload` if present, dedupes-nothing (dedup happens at the router via `provider_message_id`), never raises on malformed input (same defensive style as WhatsApp's parser).

- `send_text_message(self, *, recipient_account_id: str, sender_id: str, text: str, access_token: str) -> None` — `POST https://graph.facebook.com/v21.0/{recipient_account_id}/messages`, same fresh-`httpx.AsyncClient`-per-call, 10s timeout pattern as WhatsApp. Raises `MetaAdapterError` (new, same shape as `WhatsAppAdapterError`) on non-2xx.

- `send_sender_action(self, *, recipient_account_id, sender_id, access_token, action: Literal["typing_on","typing_off","mark_seen"]) -> None` — net-new capability used by the background task.

- Register exports in `packages/providers/providers/channel/__init__.py`.

### 4. Webhook router — `apps/api/routers/meta_webhook.py`

Mirrors `whatsapp_webhook.py`, mounted at `/webhooks/meta`, registered in `apps/api/main.py`:

- `GET ""` — handshake against `META_VERIFY_TOKEN`, identical shape to WhatsApp's.

- `POST ""` — verify `X-Hub-Signature-256` against `FB_APP_SECRET`; parse via `MetaAdapter.parse_webhook_payload`; for each message: look up `Deployment` by `external_id` (page/IG id) → no-op if unclaimed; confirm `Agent.status == PUBLISHED`; dedup via `ConversationService.get_by_provider_message_id`; resolve the Page Access Token via `CredentialService.resolve_header`; schedule `process_meta_text_message` via `BackgroundTasks`. Always returns `{"status": "ok"}`.
### 5. Background task — `apps/api/meta_background.py`

Mirrors `whatsapp_background.py`: opens its own `SessionLocal()`, builds the same `build_pipeline(...)` (unmodified, channel-agnostic), calls `Runtime(pipeline).execute(request=deployment_id, state={"agent_id":..., "customer_identifier": sender_id, "channel": Channel.MESSENGER | Channel.INSTAGRAM, "message": text, "provider_message_id": ...})`. On success, sends `typing_on` → reply via `MetaAdapter.send_text_message` → `typing_off`. Reuses `WhatsAppWebhookAuthenticator`'s pattern — add a channel-parameterized authenticator or a second small class in `apps/api/runtime_authenticator.py`.
### 6. OAuth exchange + connect endpoints — `apps/api/routers/deployments.py`, `apps/api/schemas.py`

- New schemas: `MetaOAuthExchangeRequest {user_access_token: str}`, `MetaPageInfo {page_id, page_name, access_token, instagram_business_account_id: str | None}`, `ConnectMessengerRequest {page_id, access_token}`, `ConnectInstagramRequest {page_id, ig_id, access_token}`.

- `POST /api/v1/agents/{agent_id}/channels/meta/oauth/exchange` (new route, registered before/alongside the existing dynamic `/{channel}` routes — no path conflict, different segment count): does the long-lived token exchange + `/me/accounts` + per-page IG lookup, returns `list[MetaPageInfo]`. Requires `require_operational_caller` auth same as other channel routes.

- `connect_channel`'s `body` param widens to `ConnectWhatsAppRequest | ConnectMessengerRequest | ConnectInstagramRequest | None`; add `_connect_messenger`/`_connect_instagram` following `_connect_whatsapp`'s exact shape (external_id conflict check, `CredentialService` bearer-token credential, `DeploymentService.connect`, old-credential cleanup on reconnect).

- `disconnect_channel` gets the equivalent credential-cleanup branch for `MESSENGER`/`INSTAGRAM`.
### 7. Tests

- `packages/providers/tests/test_meta_adapter.py` — mirrors `test_whatsapp_adapter.py`: signature verification, payload parsing (page + instagram objects, quick replies, malformed input), outbound HTTP shape, sender-action calls.

- `apps/api/tests/test_meta_connect_flow.py` — mirrors `test_whatsapp_connect_flow.py` for both `/channels/messenger` and `/channels/instagram`, plus the new oauth-exchange endpoint (mocked Graph API calls).

- `apps/api/tests/test_meta_webhook_router.py` — mirrors `test_whatsapp_webhook_router.py`: handshake, signature rejection, dedup, unclaimed-id no-op, dispatch for both platforms.
### 8. Frontend — `apps/web`

- `apps/web/lib/types.ts`: widen `Channel` union to include `"messenger" | "instagram"` (ripples through `Agent.connected_channels`, `Conversation.channel`, analytics types — all just need the literal added).

- New env vars (direct `process.env.NEXT_PUBLIC_*` reads in the client component, same pattern as `WIDGET_EMBED_URL` — not funneled through `lib/server/config.ts`, which is explicitly server-only): `NEXT_PUBLIC_FB_APP_ID`, `NEXT_PUBLIC_FB_CONFIG_ID`. Document in `apps/web/.env.example`.

- `apps/web/components/agent/channels-tab.tsx`: extend `CHANNEL_LABEL`/`CHANNEL_DESCRIPTION`/`CHANNEL_ICON` tables; add a `MetaConnectDialog` (new component) replacing the manual-token-form pattern — loads the Facebook JS SDK on demand, calls `FB.login()` with `config_id`, posts the resulting short-lived token to the new oauth-exchange mutation, renders a Page picker (name + "has Instagram" badge) from the response, then calls the messenger/instagram connect mutation for whichever the user picks.

- `apps/web/hooks/use-channels.ts`: add `useMetaOAuthExchange` (mutation, no cache invalidation needed — transient) and widen `useConnectChannel`'s body typing (union keyed by channel, or a couple of small dedicated hooks — whichever keeps the picker component simplest to wire).

- No new Zod form-validation schema needed for the OAuth path itself (no manual fields) — only a schema for the connect-endpoint bodies if `apps/web` validates outgoing payloads before sending (check `whatsapp.ts` convention and mirror only if warranted).
### 9. Docs

- `docs/META_CHANNEL_ADAPTER_PLAN.md` is already updated with the resolved decisions this session — no further edits needed unless implementation surfaces new deviations.

- Add a short `docs/DEVIATIONS.md` entry once implementation lands, noting Messenger/Instagram built real OAuth in v1 (unlike WhatsApp) because of the Tech Provider goal.
## Verification

- Backend: `cd apps/api && poetry run pytest tests/test_meta_connect_flow.py tests/test_meta_webhook_router.py` and `cd packages/providers && poetry run pytest tests/test_meta_adapter.py` (all gated the same way as WhatsApp's — local Supabase running for the full-stack ones).

- Manual end-to-end: `ngrok https 8009` against the user's existing Meta test Page/IG account in Dev Mode, run through the real `FB.login()` → Page picker → connect → send-a-DM → see-the-agent-reply flow in the browser. This is the critical path to actually validate before anything gets submitted for App Review.

- Frontend: start `apps/web` dev server, open an agent's Channels tab, confirm Messenger/Instagram rows render, walk the connect dialog manually (per this repo's UI-change convention of testing in a real browser before calling it done).