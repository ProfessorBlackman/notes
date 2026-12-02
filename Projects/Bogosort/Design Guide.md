Given the philosophy — _“structure-first, explain don’t hallucinate, useful > impressive”_ — the design system should be:

> **predictable, semantic, and developer-native**

Not just colors — **meaningful tokens tied to how engineers think.**

---
# 1. Design System Philosophy (Anchor This)
Before tokens, this is the rule:
### UI reflects cognition, not decoration
- Blue → system / structure
- Teal → relevance / matches
- Yellow → uncertainty
- Red → breakage risk
- Neutral → everything else
So when a dev scans the UI, they _understand state instantly_.
---
# 2. Color Tokens (Core)
## 🔹 Base Tokens
```json
{
  "bg": {
    "primary": "#0B0F14",
    "secondary": "#111827",
    "tertiary": "#1F2937"
  },
  "text": {
    "primary": "#E5E7EB",
    "secondary": "#9CA3AF",
    "muted": "#6B7280"
  },
  "border": {
    "default": "#374151",
    "subtle": "#1F2937"
  }
}
```
---
## Brand / Action
```json
{
  "primary": {
    "default": "#3B82F6",
    "hover": "#2563EB",
    "active": "#1D4ED8"
  }
}
```
---
## Semantic Intelligence Colors
This is where Bogosort becomes unique.
```json
{
  "semantic": {
    "match": "#22D3EE",       // relevant code
    "insight": "#6366F1",     // explanation layer
    "success": "#10B981",     // confirmed correct
    "warning": "#F59E0B",     // uncertain / partial
    "error": "#EF4444"        // breakage risk
  }
}
```
---
## Special UI Tokens (Signature Feel)
```json
{
  "glow": {
    "primary": "rgba(59, 130, 246, 0.15)",
    "match": "rgba(34, 211, 238, 0.15)"
  }
}
```
Use sparingly → only for:
- selected result
- active reasoning
---
# 3. Typography Tokens
You’re building a _developer tool_, so:
### Font Stack
```js
fontFamily: {
  sans: ["Inter", "system-ui", "sans-serif"],
  mono: ["JetBrains Mono", "Fira Code", "monospace"]
}
```
---
### Sizes
```json
{
  "text-xs": "12px",
  "text-sm": "14px",
  "text-base": "16px",
  "text-lg": "18px",
  "text-xl": "20px",
  "text-2xl": "24px",
  "text-3xl": "30px"
}
```
---
### Semantic Usage
- UI → `sans`
- Code / file paths → `mono`
- Explanations → `sans` (important distinction)
---
# 4. Spacing System (Clean + Predictable)
Stick to 4px grid:
```json
{
  "space": [0, 4, 8, 12, 16, 20, 24, 32, 40, 48]
}
```
---
# 5. Component Tokens
## Card
```json
{
  "card": {
    "bg": "#111827",
    "border": "#1F2937",
    "radius": "12px",
    "padding": "16px"
  }
}
```
---
## Input
```json
{
  "input": {
    "bg": "#0B0F14",
    "border": "#374151",
    "focus": "#3B82F6",
    "text": "#E5E7EB",
    "placeholder": "#6B7280"
  }
}
```
---
## Result Item (VERY IMPORTANT)
```json
{
  "result": {
    "bg": "transparent",
    "hover": "#1F2937",
    "active": "#111827",
    "border": "#374151",
    "highlight": "#22D3EE"
  }
}
```
---
## Alert System (Core to your product)
```json
{
  "alert": {
    "success": "#10B981",
    "warning": "#F59E0B",
    "error": "#EF4444"
  }
}
```
---
# 6. Tailwind Config (Drop-in Ready)
Here’s your actual `tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#0B0F14",
          secondary: "#111827",
          tertiary: "#1F2937"
        },
        text: {
          primary: "#E5E7EB",
          secondary: "#9CA3AF",
          muted: "#6B7280"
        },
        border: {
          DEFAULT: "#374151",
          subtle: "#1F2937"
        },
        primary: {
          DEFAULT: "#3B82F6",
          hover: "#2563EB",
          active: "#1D4ED8"
        },
        semantic: {
          match: "#22D3EE",
          insight: "#6366F1",
          success: "#10B981",
          warning: "#F59E0B",
          error: "#EF4444"
        }
      },

      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"]
      },

      borderRadius: {
        xl: "12px"
      },

      boxShadow: {
        glow: "0 0 0 1px rgba(59, 130, 246, 0.2), 0 4px 20px rgba(59, 130, 246, 0.15)"
      }
    }
  },
  plugins: []
}
```
---
# 7. UI Mapping (THIS is the real power)
Tie tokens directly to your product behavior:
### When user searches:
- matched files → `semantic.match`
- explanation → `semantic.insight`
- high confidence → `semantic.success`
### When showing risk (killer feature):
- maybe breaks → `semantic.warning`
- definitely breaks → `semantic.error`
This aligns perfectly with your core promise:
> “what will break if I change this?”
---
# 8. One Advanced Upgrade (You’ll Thank Me Later)
Add **confidence levels** visually:

|Confidence|Color|
|---|---|
|High|Green|
|Medium|Teal|
|Low|Yellow|

Now your UI doesn’t just _show answers_ —  
it communicates **certainty**.

---
# Final Take
If you implement this system:
- Your UI will feel like a **serious dev tool**
- Not another “AI wrapper”
- And it will reinforce your positioning:
> **Bogosort = understanding systems, not generating code**
---