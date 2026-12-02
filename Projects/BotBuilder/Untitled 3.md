
Defects still open
- [x] N-22 (cosmetic): too many MCP servers gets the message "Mcp servers: list should have at most 5 items after validation, not 6". Only API clients see it, because the web app disables "Add server" first. It's a quick wording fix.
- [x] M10 (works as designed): when the widget is disconnected, its allowed-domains list is lost. Users are now warned before it happens; keeping the list is a product decision, not a bug.

Tests not run
- [ ] MCP-07 and part of MCP-08: a full sign-in through a real provider's consent screen, which needs an account with an OAuth MCP provider such as Linear. Until then the N-19 fix is checked only with a simulated callback.
- [ ] MCP-12: there's no sign-out control. Deleting the credential is the only way, and nothing tells the provider to revoke the token. This is a missing feature, not a regression.
- [ ] First-pass items never exercised: #21 (error toasts in the UI), #23 (typing timing in the UI), #36, #38 and #39.

Report and housekeeping
- [x] Two spots in the QA report are now out of date: the §3j heading still says "(uncommitted)", and §4 item 6 still says N-20 needs a product decision.
- [ ] Two small suggestions from the retest were never acted on:
  - [ ] When a URL source fails to resync, it shows as Failed while still answering from its last good copy, so it could show as "stale" instead (M9).
  - [ ] The welcome-message card has an out-of-date code comment (M6).
- The dev database still holds a lot of test data: the *@kasa.test users, junk invitations, about 120 conversations, two SVGs containing scripts, and the "QA MCP", "QA MCP retest" and "QA N20" workspaces. Running supabase db reset with the seeds clears it.