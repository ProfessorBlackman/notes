The three branches I've built are all pushed, but none are merged into main yet: feat/widget-hardening-and-uploads, then chore/small-gaps, then feat/tool-calling. Here's what's still open, from docs/DEFERRED_FEATURES.md, grouped by what it would take.                                                                                                Quick wins (a day or less each)
- [x] "Test this tool" button in the tool editor: makes one real call with sample arguments and shows the result before you save.
- [x] Basic Auth credential type: a username and password that become one Authorization header. Many  APIs that tools would call need this.
- [x] Tool node in the Complex builder: calls one named tool with mapped inputs and no model involved.Builder leftovers: a required toggle on Ask Question, a panel setting for File Upload's accepted
  file types, custom emotions for AI Sentiment.                                                   
Medium features                                                                                   
- [x] Tool calls across turns: replay earlier tool results into the next turn's history, so the model doesn't call the same tool again.
- [x] Workspace-shared tools: define a tool once and use it in several agents.
- [x] MCP support: connect an MCP server and offer its tools to the agent. Tool calling built the groundwork for this.
- [x] Native structured output: use each vendor's own JSON mode for the Classifier, Extract, Sentiment and Goal nodes instead of prompt tricks. It would make them noticeably more reliable.
- [ ] Per-node execution logs and debug viewer: the per-node trace data is already stored on each reply; only the summary view and the screen are missing.
- [ ] Multi-page website crawler for knowledge sources (today a website source reads only one page).
- [ ] More knowledge sources: Notion, Google Docs and Drive, Confluence.
- [ ] Bring your own key: a workspace supplies its own model API key.
- [ ] Login options: Google, Microsoft or Apple sign-in, one-time codes, magic links.
- [ ] Model pricing and context-window data in the model registry, plus cost tracking that splits input and output tokens.

Big features (each needs a design decision first)
- [ ] A job scheduler, which unlocks:
  - [ ] Wait Until and Timeout nodes;
  - [ ] scheduled reports.
- [ ] Human handoff and a shared inbox: needs a way for a person to post into a live conversation.
- [ ] More channels such as WhatsApp, Messenger, Telegram and Slack. There's already a Meta adapter plan in the docs.
- [ ] Contacts and CRM.
- [ ] Memory beyond the conversation itself (per session, long-term, per workspace).
- [ ] Billing, usage, audit logs, SSO.
- [ ] Multi-agent setups and subflows.

Production work (deferred while you're not shipping)
- Hosting and deploying the apps and the widget, with HTTPS.

Natural next steps, roughly in order of value:
1. Keep tool results across turns. Right now only the final reply is stored, so on a follow-up question the model calls the tool again instead of reusing what it already looked up.
2. Cache MCP tool lists between messages. This would cut the 1–3 s it takes to connect to each server on every reply.
3. Workspace-shared tools and MCP servers. Define a tool or server once and reuse it across agents.
4. A dedicated Tool node in the Complex builder. It would call a specific tool at a fixed point in the flow, rather than leaving it to the model.
5. OAuth sign-in for MCP servers. Needed for servers like GitHub or Linear that don't accept a plain API-key header.