# Migration Plan: Off AWS → Supabase + Coolify/OVH Cloud VPS

## Context

The project currently runs on AWS EC2 (Docker Compose, auto-deployed by `.github/workflows/deploy.yml` on every push to `master`) with AWS S3 for object storage, AWS CloudWatch for logs, and a Selenium/Chrome-based scraper. **The application is not live yet** — no production traffic, no real user data, no objects in the S3 bucket that need preserving. That materially simplifies this plan versus a live-cutover migration: no data-migration step, no parallel-run/fallback-window discipline, no rollback-for-data-divergence concerns. The remaining goal is straightforward: exit AWS entirely before launch.

Decided: Postgres → **Supabase** (managed, keeps backup/PITR/pooling off the user's plate). Everything else → a **OVH Cloud VPS** managed via **Coolify**. S3 → self-hosted **MinIO**. CloudWatch → **Uptime Kuma + Beszel + Dozzle** (lightweight alternative to a full Prometheus/Loki/Grafana stack, chosen for a resource-constrained VPS and a pre-launch app with no historical-log-retention requirement yet). Separately, the scraper's Selenium/Chrome dependency (the single heaviest resource line item — 2GB RAM + 2GB shm) turns out to be unnecessary: the scrape target is a stateless JSON GET endpoint, already proven live and already has a working reference implementation elsewhere in this codebase.

**Still worth doing:** work on a dedicated branch (e.g. `migrate/self-hosted`) that Coolify tracks, separate from `master`. Not to protect live traffic — there isn't any — but because `.github/workflows/deploy.yml` auto-deploys to EC2 on every `master` push, and there's no reason to keep paying for/redeploying to a box you're actively abandoning while this work is in progress.

---

## Phase 0 — Stand up infra

1. Provision OVH Cloud VPS, install Coolify. Point its git source at `migrate/self-hosted`.
2. Stand up MinIO as its own Coolify resource: `s3.<domain>` (API, port 9000) and `minio-console.<domain>` (admin), both via Traefik/Let's Encrypt. Create the `medverify-storage` bucket + access keys. Use **path-style addressing** (avoids needing a second wildcard-DNS/cert setup for virtual-hosted-style).
3. Stand up the lightweight observability stack (own Coolify project, `observability/docker-compose.yaml`, new file) so redeploying the app never restarts monitoring:
   - **Uptime Kuma** — external synthetic monitoring: HTTP checks against `/health` and a couple of key endpoints, pushing alerts to the same Discord webhooks already configured (`DISCORD_WEBHOOK_URL`/`DISCORD_WEBHOOK_CRITICAL_URL` in `.env.example`) instead of standing up a second notification channel.
   - **Beszel** — lightweight VPS/container resource monitoring (CPU/mem/disk/network per container). Go binary, hub+agent, SQLite-backed — near-zero overhead compared to Prometheus.
   - **Dozzle** — real-time web UI over Docker's own container logs (no shipping, no separate log store — reads the Docker socket directly). Trade-off to accept knowingly: no cross-restart log aggregation/search the way Loki would give you — you get whatever Docker's local log retention holds. Fine pre-launch; revisit if/when centralized log search becomes a real need.
   - Existing **Flower** (already in the stack) continues to cover Celery task-level success/failure/duration — no need to duplicate that with custom Prometheus counters (see Phase 4).
   - Existing **Sentry** continues to cover exception tracking — unaffected by this change.
4. Confirm Supabase's connection **pooler** endpoint (port 6543, `?pgbouncer=true`, transaction mode) is enabled; note the URL.
5. Confirm VPS egress to `https://verifypermit.fdaghana.gov.gh` works (de-risks Phase 4 independently).

## Phase 1 — Housekeeping (safe immediately)

- Delete `nginx1.conf` now (strict subset of `nginx.conf`, no rate-limit zones/security headers). Defer deleting `nginx.conf` itself to Phase 7 — first confirm each `limit_req_zone` (`api_general`/`api_write`/`api_register`, [nginx.conf:21-23](nginx.conf#L21-L23)) has an equivalent `@limiter.limit(...)` in the corresponding `routes/*.py` handler; Traefik will own TLS/routing but not necessarily the same rate-limit granularity out of the box.
- Fix `.gitignore`: remove the `!/.env` negation line, keep `/service-account.json` and `/.env`. Not an active leak today (neither file is git-tracked), but fragile.
- Prune requirements alongside the code changes that make them dead (don't do this standalone): `requirements/base.txt` drops `watchtower` (Phase 3); `requirements/scraper.txt` drops `selenium`, `selenium-wire`, `webdriver-manager` (Phase 4), and also `boto3`/`boto3-stubs` — confirmed nothing under `scraper/`/`tasks/` touches S3, so those two lines are dead weight independent of MinIO.

## Phase 2 — S3 → MinIO

**Design decision: one abstraction module, not four independent patches.** Four+ places currently hardcode AWS's virtual-hosted URL format (`https://{bucket}.s3.{region}.amazonaws.com/{key}`) and will break against MinIO:

| File | What breaks |
|---|---|
| [core/s3_client.py:11-16](core/s3_client.py#L11-L16) | `boto3.client('s3', ...)` has no `endpoint_url`/addressing-style config |
| [verification/services/extraction/s3_fetcher.py:58-76](verification/services/extraction/s3_fetcher.py#L58-L76) | `_parse_url()` requires `host.endswith(".amazonaws.com")` |
| [routes/files.py:73-74](routes/files.py#L73-L74) | `_public_url()` hardcodes the AWS prefix; also duplicates presigned-URL logic already in `core/s3_client.py` instead of reusing it |
| [schemas/drug_schemas.py:130-139](schemas/drug_schemas.py#L130-L139) | `validate_s3_urls` rejects anything not starting with the AWS prefix |
| [verification/schemas/request.py:20-31](verification/schemas/request.py#L20-L31) | rejects any URL where `"amazonaws.com" not in url` |

Add a new `core/storage.py` as the single source of truth (`build_s3_client()`, `build_object_url()`, `parse_object_url()`, `is_managed_url()`), plus new settings in `core/config.py` (after the `S3_*` block at [core/config.py:40-43](core/config.py#L40-L43)): `S3_ENDPOINT_URL: str = ""`, `S3_ADDRESSING_STYLE: str = "virtual"`, `S3_PUBLIC_URL_BASE: str = ""`. Every file above calls into `core/storage.py` instead of hardcoding the pattern itself; `routes/files.py`'s duplicate presigned-URL code gets deleted in favor of calling `core.s3_client.generate_presigned_url` directly.

**The one non-obvious call to make:** boto3 builds presigned URLs from whatever `endpoint_url` the client was constructed with. If that's MinIO's internal Docker hostname, presigned upload URLs handed to the mobile app will be unreachable from outside the VPS. **Set `S3_ENDPOINT_URL` to the public, Traefik-fronted MinIO domain** for all app containers (not an internal Docker DNS name) — one code path, one config value, small latency cost, versus juggling dual endpoints that can drift out of sync.

No data migration needed — bucket starts empty.

**Tests:** leave `verification/tests/test_pipeline.py`'s existing AWS-URL fixtures alone (don't set `S3_ENDPOINT_URL` in the test env, so they keep passing unchanged); add a small new `core/tests/test_storage.py` exercising `build_object_url`/`parse_object_url`/`is_managed_url` under both addressing styles.

## Phase 3 — CloudWatch → Uptime Kuma + Beszel + Dozzle

CloudWatch's job here was purely centralized log shipping (via `watchtower`) — no metrics existed before. The replacement stack (Phase 0, item 3) covers the practical need without introducing a heavier log-aggregation system than the app currently warrants:

Changes to [core/logging_config.py](core/logging_config.py) (120 lines): delete `_cloudwatch_handler()` (lines 43-89) and the conditional-append block (lines 109-111) entirely; drop the now-unused `boto3`/`watchtower`/`socket` imports. Keep `_HealthCheckFilter` (24-28) and `_json_formatter()` (31-40) — both still serve the console handler, and Dozzle reads that same stdout JSON directly via the Docker socket, so no new logging code is needed at all. Prune `"selenium"`/`"webdriver_manager"` from the noisy-logger suppression list (line 116); keep `"urllib3"`/`"botocore"`/`"boto3"` (still pulled in by `requests` and MinIO calls).

Remove `CLOUDWATCH_LOG_GROUP`/`CLOUDWATCH_LOG_STREAM` ([core/config.py:76-77](core/config.py#L76-L77)) and, once Phase 2 is also done, the `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`/`AWS_REGION` vars from `docker-compose.yaml`'s `&app-env` anchor and `.env.example` — nothing will read them anymore.

Since the app isn't live, there's no ordering risk here — this can land whenever Phase 0's Dozzle instance is up, no need to gate behind a staging verification window.

## Phase 4 (optional, deferred) — Custom Prometheus metrics

Confirmed via repo-wide grep: no metrics instrumentation exists today, and nothing in this plan requires adding any. Flower already gives per-task Celery success/failure/duration visibility for free; Beszel gives container-level CPU/mem/disk; Uptime Kuma gives endpoint availability. Custom app-level metrics (HTTP request latency histograms by route, Celery counters via `prometheus_client` signal handlers) are a legitimate future addition once there's a concrete question those would answer — not worth the added dependencies and a Prometheus+Grafana install on a resource-constrained VPS right now. Revisit post-launch if Beszel/Flower/Sentry prove insufficient.

## Phase 5 — Chrome removal

**There's already a working reference implementation in this repo**: [scraper/db.py](scraper/db.py)'s `fetch_and_save_from_public_db()` (around line 240) already hits `https://verifypermit.fdaghana.gov.gh/publicsearch` with plain `requests`, the same DataTables `columns[...]` params, the same `Accept`/`x-requested-with` headers, `verify=False` (the site's cert has been expired since Sep 2025), and validates the response against the existing `FDAAPIResponse` pydantic schema. It's used today for on-demand single-term search, not full-registry pagination — but its request-construction pattern is exactly what [scraper/browser.py](scraper/browser.py) needs.

Rewrite `scraper/browser.py` (322 lines): drop all Selenium/CDP imports and the `setup_driver()`/`close_driver()`/`get_network_responses()` methods (lines 54-116); replace `scrape_page(start, length)` (118-162) with a direct `requests.get(...)` call mirroring `scraper/db.py`'s pattern, using `start`/`length` as real pagination cursors and an incrementing `draw` counter instead of the hardcoded `"5"` in `scraper/db.py` (worth fixing there too as a drive-by). Validate against `FDAAPIResponse` for consistency. `scrape_all_data()` and everything below are unaffected — they only ever called `self.scrape_page(...)`, and the downstream `Stage0And1Mixin`/`ScraperRepository` DB-write path is fully decoupled from transport.

Leave `--pool=solo`/`concurrency=1` on `celery-scraper` unchanged — that constraint existed for Selenium's single-browser-instance limit, but there's no real need to unlock concurrency (one scrape per night) and it's an orthogonal optimization, not part of this migration.

Docker/compose changes: `dockerfiles/Dockerfile.scraper` — delete the entire Chrome/chromedriver install block, down to just `python:3.12-slim` + `pip install -r requirements/scraper.txt` + code copy. `docker-compose.yaml` — `celery-scraper`'s `mem_limit: 2g` → start at `256m` (bump only if Beszel shows real pressure), delete `shm_size: '2gb'` entirely.

**Verify before trusting the nightly beat schedule:** run the rewritten scraper through a full paginated crawl and diff record counts/shape against a recent Selenium-path run (or against `scraper/db.py`'s already-working single-page fetch).

## Phase 6 — DB pooling against Supabase

Current: `pool_size=5, max_overflow=10` per process ([db/session.py:14-15](db/session.py#L14-L15)) × 5 processes = up to 75 connections at ceiling.

- Point the long-running app containers at Supabase's **pooler** (port 6543, transaction mode) via `DATABASE_URL`.
- Lower `pool_size=3, max_overflow=2`.
- **Alembic migrations must use the direct connection (port 5432), not the pooler** — transaction-mode pooling doesn't support session-level DDL features migrations can rely on. Override `DATABASE_URL` for just the one-off `alembic upgrade head` invocation in the Coolify deploy hook; document the split clearly so a future edit doesn't "simplify" it onto one URL.
- Keep `pool_pre_ping=True` (already present, line 16) — protects against the pooler recycling backend connections underneath a stale pooled app connection.

## Phase 7 — Coolify wiring, verification, and cutover

1. Define the app in Coolify as the (by-now-edited) `docker-compose.yaml`. Verify in Coolify's actual UI how it injects Traefik routing (label syntax varies by version) — don't assume.
2. Only `web` gets a public route. `flower`, `redis`, MinIO's admin console, and Beszel's agent stay bound to `127.0.0.1`/internal-only, matching today's pattern (`redis`/`flower` already are).
3. Move every secret currently written by `deploy.yml`'s `.env` heredoc into Coolify's secrets UI. Use Coolify's file-mount-secret feature for `service-account.json` (today a local bind mount, [docker-compose.yaml:32](docker-compose.yaml#L32)).
4. Point `S3_ENDPOINT_URL`/`S3_ADDRESSING_STYLE`/`S3_PUBLIC_URL_BASE` at the real MinIO from Phase 0.
5. Deploy the full stack and smoke-test end-to-end: presigned upload → PUT → confirm-upload → verification pipeline reading it back from MinIO; admin login; manual scrape trigger against the live FDA endpoint; Flower reachable; Dozzle showing live logs from all five services; Uptime Kuma reporting `/health` as up; Beszel showing container stats.
6. Once satisfied, delete or disable `.github/workflows/deploy.yml`'s EC2 deploy job, merge `migrate/self-hosted` → `master`, and point DNS (`medverify-api.methuselah.site`) at the Coolify VPS.
7. Decommission EC2/S3/CloudWatch/IAM keys on AWS once the new deployment has run cleanly for a few days (no live users to protect, but worth letting the nightly scrape + noon normalization cycle run at least once before tearing down the old environment as a sanity net).

## Phase 8 — Final cleanup

Delete `nginx.conf` (once the Phase 1 rate-limit-zone check is done). Remove dead env vars from `.env.example`. Replace `docs/CLOUDWATCH_SETUP.md` (pure AWS-console/IAM instructions) with a short `docs/OBSERVABILITY.md` describing the Kuma/Beszel/Dozzle setup. Update `PRODUCTION_READINESS_REPORT.md`'s items this migration resolves (`.gitignore` negation, connection-pool sizing, `service-account.json` handling).

---

## Risk summary

| Risk | Phase | Mitigation |
|---|---|---|
| Wasted CI cycles redeploying to a box being abandoned | All | Work on `migrate/self-hosted`; disable `deploy.yml`'s EC2 job once Coolify is confirmed working |
| Presigned MinIO URLs unreachable from outside the VPS | 2 | `S3_ENDPOINT_URL` = public Traefik domain, never an internal Docker hostname |
| Transaction-pooler breaks Alembic migrations | 6 | Route app connections through the pooler; run Alembic against the direct connection only |
| New `requests`-based scraper silently returns different/incomplete data | 5 | Diff a full crawl against a recent known-good run before trusting the nightly schedule |
| Dozzle's lack of persistent log storage bites later if debugging needs history beyond Docker's local retention | 3 | Accepted trade-off pre-launch; revisit (e.g. add Loki) if it becomes a real problem |

## Verification checklist (end-to-end)

- Full paginated scraper run (Phase 5) matches record count/shape of a recent Selenium-path run.
- Mobile upload flow: presigned URL → PUT → confirm-upload → verification pipeline fetches the image back from MinIO successfully.
- Admin dashboard login and one full nightly scrape + noon normalization cycle complete cleanly on the new stack.
- Uptime Kuma shows `/health` up and alerts route to Discord; Beszel shows live container stats; Dozzle shows live structured logs from all five services; Flower reachable.
- No DB pool exhaustion / `OperationalError` spikes in the days following cutover.