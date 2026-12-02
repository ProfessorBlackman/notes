**Status:** Code complete (adapter, webhook, OAuth exchange, connect endpoints, frontend dialog — see `docs/DEVIATIONS.md` §28). Not yet usable in production — everything below is what's left, roughly in the order it needs to happen.

Two tracks run in parallel: **Meta-side setup** (external, manual, done in Meta's dashboards — mostly you, not engineering) and **engineering follow-ups** (code that's deliberately deferred or untested against real credentials). Business Verification and App Review both have multi-day external turnaround, so start those early rather than waiting for everything else to finish first.

---
## 1. Meta-side setup (do this first — it gates everything else)

### 1.1 Meta App configuration

You already have a Meta Business Manager account and a Meta App in Dev Mode. Confirm/complete these in the [Meta App Dashboard](https://developers.facebook.com/apps/):

- [ ] Add the **Facebook Login for Business** product to the app (if not already added).

- [ ] Create a **Login Configuration** under Facebook Login for Business → this produces the `config_id` that drives `FB.login()`. Configure it to request these permissions:

- `pages_show_list`

- `pages_messaging`

- `instagram_basic`

- `instagram_manage_messages`

- `business_management`

- [ ] Add the **Messenger** product and the **Instagram** product to the app (separate from WhatsApp's product, if that's already configured).

- [ ] Note the App ID and App Secret (Settings → Basic) — these are shared with WhatsApp's existing app if you're using the same Meta App, or new if this is a separate one.

- [ ] Pick a `META_VERIFY_TOKEN` value (any string you choose — Meta echoes it back on the webhook handshake).

### 1.2 Webhook subscription

- [ ] Under the app's **Webhooks** product, subscribe to the `page` object (fields: `messages`, `messaging_postbacks`) and the `instagram` object (field: `messages`).

- [ ] Callback URL: `https://<your-domain>/webhooks/meta`, Verify Token: the `META_VERIFY_TOKEN` value from 1.1.

- [ ] This requires a publicly reachable HTTPS URL — see §2 (local dev uses ngrok; production uses whatever domain `apps/api` is deployed behind, see `docs/DEPLOYMENT.md`).

### 1.3 Test Page + Instagram account

- [ ] Confirm you have a Facebook Page in Dev Mode you can test against (a real Page or a test Page created via Meta's test-app tooling).

- [ ] Link an Instagram professional (Business or Creator) account to that Page, if you want to test Instagram DMs too — Settings → Linked Accounts on the Page, or via the Instagram app itself.

- [ ] Add yourself (and anyone else testing) as a **Page tester** / **Instagram tester** under the app's Roles settings — required in Dev Mode before App Review, otherwise `FB.login()` will reject non-tester accounts.

### 1.4 Meta Business Verification


Required before Advanced Access to `pages_messaging` / `instagram_manage_messages` (Standard Access only works for testers/admins, not real customers) — and required for Tech Provider status itself.

- [ ] Start Business Verification in [Meta Business Manager](https://business.facebook.com/) → Business Settings → Security Center → Start Verification. Needs: legal business name, address, phone, and a verifying document (business registration, utility bill, or similar — exact list is shown in the flow).

- [ ] **Kick this off now, in parallel with everything else** — Meta's review turnaround is commonly several business days and occasionally longer; it is very likely to be the critical path, not the code.

---
## 2. Local environment setup

Once §1.1–1.3 exist, fill in the env vars that are currently blank:

**`apps/api/.env`:**

```

META_VERIFY_TOKEN=<value you chose in 1.1>

FB_APP_ID=<from Meta App Settings → Basic>

FB_APP_SECRET=<from Meta App Settings → Basic>

FB_CONFIG_ID=<Login Configuration ID from 1.1>

```

**`apps/web/.env.local`:**

```

NEXT_PUBLIC_FB_APP_ID=<same App ID as above>

NEXT_PUBLIC_FB_CONFIG_ID=<same Config ID as above>

```

- [ ] Restart `apps/api` and `apps/web` after setting these (env vars are read at process start).

- [ ] Run `ngrok https 8009` (matches `apps/api`'s dev port) to get a public HTTPS URL, and point the Meta webhook callback URL (§1.2) at `https://<ngrok-id>.ngrok.io/webhooks/meta` for local testing. Update this any time the ngrok URL changes (free ngrok URLs are ephemeral).

---

## 3. Manual QA (do this before touching App Review)

Walk the actual flow end-to-end, as a real user would, against the test Page/IG account from §1.3:

  

- [ ] Open an agent's Channels tab, click "Connect" on the Messenger row → confirm the Facebook login popup opens, log in as a tester, grant permissions → confirm the Page picker shows your test Page.

- [ ] Connect Messenger → confirm the Channels tab shows it connected with the right Page ID.

- [ ] Send a Messenger DM to the test Page from a real Messenger account → confirm the agent replies (check `apps/api` logs / Sentry for `kasa.meta` logger errors if it doesn't).

- [ ] Repeat for Instagram: connect via the Instagram row's dialog, confirm only Pages with a linked IG account are selectable, send an Instagram DM, confirm a reply.

- [ ] Test disconnect for both channels — confirm the `Credential` is actually removed (check `GET /api/v1/credentials`) and a re-send after disconnect does nothing.

- [ ] Test reconnect — confirm the old credential is rotated out, not left dangling.

- [ ] Send a non-text message (sticker/image/quick-reply-only) — confirm it doesn't crash the webhook and either replies sensibly or silently no-ops per `docs/DEVIATIONS.md` §28.

- [ ] Try sending a message from a customer who last messaged more than 24 hours ago — confirm the failure mode (Graph API error, logged, no reply) is acceptable for now; not fixing this is a deliberate deferral (see §5.1).

  

This is the point at which `docs/DEVIATIONS.md` §28's "not verified visually" caveat gets closed out — update that entry once this checklist passes.

  

---

  

## 4. Meta App Review

  

Only start this once §3 passes against your own test accounts — reviewers need to see the real flow working.

  

- [ ] In the App Dashboard → App Review → Permissions and Features, request Advanced Access for:

- `pages_show_list`

- `pages_messaging`

- `instagram_basic`

- `instagram_manage_messages`

- `business_management`

- [ ] Each permission needs: a written explanation of how Kasa uses it, and a **screencast** showing the real end-to-end flow (Page connect → customer sends a message → agent replies) — record this against the Manual QA pass in §3, not a mocked flow.

- [ ] Submit for review. Typical turnaround is a few days to a couple of weeks; Meta frequently requests changes or clarification on the first pass — budget for at least one round-trip.

- [ ] While waiting: the app can keep operating in Standard Access for testers/admins added in §1.3 — real customers can't connect until Advanced Access is granted.

  

---

  

## 5. Deferred engineering work

  

Two things were explicitly scoped out of the initial build (see `docs/META_CHANNEL_ADAPTER_PLAN.md` and `docs/DEVIATIONS.md` §28) — worth turning into tracked follow-up tickets rather than leaving informal:

  

### 5.1 24-hour messaging window enforcement

  

Meta only allows free-form replies within 24 hours of the customer's last message; outside that window, a reply requires a pre-approved Message Tag or fails outright. Currently unenforced — `meta_background.py`'s outbound send just fails at the Graph API level and gets logged. Needs:

- Tracking the customer's last-inbound timestamp per conversation (likely already available via `Conversation`/`Message` timestamps — check before adding new columns).

- A decision on behavior outside the window: block silently, surface an error somewhere visible to the workspace, or use a Message Tag (`HUMAN_AGENT`, `CONFIRMED_EVENT_UPDATE`, etc. — each has its own eligibility rules) where applicable.

  

### 5.2 Rate limiting / retry hardening

  

Neither the WhatsApp nor the Meta adapter has retry/backoff for transient failures (a 5xx from Graph just raises and gets logged, no retry). `docs/TOKEN_HANDLING.md` flags Meta's ~200 calls/user/hour limit. Worth deciding whether to add a shared retry wrapper across both adapters at the same time, rather than solving it twice.

  

### 5.3 Connect-time token validation

  

`_connect_messenger`/`_connect_instagram` (and WhatsApp's equivalent) store whatever Page Access Token they're given without calling Graph's `debug_token` to confirm it's valid/has the right scopes first — a bad token only surfaces later, on the first failed send. Since the OAuth flow (§1–3 above) makes this much less likely than WhatsApp's manual-paste flow, it's lower priority than it would otherwise be, but still worth closing.

  

---

  

## 6. Production rollout

  

- [ ] Once App Review is approved: point the Meta webhook callback URL (§1.2) at the real production domain, not ngrok.

- [ ] Set the production `META_VERIFY_TOKEN`/`FB_APP_ID`/`FB_APP_SECRET`/`FB_CONFIG_ID` (and the frontend's `NEXT_PUBLIC_` equivalents) in the real deployment environment — see `docs/DEPLOYMENT.md` for how `apps/api`/`apps/web` env vars are configured there.

- [ ] Take the app out of Dev Mode in the Meta App Dashboard once you're ready for real (non-tester) customers to connect.

- [ ] Add a Sentry check (or equivalent) watching the `kasa.meta` logger for elevated error rates after launch — same pattern already in place for `kasa.whatsapp`.

- [ ] Update `docs/PRODUCT_EXPERIENCE.md`'s status line once this ships — it currently says Phase 3 is deferred until Meta channel work completes.