Small gaps worth a look before launch
- Widget load time has never been measured. The 2-second goal in PRD.md is only checked by looking at bundle size. A Lighthouse run against production would settle it.
- The three model providers each duplicate the same tests. The doc flags extracting them into one shared suite as worth doing now.

Bigger roadmap items (deliberately left out of the MVP)

- [ ] Channels: WhatsApp, Messenger, Telegram, Slack, SMS, email and voice, plus real CRM and other integrations.
- [ ] Tool calling and MCP: agents can't call tools at all yet, which also blocks the workflow builder's Tool node.
- [ ] Human handoff and a shared inbox, plus the dashboard metrics that depend on them.
- [ ] Workflow builder:
  - [ ] scheduling, which needs a job runner
  - [ ] the Subflow node
  - [ ] variable scopes
  - [ ] per-node execution logs and a debug view
- [ ] Contacts and CRM profiles.
- [ ] Analytics:
  - [ ] dashboard-wide intent and sentiment insights
  - [ ] scheduled reports
  - [ ] accurate token-cost accounting
- [ ] Workspace admin: bring-your-own model keys, billing, usage, [ ] audit logs, SSO and a viewer role.
- [ ] Sign-in: Google, Microsoft and Apple login, one-time codes and magic links.
- [ ] Knowledge: a multi-page website crawler, plus Notion, Google Drive and Confluence sources.