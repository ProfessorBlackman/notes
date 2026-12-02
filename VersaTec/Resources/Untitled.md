- [x] Beszel
- [x] Garage s3
- [x] Uptime Kuma
- [x] Dozzle
- [x] Flower

# TODO

## Uptime Kuma — additional monitors

`/health` (`main.py:263`) already checks DB (Supabase, `SELECT 1`) and Redis
(`PING`), so the existing API monitor covers those transitively. Still open:

- [ ] **Nightly scrape completion (priority)** — add a Kuma **Push monitor**. Have `GhanaFDAScraper.run_full_scrape()` hit the push URL only on success, at the end of the method (after `scrape_all_data()` returns cleanly).
  Set the expected interval to just over 24h to match the beat schedule. This is the one `/health` can't catch — it's exactly the failure mode behind the stale-offset bug (a run "succeeds" while silently doing nothing). Store the push URL as an env var (e.g. `SCRAPE_HEARTBEAT_URL`), not hardcoded, so staging/prod can point at different monitors.
- [ ] **Garage (S3) HTTP monitor** against `https://s3.<garage-domain>`. Expect status `403` (AccessDenied XML — standard unauthenticated S3 REST response), not `200`. Verify the actual status with `curl -I` first.
- [ ] **Flower monitor**, if/once it has a public Coolify domain.
- SSL cert expiry is automatic on any HTTPS monitor already added — no separate action, just don't add these as plain TCP checks.
- Skip: VPS/resource monitors (that's Beszel's job, not Kuma's).

---
SERVICE_PASSWORD_64_SINI=
SINI_KEY=A2kLqDN1BtAyVHVitoJzhiAQUf4U0tQVbnrZYQov99U3Cbg6FQJnYj0MOosOafbC
SINI_PUBLIC_URL='https://sini.twerk.cc'


Ok, this is the mcp link: https://sini.twerk.cc/mcp/A2kLqDN1BtAyVHVitoJzhiAQUf4U0tQVbnrZYQov99U3Cbg6FQJnYj0MOosOafbC

The auth key is in the path

---
Make a dynamic 15-second motion graphics video that shows what an incredible motion designer you are. The content should focus on Novae, a demo project/case study by Cualitas, a software studio in Ghana. It has a specific brand style and tone of voice. Visit the website, https://novae-seven.vercel.app/, to learn about the brand, then write the video content yourself.  

Make a dynamic 15-second motion graphics video that shows what an incredible motion designer you are. The content should focus on Cualitas, a software studio in Ghana. It has a specific brand style and tone of voice. Visit the website, https://cualitas.versatechq.com/, to learn about the brand, then write the video content yourself.

I'll provide screenshots of the demo projects cualitas has