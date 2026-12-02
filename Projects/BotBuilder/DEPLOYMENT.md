> How to deploy Kasa's three services to real infrastructure: `apps/web` on Vercel, `apps/api` on Render (via the Dockerfile in this repo) or Cloudflare, and `apps/widget` as a static asset on Cloudflare Pages (or any static host/CDN).
  
This is a from-scratch deployment guide, not a description of what's already deployed — nothing in this repo has a live deployment yet (see `docs/DEVIATIONS.md` §4.5, §2.9). Follow the sections in order: Supabase first (both other services depend on it), then `apps/api`, then `apps/web`, then `apps/widget`.

---
## 0. Overview
  
| Service       | What it is                                    | Recommended platform                                                      | Why                                                                                                                                                                                                               |
| ------------- | --------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase      | Postgres + Auth (GoTrue) + Storage            | [supabase.com](https://supabase.com) hosted project                       | `apps/api` is built directly against Supabase's Auth/Storage APIs (`packages/providers/providers/auth`, `.../storage`), not just "any Postgres" — see §1.                                                         |
| `apps/api`    | FastAPI backend                               | [Render](https://render.com), Docker Web Service                          | Long-running process, background tasks (WhatsApp webhook replies), a real DB connection pool — exactly what Render's Docker services are for. See §3 for why Cloudflare is a worse fit for this specific service. |
| `apps/web`    | Next.js dashboard (BFF)                       | [Vercel](https://vercel.com)                                              | First-class Next.js support, zero config beyond env vars.                                                                                                                                                         |
| `apps/widget` | Static embeddable JS bundle (`dist/embed.js`) | [Cloudflare Pages](https://pages.cloudflare.com) (or any static host/CDN) | t's one static file — no server needed. Cloudflare's global CDN is a good fit for a script every visitor's browser loads directly.                                                                                |
|               |                                               |                                                                           |                                                                                                                                                                                                                   |

Every arrow between services is a plain HTTPS call — nothing here needs to live in the same region/network:

```

apps/web (Vercel) ──BFF proxy──▶ apps/api (Render) ──▶ Supabase (Auth/DB/Storage)

apps/widget (CDN) ──direct fetch──▶ apps/api (Render) [/widget/v1/*]

Meta WhatsApp Cloud API ──webhook──▶ apps/api (Render) [/webhooks/whatsapp]

```

---
## 1. Supabase (do this first)

Both `apps/api`'s Auth (`SupabaseAuthProvider`) and Storage (`SupabaseStorageProvider`, used for knowledge-source uploads and chat attachments) call a real Supabase project's APIs directly — a plain self-hosted Postgres is not a drop-in substitute.

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).

2. From **Project Settings → API**, copy:

	- `Project URL` → `SUPABASE_URL`
	- `anon` `public` key → `SUPABASE_ANON_KEY`
	- `service_role` `secret` key → `SUPABASE_SERVICE_ROLE_KEY` (never expose this outside `apps/api`)

3. From **Project Settings → Data API → JWT Settings**, note whether the project uses the modern per-project JWKS signing (default for new projects) or a legacy shared HS256 secret. `SupabaseAuthProvider.verify_access_token` (`packages/providers/providers/auth/supabase_provider.py`) checks JWKS first and only falls back to `SUPABASE_JWT_SECRET` for legacy-config projects — set `SUPABASE_JWT_SECRET` from **Project Settings → Data API → JWT Settings → Legacy JWT Secret** only if that's what your project uses; leave it blank otherwise.

4. From **Project Settings → Database → Connection string** (URI format, **use the pooler connection on port 6543**, not the direct 5432 connection — Render's containers open/close connections per-request-ish and a pooler avoids exhausting Postgres's connection limit), build `DATABASE_URL`. It looks like:

```

postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres

```

5. **Auth → URL Configuration**: set `Site URL` to your `apps/web` production URL (from §4), and add it (plus any preview-deployment URL pattern, e.g. `https://kasa-*.vercel.app`) to `Redirect URLs`. Auth emails (magic links, password resets — if you add either later) won't otherwise land on the right domain.

6. **Storage**: nothing to create by hand — the `chat-attachments` bucket is created by an Alembic migration (`f3aa3e6470f3_add_chat_attachments_storage_bucket.py`), run in §3.

You do **not** need `supabase start` or any Docker-based self-hosted Supabase stack for production — that's purely a local-dev convenience (`infrastructure/scripts/dev.sh`).

---
## 2. Building the `apps/api` Docker image

This repo's Dockerfile lives at `apps/api/Dockerfile`, but **the build context must be the repo root**, not `apps/api/` — `apps/api` depends on nine `packages/*` directories via local path dependencies (`apps/api/pyproject.toml`'s `[tool.poetry.dependencies]`), and the Dockerfile needs them copied in alongside it, in the same relative layout, before `poetry install` can resolve them.

```bash

# from the repo root

docker build -f apps/api/Dockerfile -t kasa-api .

```

The image's entrypoint (`apps/api/docker-entrypoint.sh`) runs on every container start, in order:

1. `alembic upgrade head` — applies any pending migration.

2. `seed_model_registry.py` — idempotent; without this, every agent message fails with `"Model 'x' is not available"`.

3. `seed_templates.py` — idempotent; seeds the global Templates catalog.

4. `uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}` — respects Render's dynamically-injected `$PORT`.

It deliberately does **not** run `infrastructure/scripts/seed.py` (demo data, not idempotent, never meant for a real deployment) — run that by hand, once, only if you want a working demo agent/workspace to click around:

```bash

docker run --rm --env-file apps/api/.env kasa-api \

poetry run python ../../infrastructure/scripts/seed.py

```
  
### Testing the image locally with docker-compose

`docker-compose.yml` (repo root) builds and runs just the `api` service — it does not stand up a self-hosted Supabase stack; point it at either a hosted Supabase project or your local `supabase start` instance (reachable from inside the container as `host.docker.internal`, which the compose file already maps):

```bash

cp apps/api/.env.example apps/api/.env # fill in real values — see §5's table

docker compose up --build

curl http://localhost:8000/

```

If pointing at local Supabase, replace `127.0.0.1` with `host.docker.internal` in `DATABASE_URL`/`SUPABASE_URL` inside `apps/api/.env` for this to resolve from inside the container — a real hosted Supabase project's URL needs no such substitution.

---
## 3. Deploying `apps/api` to Render

1. **New → Web Service**, connect this GitHub repo.

2. **Language**: Docker.

3. **Dockerfile Path**: `apps/api/Dockerfile`

4. **Docker Build Context Directory**: `.` (repo root — this is the setting that makes the path-dependency layout in §2 work; it's easy to miss since Render's default guess is the service's own subdirectory).

5. **Instance Type**: Starter is enough to try it; the AI pipeline calls are I/O-bound (waiting on the model vendor's API), not CPU-bound.

6. **Environment Variables**: add every variable from the table in §5. Render auto-injects `PORT`; the entrypoint already reads it, don't set it yourself.

7. **Health Check Path**: `/` (the root route, a static `{"message": "Hello World"}` — cheap, no DB touch, good enough to prove the process is alive).

8. Deploy. Watch the logs for the four entrypoint steps in §2 — a failure at the migration step almost always means `DATABASE_URL` is wrong (wrong pooler port, wrong password, or a `?sslmode=` mismatch Supabase's pooler sometimes needs — check Render's logs for the exact Postgres error).

9. Once live, note the service's URL (`https://kasa-api-xxxx.onrender.com`) — you'll need it for `apps/web`'s `API_BASE_URL` (§4) and for configuring the WhatsApp webhook (§6).

**Multi-instance caveat**: if you ever scale this service past one instance, every replica's entrypoint runs `alembic upgrade head` on deploy — fine for a single instance, but a real race across concurrent replicas. At that point, move migrations to Render's dedicated **pre-deploy command** (Settings → Deploy) instead of leaving them in the entrypoint, so exactly one process runs them before any replica starts serving traffic.

### Alternative: Cloudflare

Cloudflare doesn't have a great fit for this specific service today: `apps/api` is a long-running process holding a Postgres connection pool and background tasks (see `apps/api/whatsapp_background.py`'s `BackgroundTasks`) — Cloudflare Workers' model (short-lived V8 isolates, no arbitrary Docker images in the stable product, no persistent TCP connections to Postgres) doesn't accommodate that. Cloudflare's newer **Containers** product (currently beta) can run an arbitrary Docker image including this one, but it's a materially different, less-established setup than Render's plain Docker Web Service — worth revisiting once it's out of beta, not recommended as the primary path today. If you want Cloudflare specifically for the backend, Containers is where to start; the Dockerfile in this repo works unmodified either way (Render and Cloudflare Containers both just run a Docker image).

---
## 4. Deploying `apps/web` to Vercel

1. **New Project**, import this repo.

2. **Root Directory**: `apps/web` (Vercel's monorepo setting — it'll auto-detect Next.js once this is set and use `pnpm install && pnpm build` by default, matching `apps/web/package.json`'s scripts).

3. **Environment Variables**:

| Variable                                             | Value                                    | Notes                                                                                                                                                                                                                                   |
| ---------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `API_BASE_URL`                                       | `https://kasa-api-xxxx.onrender.com`     | The Render URL from §3. Server-only (never `NEXT_PUBLIC_`-prefixed) — see `apps/web/lib/server/config.ts`'s own comment on why.                                                                                                         |
| `NEXT_PUBLIC_WIDGET_EMBED_URL`                       | `https://widget.yourdomain.com/embed.js` | The `apps/widget` URL from §6 — shown in the Channels tab's embed snippet. Deploy `apps/widget` first if you want this set correctly on the first `apps/web` deploy; otherwise redeploy `apps/web` after §6 once you know the real URL. |
| `NEXT_PUBLIC_SENTRY_DSN`                             | *(optional)*                             | Leave unset to keep Sentry off.                                                                                                                                                                                                         |
| `NEXT_PUBLIC_SENTRY_ENVIRONMENT`                     | `production`                             |                                                                                                                                                                                                                                         |
| `SENTRY_ORG` / `SENTRY_PROJECT`/ `SENTRY_AUTH_TOKEN` | *(optional, build-time only)*            | Lets `next build` upload source maps; skipped silently if unset.                                                                                                                                                                        |
|                                                      |                                          |                                                                                                                                                                                                                                         |

4. Deploy. Vercel serves over HTTPS automatically, which matters here: the BFF's session cookies are `Secure`-flagged whenever `NODE_ENV === "production"` (Vercel sets this for you), so they simply won't be set at all over plain HTTP — nothing to configure.

5. Go back to Supabase (§1, step 5) and add this Vercel URL to `Site URL`/`Redirect URLs` if you hadn't already.

No CORS configuration is needed between `apps/web` and `apps/api` — every `apps/web` → `apps/api` call is server-to-server through the Next.js BFF proxy (`app/api/v1/[...path]`), never directly from the browser (see `apps/api/cors.py`'s own docstring: `/api/v1/*` deliberately has no CORS headers at all).

---

## 5. `apps/api` environment variable reference

Mirrors `apps/api/.env.example` — set every one of these on Render (§3) or in `apps/api/.env` for local Docker testing (§2).

| Variable                                                                                           | Required?                             | Notes                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                                     | Yes                                   | Supabase's pooler connection string (§1, step 4).                                                                                                                                                                                               |
| `SUPABASE_URL`                                                                                     | Yes                                   | §1, step 2.                                                                                                                                                                                                                                     |
| `SUPABASE_ANON_KEY`                                                                                | Yes                                   | §1, step 2.                                                                                                                                                                                                                                     |
| `SUPABASE_SERVICE_ROLE_KEY`                                                                        | Yes                                   | 1, step 2. Never expose this to `apps/web` or any browser-facing code.                                                                                                                                                                          |
| `SUPABASE_JWT_SECRET`                                                                              | Only for legacy-JWT-secret projects   | §1, step 3. Leave blank for a modern JWKS-signing project.                                                                                                                                                                                      |
| `GEMINI_API_KEY`                                                                                   | Yes (unless only using other vendors) | Real key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey). Read by `seed_model_registry.py` at every boot and directly by `apps/api` for embeddings.                                                                       |
| `ANTHROPIC_API_KEY`                                                                                | Optional                              | Real key from [console.anthropic.com](https://console.anthropic.com/). Read only by `seed_model_registry.py`.                                                                                                                                   |
| `GROQ_API_KEY`                                                                                     | Optional                              | Real key from [console.groq.com/keys](https://console.groq.com/keys). Read only by `seed_model_registry.py`.                                                                                                                                    |
| `CREDENTIALS_ENCRYPTION_KEY`                                                                       | Yes                                   | Generate once with `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"` and never rotate it without a migration plan — every `Credential` and model-provider API key is encrypted at rest with this key. |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USERNAME` / `SMTP_PASSWORD` / `SMTP_FROM_EMAIL` / `SMTP_USE_TLS` | Optional                              | Leave `SMTP_HOST` blank to keep workspace-invitation emails logged instead of sent — fine for a first deploy, not for real use.                                                                                                                 |
| `WEB_APP_URL`                                                                                      | Yes                                   | Your Vercel URL (§4) — used to build the link inside invitation emails.                                                                                                                                                                         |
| `WHATSAPP_APP_SECRET` / `WHATSAPP_VERIFY_TOKEN`                                                    | Only if using the WhatsApp channel    | §6. Leave both blank to leave `/webhooks/whatsapp` fully closed (403 on every call) rather than degrading gracefully.                                                                                                                           |
| `SENTRY_DSN` / `SENTRY_ENVIRONMENT`                                                                | Optional                              | Leave `SENTRY_DSN` blank to keep Sentry off.                                                                                                                                                                                                    |
| `PORT`                                                                                             | Do not set                            | Render injects this itself; the entrypoint already reads it.                                                                                                                                                                                    |

---
## 6. Deploying `apps/widget`

```bash

cd apps/widget

pnpm install

pnpm build # → dist/embed.js

```

Host `dist/embed.js` on any static host/CDN — Cloudflare Pages is a reasonable default (drag-and-drop the `dist/` folder, or connect the repo with **Build command**: `pnpm build`, **Build output directory**: `dist`, **Root directory**: `apps/widget`).

Once deployed, note the real public URL (e.g. `https://widget.yourdomain.com/embed.js` or a Cloudflare Pages `*.pages.dev` URL) and set it as `apps/web`'s `NEXT_PUBLIC_WIDGET_EMBED_URL` (§4) — that's the value shown to a user copying the embed snippet from the Channels tab (`apps/web/components/agent/channels-tab.tsx`'s `widgetSnippet()`). Redeploy `apps/web` after setting it (env var changes on Vercel need a redeploy to take effect).
### WhatsApp webhook setup (only if using the WhatsApp channel)

1. In your Meta App's dashboard, add the **WhatsApp** product.

2. Under **Configuration → Webhook**, set **Callback URL** to `https://kasa-api-xxxx.onrender.com/webhooks/whatsapp` and **Verify Token** to any string you choose — set that same string as `WHATSAPP_VERIFY_TOKEN` on `apps/api` (§5) *before* clicking Verify and Save, or the handshake will fail (`apps/api/routers/whatsapp_webhook.py`'s `GET` handler 403s on a mismatch).

3. Copy the App's **App Secret** (App Settings → Basic) into `WHATSAPP_APP_SECRET`.

4. Subscribe the webhook to the `messages` field.

5. In Kasa's dashboard, open an agent's Channels tab and connect WhatsApp with that workspace's own Phone Number ID + permanent access token (from their own Meta Business Manager — see `docs/PRD.md`/the Channels tab UI for the exact fields; this is a per-workspace, per-agent credential, separate from the app-level secret/token above).

---
## 7. Post-deploy checklist

- [ ] Supabase project created, keys copied, Site URL/Redirect URLs set (§1)

- [ ] `apps/api` deployed to Render, all §5 env vars set, entrypoint logs show migrations + both seed steps succeeding (§3)

- [ ] `apps/web` deployed to Vercel with `API_BASE_URL` pointing at the Render URL (§4)

- [ ] A real user can register, log in, create a workspace, create an agent, and get a real model reply in the Playground

- [ ] `apps/widget` deployed to a static host, and the embed snippet placeholder updated to match (§6)

- [ ] If using WhatsApp: webhook verified in the Meta App dashboard, a real inbound message gets a real reply (§6)