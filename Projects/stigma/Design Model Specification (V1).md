This document defines the **authoritative data model** for the Deterministic AI Web UI Designer.
It is intentionally strict.
> If something cannot be represented in this model, it **does not exist** in the system.

This document acts as:
- A contract between editor, renderer, AI, and exporters
- The foundation for determinism, undo/redo, and consistency
- The primary defense against prompt-induced chaos
---
## 1. Core Design Rules
These rules are non-negotiable in V1.
1. The **DesignDoc is the single source of truth**
2. All visual output must be derivable from the DesignDoc
3. All edits must mutate the DesignDoc via validated operations
4. AI may only propose changes, never apply them directly
5. Every change must be reversible
---
## 2. Root Document
```ts
DesignDoc
```
### Structure
```ts
type DesignDoc = {
  meta: Meta
  theme: Theme
  page: Page
  version: number
}
```
### Notes
- `version` increments on every applied mutation
- No part of the UI exists outside this document
---
## 3. Meta
```ts
type Meta = {
  appName: string
  description?: string
}
```
### Constraints
- `appName` is globally unique within the document
- AI cannot modify `appName` unless explicitly authorized
---
## 4. Theme (Design Tokens)
Theme defines **visual language**, not layout.
```ts
type Theme = {
  colors: {
    primary: string
    secondary: string
    background: string
    surface: string
    text: string
  }
  typography: {
    fontFamily: string
    baseSize: number
    scale: number
  }
  spacing: {
    unit: number
  }
  radius: {
    sm: number
    md: number
    lg: number
  }
}
```
### Rules
- Components may only reference theme tokens
- No component may define raw colors or fonts
- Changing a theme token must not alter layout structure
---
## 5. Page Model
V1 supports a **single page**.
```ts
type Page = {
  id: string
  layout: Layout
  components: Component[]
}
```
### Constraints
- `components` is ordered
- Rendering order == array order
- Structural components (e.g. Navbar) must appear first
---
## 6. Layout
Layout controls **flow**, not styling.
```ts
type Layout =
  | { type: "vertical" }
  | { type: "grid"; columns: number; gap: number }
```
### Constraints
- Only one layout per page
- Layout applies uniformly to all components
- Nested layouts are out of scope for V1
---
## 7. Component Base
```ts
type BaseComponent = {
  id: string
  type: ComponentType
  visible: boolean
}
```
### Rules
- `id` must be stable and unique
- `type` is immutable after creation
- Invisible components still exist in the document
---
## 8. Component Types (V1)
### 8.1 Navbar
```ts
type Navbar = BaseComponent & {
  type: "navbar"
  position: "top"
  sticky: boolean
  height: number
  title: string
  links: NavLink[]
}

type NavLink = {
  label: string
  href: string
}
```
#### Invariants
- At most one Navbar per page
- Navbar must be the first component
- `position` is fixed to "top" in V1
---
### 8.2 Hero
```ts
type Hero = BaseComponent & {
  type: "hero"
  heading: string
  subheading?: string
  cta?: {
    label: string
    action: "link" | "submit"
  }
}
```
---
### 8.3 Text
```ts
type Text = BaseComponent & {
  type: "text"
  content: string
  size: "sm" | "md" | "lg"
}
```
---
### 8.4 Button
```ts
type Button = BaseComponent & {
  type: "button"
  label: string
  variant: "primary" | "secondary"
}
```
---
### 8.5 Card Grid
```ts
type CardGrid = BaseComponent & {
  type: "cardGrid"
  columns: number
  cards: Card[]
}

type Card = {
  title: string
  body: string
}
```
---
## 9. Component Union
```ts
type Component =
  | Navbar
  | Hero
  | Text
  | Button
  | CardGrid
```
---
## 10. Valid Operations
Only the following operations are allowed:
- Add component
- Remove component
- Update component properties
- Update theme tokens
- Reorder components (with invariant checks)
All operations must:
- Produce a diff / patch
- Be validated before application
---
## 11. Explicitly Forbidden Actions
The system must reject:
- Multiple navbars
- Component type mutation
- Theme overrides inside components
- Full document regeneration
- Unscoped AI edits
---
## 12. Determinism Guarantee
Given:
- The same DesignDoc
- The same renderer
The visual output must always be identical.
This is a core promise of the system.

---
## 13. Forward Compatibility
This model is intentionally designed to support:
- Nested layouts
- Multiple pages
- Mobile export
- Figma export
Without breaking existing documents.
---
## 14. Mental Model Summary
- The DesignDoc is the UI
- Editing mutates structure, not pixels
- AI proposes, humans decide
- Determinism beats cleverness
If this document is respected, the system cannot devolve into prompt chaos.