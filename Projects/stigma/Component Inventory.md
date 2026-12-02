### 1. Data Model / Schema

- `DesignDoc` root type (Meta, Theme, Page, History)
- `Theme` with Colors, Typography, Spacing, Radius tokens
- All component types: `Navbar`, `Hero`, `Text`, `Button`, `CardGrid`/`Card`
- Supporting types: `SpacingToken`, `ButtonAction`, `NavLink`, `Layout`, `Patch`, `History`
- The V2 schema (`design-doc.types.ts`) is already written and can be used as-is

---

### 2. Editor UI

- **Canvas** — live visual preview of the DesignDoc, rendered in React
- **Sidebar / Property Panel** — bound to the selected component's fields; allows direct manual edits
- **Component List / Layer Panel** — shows ordered component list, allows reordering
- **Theme Editor** — edits global tokens (colors, typography, spacing, radius)
- **AI Command Input** — text field where users issue natural language commands

---

### 3. Design Model (State Layer)

- `DesignDoc` store — single source of truth for all UI state
- Operation validator — enforces invariants before any mutation (e.g. no duplicate navbars)
- Patch generator — converts operations into typed `Patch` records
- Patch applier — applies patches to the DesignDoc

---

### 4. Version / History System

- Undo / redo engine — driven by `History.patches` + `cursor`
- History panel (optional UI) — shows patch log with source (`user` | `ai`)
- Rollback to arbitrary version

---

### 5. AI Transformer

- Constrained prompt builder — wraps the user command with schema context and forbidden-action rules
- AI API integration — sends prompt to the model, receives a JSON Patch response
- Patch validator — validates AI-proposed patches before they touch the DesignDoc
- Diff reviewer UI — shows the proposed change before the user accepts/rejects it

---

### 6. Rendering Engine

- React-based deterministic renderer — reads DesignDoc, outputs live preview
- Token resolver — maps `SpacingToken` → px via `Theme.spacing.unit`, resolves color tokens, etc.
- Component renderers: Navbar, Hero, Text, Button, CardGrid
- No business logic inside the renderer — pure read from DesignDoc

---

### 7. Code Exporter

- React + Tailwind CSS exporter (primary)
- React + CSS Modules exporter (secondary)
- Export preview UI
- Clean output — no AI artifacts, inline comments for known V1 limitations (e.g. `visible: false` → `display: none`)

---

### 8. Backend (Recommended: FastAPI)

- `/patch` endpoint — receives AI command, returns validated JSON Patch
- Pydantic models mirroring the TypeScript schema
- AI prompt construction + OpenAI/Anthropic API call
- Patch validation on the server side

---

### 9. Infrastructure / Tooling

- Zustand store for editor UI state
- JSON Patch (RFC 6902) library for patch operations
- TypeScript throughout, strict mode
- Next.js app shell (SSR for export previews, file-based routing)

---

### Summary by Layer

| Layer    | Key Pieces                               |
| -------- | ---------------------------------------- |
| Schema   | `design-doc.types.ts` (done)             |
| State    | DesignDoc store, patch engine, validator |
| UI       | Canvas, sidebar, theme editor, AI input  |
| AI       | Prompt builder, API call, patch reviewer |
| Renderer | Token resolver + 5 component renderers   |
| Exporter | React/Tailwind + React/CSS Modules       |
| Backend  | FastAPI + Pydantic + AI integration      |
