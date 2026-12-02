Process loose ends, not implementation:
- None of the milestone branches (m0-foundation → m1-core-links → m2-safety-scanning → m3-analytics) have been merged into master yet or have PRs opened — all four are pushed to origin, but no gh CLI/token is available in this environment to open the PRs themselves. That needs either a human with GitHub access or a session with one.
- docs/legal/data-inventory.md names a real, known gap: no self-service account-deletion or data-export endpoint exists yet. Not required for the MVP gate, but worth deciding on before those legal drafts go anywhere near a real user.

---
## Ideas
- Implement dynamic routing so users can route requests to their short url to different destinations based on variables
- Add custom analytics
- Add 

---
Yes. Nothing in code is half-finished, but there's real work before Forms. First, one correction to something I told you earlier: my notes said M1–M4 still needed PRs, but they're all merged into develop and master. Only m5-qr-codes is unmerged.

1. Deploy and verify (your plan for tomorrow)
- Open and merge the m5-qr-codes PR.
- Test previews on real WhatsApp, X and Slack. This is the one MVP release-gate item that has never been checked.
- Scan a QR code with a phone and confirm it reaches the interstitial and shows up in analytics.

2. I'd do these before Forms
- Self-service account deletion and data export. This is a documented gap (data-inventory.md §6), and the privacy policy draft has to admit it's missing. It matters more once Forms exists, because Forms stores other people's personal data (respondents). Deletion has to reach forms and submissions too, and building the flow first is much easier than retrofitting it.
- A Settings page. That's where deletion and export belong. It's also hidden in the sidebar today (design deviation 1.7): change display name, change password, delete account.
- Plan quotas (spec D15). The spec says "schema and quota enforcement built in", but it was never built: there's no usage_counters table and no limits anywhere in the backend. The pricing page shows limits that nothing enforces. Forms will need its own limits (forms per account, submissions per month), so it's cleaner to build the quota mechanism once, now.

3. Not code work, but blocks a public launch                                                Legal pages. The Terms of Sers need legal review, plus the
  operator name, address, jurisdiction and a contact email. None of those exist yet, and theContact page depends on them
- Placeholder pages. docs/unbuilt-pages.md lists the rest: About, Help, Status, Changelog ansocial profile links.
 Can wait
- Flagging big mismatches between a link's preview and its destination (the D20 follow-up). Only worth building if abuse
- Two files with old formatting drift that ruff format flags (app/links/router.py and tests/links/test_og_image_api
5. Forms itself needs a spec pa"Do Not Build" in spec §10, ande data model only names future tables. Before coding, it needs decisions on:
- field typesversioning (what happens to old submissions when a form is edited)
- spam protectionhow long submissions are kept
- how a form fits between the ion (Short Link → Form →Destination)
- CSV export                                                                                              My suggested order is: deploy aount deletion/export, quotas) →Forms spec → Forms. M6 is about the size of M4. Should I draft the M6 plan now, so it's ready once the deploy checks pass?