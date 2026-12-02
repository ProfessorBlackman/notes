## 1. Overview
This project is a **web-first, AI-assisted UI design tool** that prioritizes **determinism, editability, and version control** over prompt-only generation.
The core idea is simple:
> **AI suggests changes, but a structured design model is the single source of truth.**
Unlike tools such as Google Stitch, this system ensures that:
- UI changes are deterministic
- Designs are directly editable (no prompt prison)
- Undo/redo and rollback are first-class features
- Style and layout do not drift unintentionally
The tool is intended for developers, indie hackers, and product builders who want speed **without losing control**.

---
## 2. Goals
### Primary Goals
- Enable users to design single-page web UIs visually
- Allow both **manual edits** and **AI-assisted edits**
- Guarantee consistency across the design
- Support undo/redo and version rollback
- Export clean, deterministic frontend code (React-first)
### Non-Goals (V1)
- Multi-user collaboration
- Pixel-perfect design tooling
- Vector graphics editing
- Complex auto-layout or constraint systems
- Full Figma feature parity
---
## 3. Core Principles
### 3.1 Single Source of Truth
All UI state is represented by a structured **Design Document (DesignDoc)**. The canvas, AI, and exporters read from and write to this model.
### 3.2 Deterministic Editing
Every user or AI action results in a **structured mutation** of the design document. No action can arbitrarily regenerate the UI.
### 3.3 AI as a Transformer, Not an Author
The AI:
- Never owns state
- Never redraws the UI from scratch
- Only proposes constrained changes (JSON patches)
### 3.4 Explicit Invariants

Rules such as "only one navbar" or "global theme tokens" are enforced in code, not by prompts.

---
## 4. High-Level Architecture
```
┌──────────────┐
│   Editor UI  │  (Canvas + Sidebar)
└─────┬────────┘
      │ mutates
┌─────▼──────────┐
│  Design Model  │  (DesignDoc)
└─────┬──────────┘
      │ diffs
┌─────▼──────────┐
│ Version Store  │  (Undo / Redo / Rollback)
└─────┬──────────┘
      │ patches
┌─────▼──────────┐
│ AI Transformer │  (JSON Patch Generator)
└────────────────┘
```
---
## 5. Design Document Model
### 5.1 DesignDoc (Root)
The DesignDoc represents the entire UI intent.
Key sections:
- Meta information
- Global theme tokens
- Page structure
- Version metadata
### 5.2 Theme Tokens
Theme values define the visual language of the app:
- Colors
- Typography
- Spacing
- Border radius
Components reference tokens instead of hard-coded values.
### 5.3 Page Model
V1 supports a **single page** with a simple layout system:
- Vertical flow
- Grid layout
### 5.4 Components
V1 components include:
- Navbar (single instance)
- Hero
- Text
- Button
- Card Grid
Each component:
- Has a stable ID
- Is explicitly typed
- Has clearly defined editable properties
---
## 6. Editing Model
### 6.1 Manual Editing
Users can modify the design through:
- Direct manipulation on the canvas
- A property panel bound to the design model
These edits update the DesignDoc directly.
### 6.2 AI-Assisted Editing
AI edits follow a strict flow:
1. User issues a command (e.g., "Make the navbar sticky")
2. System generates a constrained prompt
3. AI returns a JSON Patch
4. Patch is validated and applied
AI is not allowed to:
- Rename the app
- Add duplicate structural components
- Modify restricted fields
---
## 7. Versioning & History
All changes to the DesignDoc are recorded as patches.
This enables:
- Undo / redo
- Time-travel debugging
- Rollback to previous versions
Versioning is intrinsic to the data model, not an afterthought.
---
## 8. Rendering Engine
The renderer:
- Reads from the DesignDoc
- Outputs a live visual preview using React
- Contains no business logic
Rendering is deterministic: the same DesignDoc always produces the same UI.
---
## 9. Code Export
V1 export targets:
- React + Tailwind CSS (primary)
- React + CSS Modules (secondary)
Exported code is:
- Clean
- Readable
- Free of AI artifacts
---
## 10. Future Capabilities (Out of Scope for V1)
- Multi-page apps
- Component nesting
- Design system libraries
- Collaboration
- Flutter / Mobile export
- Direct Figma export
The current architecture is intentionally designed to support these later without breaking changes.
---
## 11. Target Users
- Indie hackers
- Backend-heavy developers
- Startup founders
- Internal tools teams
---
## 12. Success Criteria (V1)
The project is considered successful if:
- A user can move a navbar, undo it, and redo it
- AI-assisted edits do not break consistency
- Exported code matches the visual design
- The system never requires regenerating the entire UI
---
## 13. Guiding Philosophy

> _Speed without control is chaos._
> 
> This tool exists to give builders **AI-powered speed** while preserving **human intent and authority**.