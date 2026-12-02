## 1. Project Overview & Vision
- **Project Name:** Versatec Bot Builder (Internal codename: *Kasa* / *Relay*)
- **Company:** Versatec Enterprise
- **Core Product:** A localized, developer-friendly conversational platform and chatbot builder targeting Ghanaian SMEs and ecosystem developers.
- **Strategic Goal:** Serves as a SaaS wedge that automates customer engagement on WhatsApp Business and Instagram APIs, eventually scaling into customer management (CRM) and Lean ERP/Inventory workloads.

---
## 3. Non-Negotiable Engineering Guardrails
### Rule 1: The WhatsApp 3-Second Webhook Rule (CRITICAL)
- Meta's WhatsApp Cloud API will timeout and retry if a webhook endpoint does not return `HTTP 200 OK` within **3 seconds**.
- **Requirement:** The FastAPI webhook route MUST validate the incoming payload, push processing logic to `BackgroundTasks`, and return an immediate `200 OK` response in under 100ms.
- **Pattern:**
```python
@app.post("/api/v1/webhooks/whatsapp")
async def whatsapp_webhook(payload: dict, background_tasks: BackgroundTasks):
    # NEVER process LLMs or DB synchronously inside the route return path!
    background_tasks.add_task(process_bot_execution, payload)
    return Response(status_code=200)
```
### Rule 2: Database Connection Pooling & Serverless Safety

- Serverless / distributed API calls can quickly exhaust Postgres connections.
- **Requirement:** Use Supabase Connection Pooler (`Supabase-Pooler` port 6543) or Supabase HTTP/REST API hooks when querying from ephemeral workers. Ensure SQLAlchemy sessions are wrapped in context managers (`with Session()`) and closed immediately.

### Rule 3: LLM Model Isolation

- Workspace owners must be able to configure their preferred LLM (default e.g., `openai/gpt-4o-mini`, `gemini/gemini-2.5-flash`).
- **Requirement:** Always call LLMs via the `LiteLLM` wrapper or custom factory pattern using the parameters stored in `bot_configurations`. Never hardcode vendor-specific SDKs directly inside endpoint functions.

## 4. Phase Execution & Feature Strategy

### Phase 1: MVP & Developer Core (CURRENT FOCUS)

- [ ] Next.js Dashboard UI layout & Supabase Phone/Password Authentication.
- [ ] Fast API Webhook Ingestion Engine (`BackgroundTasks` non-blocking).
- [ ] Dynamic JSON Flow Router + LiteLLM dynamic provider dispatch.
- [ ] SQLAlchemy Models: `Workspace`, `User`, `BotConfiguration`, `MessageLog`.

### Phase 2: Local Language & Voice Interceptor (UPCOMING)

- [ ] Integration with GhanaNLP (Khaya API) for Twi/Ga/Ewe/Pidgin text normalization.
- [ ] Voice note ASR ingestion pipeline: Process WhatsApp audio URLs -> Khaya Speech-to-Text -> LLM -> Text-to-Speech response.

### Phase 3: Lean ERP & Customer Ledger (FUTURE)

- [ ] Unified Customer Ledger (Phone number, dynamic order logs, transaction history).
- [ ] Lean Inventory Ledger with automatic stock deduction on confirmed orders.