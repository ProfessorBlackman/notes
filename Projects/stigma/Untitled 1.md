# UI Specification

**Deterministic AI Web UI Designer · Internal Engineering Doc**

|||
|---|---|
|Document type|Interface Design Specification|
|Version|V1 · June 2026|
|Status|Draft — Pre-build|
|Audience|Solo developer, Claude Code agent|
|Reference schema|`design-doc.types.ts` (DesignDoc V2)|

---

## 1. Purpose & Design Philosophy

This document defines what the editor UI looks like, which pages it contains, and how each panel relates to the DesignDoc data model. It is the companion document to the Design Model Specification and must be read alongside `design-doc.types.ts`.

> **Aesthetic target:** Dark, editor-grade, VS Code / Figma-influenced. Every panel must feel like a professional tool, not a consumer app. Density over whitespace. Precision over decoration.

Key constraints that shape the UI:

- Every visible element on the canvas is rendered directly from the DesignDoc — no intermediate state
- All user actions produce validated `Patch` objects; nothing mutates the DesignDoc bypassing the patch system
- AI proposals must be previewed before application — the UI must make this distinct and non-destructive
- The History panel is a first-class feature, not an afterthought

---

## 2. Global Shell Layout

The editor is a single-page application with a persistent chrome. All views share the same AppShell.

### 2.1 AppShell Structure

The shell is divided into four fixed zones:

|Zone|Position|Width / Height|Contents|
|---|---|---|---|
|TopBar|Top|Full width · 48px tall|App name, doc title, toolbar actions, user avatar|
|Sidebar|Left|240px fixed|Page navigator, component tree, layer list|
|Canvas|Centre|Remaining width, fills viewport|Live preview of DesignDoc components|
|Inspector|Right|280px fixed|Property panel for the selected component|

> **Note:** Panels are not resizable in V1. Fixed widths eliminate a class of layout bugs and keep the renderer deterministic about available canvas width. Resizable panels are a V1.1 item.

### 2.2 Colour Palette

The palette is intentionally dark with a single blue accent. All values are Tailwind CSS custom properties resolved at the theme level.

|Token|Hex|Usage|
|---|---|---|
|`--bg-base`|`#0D0D14`|Canvas background, outermost shell|
|`--bg-surface`|`#16161F`|Panel backgrounds (Sidebar, Inspector)|
|`--bg-raised`|`#1E1E2E`|Cards, input fields, hover states|
|`--bg-overlay`|`#252535`|Dropdowns, tooltips, context menus|
|`--border`|`#2A2A3D`|All dividers and panel edges|
|`--text-primary`|`#E8E8F0`|Primary readable text|
|`--text-muted`|`#6B6B80`|Labels, placeholders, secondary text|
|`--accent`|`#4F7AE8`|Interactive elements, active states, AI highlight|
|`--accent-dim`|`#1E2D50`|Accent backgrounds (badges, focus rings)|
|`--success`|`#22C55E`|Patch applied, save confirmed|
|`--warning`|`#F59E0B`|AI proposal pending, validation warning|
|`--danger`|`#EF4444`|Validation error, destructive action|

### 2.3 Typography

|Role|Font|Size|Weight|
|---|---|---|---|
|UI chrome labels|Geist Mono|11px|400|
|Panel headings|Geist Sans|12px|600|
|Body / properties|Geist Sans|13px|400|
|Canvas rendering|Resolved from `DesignDoc.theme.typography`|—|—|
|Code / JSON|JetBrains Mono|12px|400|

---

## 3. TopBar

### 3.1 Description

The TopBar spans the full width at 48px height. It is the primary global navigation and action surface. It never scrolls and is always visible.

### 3.2 Zones (left to right)

|Zone|Contents|Behaviour|
|---|---|---|
|Brand|App logo mark (16×16) + "DesignDoc" wordmark|Non-interactive in V1|
|Doc title|Editable text field — `Meta.appName`|Click to edit; saves on blur; AI cannot modify unless authorised|
|Toolbar|Undo · Redo · Preview · Export buttons|Undo/Redo enabled only when history has patches; Export disabled if DesignDoc has validation errors|
|Status badge|Saved / Unsaved / AI Pending indicator|Changes colour: green = saved, amber = pending AI patch|
|Avatar / menu|User initial circle, dropdown for settings|Dropdown: Theme Editor, Keyboard Shortcuts, About|

### 3.3 Toolbar Button States

- **Undo:** disabled when `History.cursor === -1` (pristine document)
- **Redo:** disabled when `History.cursor === History.patches.length - 1` (at head)
- **Preview:** opens an isolated full-screen render of the DesignDoc in a modal overlay
- **Export:** opens the Export modal; shows React + Tailwind code; disabled if any component fails schema validation

---

## 4. Sidebar (Left Panel)

### 4.1 Description

The Sidebar is 240px wide and contains two stacked sections separated by a 1px border divider. Each section scrolls independently if content overflows.

### 4.2 Section: Pages

In V1, this section always contains exactly one page entry. The section exists to establish the pattern for multi-page support in a future version without requiring a structural redesign.

|Element|Behaviour|
|---|---|
|Section header|"PAGES" label in `--text-muted`, 11px monospace, all-caps|
|Page row|Shows `Page.id` (truncated) + page icon. Always selected in V1. Click is a no-op but shows selection highlight.|
|Add page button|Disabled in V1 with tooltip: "Multi-page support coming in V1.1"|

### 4.3 Section: Layers

The Layers section shows the ordered list of components in `Page.components`. This is the primary structural view of the DesignDoc.

|Element|Behaviour|
|---|---|
|Section header|"LAYERS" label + component count badge|
|Component row|Icon (type-specific) + component type label + truncated id. Click selects the component and opens it in the Inspector.|
|Visibility toggle|Eye icon on each row. Click toggles `BaseComponent.visible` via a validated Patch. Invisible rows are dimmed.|
|Drag handle|Appears on hover; drag to reorder components. Emits `reorderComponents` Operation; Navbar cannot move from index 0.|
|Add component button|Fixed at bottom of section. Opens component picker popover with all valid `ComponentType`s.|

### 4.4 Layer Row Visual States

|State|Visual treatment|
|---|---|
|Default|Row background: transparent. Text: `--text-primary`.|
|Hover|Row background: `--bg-raised`. Drag handle visible.|
|Selected|Row background: `--accent-dim`. Left border: 2px solid `--accent`. Text: white.|
|Invisible|Opacity: 40%. Eye icon is crossed-out.|
|AI target|Amber left border (2px, `--warning`). Indicates a pending AI patch targets this component.|

---

## 5. Canvas (Centre Panel)

### 5.1 Description

The Canvas is the live visual preview of the DesignDoc. It renders React components directly from the DesignDoc model. The renderer contains no business logic — it is a pure function of the DesignDoc.

### 5.2 Canvas Layout

|Area|Description|
|---|---|
|Canvas header|32px bar above the frame. Shows current `Page.layout` type and a zoom indicator (fixed 100% in V1).|
|Device frame|A fixed-width white frame (1280px) centred in the canvas background. Represents the rendered page.|
|Component renders|Each component in `Page.components` is rendered in order using its type-specific renderer.|
|Overlay indicators|Selection outline (blue border), AI pending overlay (amber dashed border), invisible indicator (grey diagonal stripes).|

### 5.3 Canvas Interaction

|Action|Result|
|---|---|
|Click a component|Selects it. Highlights the layer in Sidebar. Opens properties in Inspector.|
|Click canvas background|Deselects current selection.|
|Right-click component|Context menu: Duplicate, Delete, Move Up, Move Down.|
|Hover a component|Shows component type label and selection outline on hover.|

> **Note:** The Canvas renderer is read-only in V1. Direct drag-to-resize and drag-to-reposition interactions are out of scope. All structural edits go through the Inspector or the AI Command Bar. This keeps the renderer's surface area minimal and deterministic.

### 5.4 Component Renderers

Each `ComponentType` has a dedicated renderer sub-component. All renderers resolve `SpacingToken`s and `ThemeColor`s through the active Theme before rendering — they never hardcode values.

|ComponentType|Rendered as|Editable on click|
|---|---|---|
|`navbar`|Sticky top bar with title, links, and optional CTA|Selects component; edits via Inspector|
|`hero`|Full-width section with heading, subheading, CTA button|Selects component; edits via Inspector|
|`text`|Block paragraph with size variant applied from theme scale|Selects component; edits via Inspector|
|`button`|Styled button with variant (primary / secondary) and action indicator|Selects component; edits via Inspector|
|`cardGrid`|Responsive grid of Card tiles, columns from `CardGrid.columns`|Click grid to select grid; click card to select card within Inspector|

---

## 6. Inspector (Right Panel)

### 6.1 Description

The Inspector is 280px wide and displays the editable properties of the currently selected component. When nothing is selected, it shows a placeholder. All edits produce validated `Patch` objects via the patch system — the Inspector never directly mutates the DesignDoc.

### 6.2 Empty / No Selection State

When no component is selected, the Inspector shows:

- A muted icon and label: "Select a component to inspect"
- A secondary hint: "Or use the AI Command Bar to describe a change"

### 6.3 Component Selected State

When a component is selected, the Inspector renders in three sections:

|Section|Contents|
|---|---|
|Identity|Component type badge (read-only) + stable ID (truncated, with copy button). Type is immutable — no type selector.|
|Visibility|Toggle switch for `BaseComponent.visible`. Toggle produces a Patch immediately on change.|
|Properties|Type-specific fields rendered as form controls (see 6.4). Each field change produces a validated Patch on blur or on select-change.|

### 6.4 Property Controls by Component Type

#### Navbar

|Field|Control|DesignDoc path|
|---|---|---|
|Title|Text input|`/page/components/{i}/title`|
|Height|Number input (px)|`/page/components/{i}/height`|
|Sticky|Toggle switch|`/page/components/{i}/sticky`|
|Links|Repeatable list: label + href per NavLink; add/remove rows; isActive toggle per row|`/page/components/{i}/links`|

#### Hero

|Field|Control|DesignDoc path|
|---|---|---|
|Heading|Text input|`/page/components/{i}/heading`|
|Subheading|Text input (optional)|`/page/components/{i}/subheading`|
|CTA label|Text input|`/page/components/{i}/cta/label`|
|CTA action|Select: `link` \| `submit`|`/page/components/{i}/cta/action`|

#### Text

|Field|Control|DesignDoc path|
|---|---|---|
|Content|Textarea (plain text only; no markdown)|`/page/components/{i}/content`|
|Size|Segmented control: `sm` \| `md` \| `lg`|`/page/components/{i}/size`|

#### Button

|Field|Control|DesignDoc path|
|---|---|---|
|Label|Text input|`/page/components/{i}/label`|
|Variant|Segmented control: `primary` \| `secondary`|`/page/components/{i}/variant`|
|Action type|Select: `link` \| `submit` \| `scroll`|`/page/components/{i}/action/type`|
|Href (if link)|Text input|`/page/components/{i}/action/href`|
|Target ID (if scroll)|Text input|`/page/components/{i}/action/targetId`|

#### CardGrid

|Field|Control|DesignDoc path|
|---|---|---|
|Columns|Number input (1–6)|`/page/components/{i}/columns`|
|Cards|Repeatable card editor: title + body per card; add/remove; drag to reorder. Cards have stable ids shown as subtle labels.|`/page/components/{i}/cards`|

### 6.5 Margin Bottom

Every component exposes a `SpacingToken` selector at the bottom of the Inspector, shared across all types (part of `BaseComponent`):

- Segmented control: `none` | `sm` | `md` | `lg` | `xl`
- Label shows resolved pixel value in muted text: e.g. "md → 16px" based on `Theme.spacing.unit`

---

## 7. AI Command Bar

### 7.1 Description

The AI Command Bar is a floating panel that appears at the bottom of the Canvas when invoked. It is the primary surface for AI-assisted editing. It follows the principle that **AI proposes, humans decide** — the bar always shows a preview before any patch is applied.

### 7.2 Invoking the Command Bar

|Trigger|Behaviour|
|---|---|
|Keyboard shortcut `⌘K`|Opens the Command Bar in command mode|
|"Ask AI" button in TopBar|Same as `⌘K`|
|No other triggers|The bar does not auto-open or appear unsolicited|

### 7.3 States

|State|Description|
|---|---|
|Idle (closed)|Bar is not visible. Canvas and Inspector are fully interactive.|
|Input|Bar is open. User types a natural language command. Textarea with placeholder: "Describe a change to your design…". Current component context shown as a badge if something is selected.|
|Loading|Submitted command is being processed. Spinner and "Thinking…" label. Submit button disabled. Command text is locked.|
|Preview|AI has returned a Patch proposal. Diff panel shows the proposed changes. User can Apply or Reject.|
|Error|AI returned an invalid or schema-violating patch. Error message shown. User can Edit command or Dismiss.|

### 7.4 Patch Preview Panel

When in Preview state, the Command Bar expands to show a diff-style patch preview:

- Each proposed `Patch` is shown as a row: `path · old value (red) → new value (green)`
- Affected components in the Canvas receive an amber dashed outline and warning badge
- The Sidebar Layer that would be modified receives an amber left border
- "Apply" button is green and prominent
- "Reject" button is subtle (secondary style)
- Keyboard shortcuts: `Enter` to Apply, `Escape` to Reject

> **Architectural invariant:** The AI is never allowed to apply patches directly. Every AI-generated patch must pass through the preview flow, regardless of confidence. This is an architectural constraint, not a UX preference.

### 7.5 Scope Indicators

The Command Bar shows the user what context the AI is operating on:

- No selection: badge reads "Full document"
- Component selected: badge reads the component type and ID, e.g. `hero · cmp_x7a`
- The prompt construction uses this context to scope the AI's patch targets

---

## 8. Theme Editor

### 8.1 Description

The Theme Editor is a modal overlay (full-screen dim + centred panel) opened from the TopBar avatar menu. It provides a structured interface for editing all Theme tokens. Changes produce `Patch` objects against the `/theme` path and preview live on the Canvas behind the overlay.

### 8.2 Sections

|Section|Controls|DesignDoc path|
|---|---|---|
|Colors|5 colour swatches with hex inputs: `primary`, `secondary`, `background`, `surface`, `text`|`/theme/colors/*`|
|Typography|Font family input; base size number; scale number (e.g. 1.25)|`/theme/typography/*`|
|Spacing|Unit number input with px label; live preview of sm/md/lg/xl resolved values|`/theme/spacing/unit`|
|Radius|3 number inputs (px): sm, md, lg; shown with a live border-radius preview swatch|`/theme/radius/*`|

### 8.3 Live Preview

Every token change immediately re-renders the Canvas behind the modal overlay. Changes are not committed to the DesignDoc history until the user clicks "Apply Theme". Closing the modal without applying discards all preview changes.

---

## 9. History Panel

### 9.1 Description

The History Panel is a slide-in drawer from the right edge, 320px wide, that overlaps the Inspector when open. It is opened via a clock icon in the TopBar. It renders the patch log from `DesignDoc.history.patches`.

### 9.2 Patch List

|Column|Contents|
|---|---|
|Timestamp|Relative time label (e.g. "2 min ago"). Hover shows absolute ISO timestamp.|
|Source badge|`USER` badge (blue) or `AI` badge (amber) — from `Patch.source`|
|Operation|`op` + `path` in monospace: e.g. `replace /page/components/0/sticky`|
|Value summary|Old value → new value in muted text. Truncated to 40 chars.|

### 9.3 Cursor Indicator

The current `History.cursor` position is shown as a horizontal rule with label "Current state" through the patch list. Patches above the rule are applied; patches below are undone (available for redo).

### 9.4 Interactions

- Click any patch row to jump the DesignDoc state to that point (time-travel). Requires confirmation dialog.
- Undo / Redo buttons in TopBar move the cursor one step at a time — they do not require the History Panel to be open.

---

## 10. Export Modal

### 10.1 Description

The Export Modal opens from the TopBar "Export" button. It renders the DesignDoc as code and allows the user to copy it. In V1, the only export target is React + Tailwind CSS. React + CSS Modules is present as a disabled option with a "V1.1" badge.

### 10.2 Layout

|Zone|Contents|
|---|---|
|Left panel|Export target selector (React+Tailwind selected; React+CSS Modules disabled). "Copy all" button.|
|Right panel|Syntax-highlighted code preview of the generated output. Read-only. Scrollable. Monospace font.|

### 10.3 Validation Gate

If the DesignDoc fails validation before export (e.g. a `Button` with no action, an empty Navbar title), the Export button in TopBar is disabled with a tooltip: "Fix validation errors before exporting." Validation errors are listed inline in the Inspector when the affected component is selected.

---

## 11. Empty Document State

When the editor loads with a pristine DesignDoc (no components), the Canvas shows a structured empty state rather than a blank screen:

- A centred card with title: "Start building"
- Three quick-start buttons: "Add Navbar", "Add Hero", "Add Card Grid"
- A secondary option: "Describe your page to AI" — opens the Command Bar

The Sidebar Layers section shows zero rows and the "Add component" button is prominently styled (accent background).

---

## 12. Keyboard Shortcuts

|Shortcut|Action|
|---|---|
|`⌘Z`|Undo (move `History.cursor` back)|
|`⌘⇧Z`|Redo (move `History.cursor` forward)|
|`⌘K`|Open AI Command Bar|
|`Escape`|Close AI Command Bar / Theme Editor / Export Modal / History Panel|
|`Delete`|Delete selected component (with confirmation if component is structural)|
|`⌘E`|Open Export Modal|
|`⌘⇧T`|Open Theme Editor|
|`⌘H`|Toggle History Panel|
|`⌘P`|Open Preview (full-screen render)|
|`↑ / ↓`|Move selected component up/down in layer order (with invariant checks)|

---

## 13. Page & View Summary

The application is a single-route SPA. There is no traditional page navigation. All views are enumerated below:

|View|Type|Trigger|Notes|
|---|---|---|---|
|Editor (main)|Persistent layout|`/`|AppShell with TopBar, Sidebar, Canvas, Inspector always visible|
|Theme Editor|Modal overlay|`⌘⇧T` or menu|Full-screen dim; Canvas live-previews behind it|
|AI Command Bar|Floating panel|`⌘K` or button|Bottom of Canvas; does not block Inspector or Sidebar|
|History Panel|Slide-in drawer|`⌘H` or icon|Overlaps Inspector; slides in from right edge|
|Export Modal|Modal overlay|`⌘E` or button|Centred; full-screen dim|
|Preview|Full-screen modal|`⌘P` or button|Renders DesignDoc in isolation; `Escape` to exit|
|Empty state|Canvas sub-state|Auto on load|Shown when `Page.components` is empty|

> There is no "Settings" page, no "Projects" dashboard, and no authentication view in V1. The editor loads directly into a single document. Multi-document and auth flows are V1.1+ concerns.

---

_Deterministic AI Web UI Designer · UI Specification · Internal_