Yes. I’d do a **documentation refactor before you implement the new architecture**. You don't need a huge pile of new docs; you need to make the existing docs describe the _right abstraction_.

Right now, the docs consistently describe GHIcons as a React library first. For example, the README literally says “React icon library,” while the architecture doc already says the SVGs are the source of truth and the long-term goal is framework-independent.

I’d change the docs in roughly this order.

---

# 1. `README.md` — **rewrite**

This is the most important one.

Right now the opening is:

> GHIcons is a React icon library...

That should become something closer to:

> **GHIcons is an open-source collection of Ghanaian cultural icons and symbols, designed for developers.**

Then explain:

```text
GHIcons
├── Canonical SVG icon collection
├── React integration
├── Framework integrations
├── CDN / raw SVG access
└── Developer tooling
```

The README should **not pretend the project is already framework-agnostic in implementation**, though.

I'd say something like:

> GHIcons currently provides a React library, with the icon collection maintained independently of the framework. The project is designed to support additional frameworks and platforms from the same canonical SVG source.

That accurately describes where you are today.

### README sections I'd use

```text
GHIcons
│
├── What is GHIcons?
├── Why GHIcons?
├── Features
├── Installation
│   └── React
├── Usage
├── Icon Collection
├── Accessibility
├── Contributing
├── Roadmap
└── License
```

Eventually the installation section becomes:

```text
Installation

React
Vue
Svelte
Flutter
Web Components
HTML / SVG
```

But **don't document integrations that don't exist yet**.

---

# 2. `DOCUMENTATION.md` — **rewrite significantly**

This is your user-facing documentation.

Currently it's heavily React-oriented:

> Each icon is rendered as a React component...

and examples are all:

```tsx
<GyeNyame />
```

I'd rename its conceptual purpose from:

> GHIcons React Documentation

to:

> **GHIcons Developer Documentation**

Then structure it around the icon system rather than React.

Something like:

```text
# GHIcons Documentation

## Introduction

## Icon Collection

### Categories
### Naming
### Icon metadata

## Using GHIcons

### React
### Raw SVG
### CDN
### Web Components
### Vue
### Svelte
### Flutter

## Icon API

### Size
### Color
### viewBox
### Accessibility

## Icon Metadata

## Downloading Icons

## Accessibility

## FAQ
```

Again, only include framework sections once they actually exist.

The important conceptual change is:

```text
OLD

GHIcons
 ↓
React components


NEW

GHIcons
 ↓
Icons
 ↓
How you consume them
```

---

# 3. `ARCHITECTURE.md` — **rewrite the biggest portion**

This is where I think the most important work is.

Your current architecture is already quite good, but the title/concept is essentially:

> Here's how an SVG becomes a React component.

The document literally has:

```text
SVG → React component → Storybook → npm
```

That needs to evolve.

I'd change the big-picture diagram to:

```text
                    CANONICAL SOURCE
                          │
                    svg/**/*.svg
                          │
                          ▼
                 ICON PROCESSING PIPELINE
                          │
             ┌────────────┼────────────┐
             │            │            │
        Validation   Optimisation   Metadata
             │            │            │
             └────────────┼────────────┘
                          ▼
                   ICON REGISTRY
                          │
             ┌────────────┼────────────┐
             │            │            │
           React         Vue         Svelte
             │
          Flutter
             │
       Web Components
             │
          Raw SVG
             │
           CDN
```

And explicitly establish:

> **The SVG collection is the canonical source of truth. Framework implementations are generated consumers of that source.**

Your existing architecture already says almost exactly this conceptually.

The new document should formalize it.

---

# 4. Add a new `ICON-SPEC.md`

**This is the biggest new document I'd add.**

You currently have an implicit icon specification spread across:

- architecture
    
- SVG validation
    
- `props.ts`
    
- generator scripts
    
- contributing docs
    

That will become problematic once you have multiple consumers.

Create:

```text
docs/ICON-SPEC.md
```

or simply:

```text
ICON-SPEC.md
```

This becomes the **contract for what a GHIcon is**.

For example:

```text
# GHIcons Icon Specification

## Canvas

24 × 24

## viewBox

0 0 24 24

## Colour

currentColor

## Fill

...

## Naming

PascalCase source filenames

## SVG restrictions

- No raster images
- No scripts
- No embedded base64
- ...

## Categories

...

## Metadata

name
slug
category
meaning
keywords
...

## Accessibility

...

## Versioning
```

This is extremely useful because now:

> React API

and

> Icon specification

are separate things.

That's exactly what you need for framework independence.

---

# 5. `CONTRIBUTING.md` — **rewrite parts**

Your architecture goal currently says:

> Contributors should only ever touch SVGs.

That's great, but with the new direction, I'd make the contribution model explicit.

Something like:

```text
# Contributing

## Adding an icon

1. Research the symbol
2. Create SVG
3. Follow ICON-SPEC
4. Add metadata
5. Run validation
6. Open PR

## Adding metadata

## Fixing an existing icon

## Adding a framework integration

## Changing the icon specification

## Adding tooling
```

This distinction becomes important:

### Icon contributor

Touches:

```text
svg/
metadata/
```

### Framework contributor

Touches:

```text
packages/react/
packages/vue/
...
```

### Core maintainer

Touches:

```text
generator
validation
icon specification
release infrastructure
```

That makes the project much easier for outsiders to understand.

---

# 6. `Roadmap.md` — **rewrite**

Definitely.

The current roadmap is still useful, but I'd change the milestones from:

```text
v0.x Foundation
v1.0 Stable
v1.x Growing
v2.x Multi-framework
v3.x Africa
```

to something more architectural.

I'd use:

```text
## v0.x — Foundation

React library + contribution infrastructure

## v0.x — Icon System

Canonical icon specification
Icon manifest
Metadata
Generator improvements

## v1.0 — Stable GHIcons

Stable icon specification
Stable React API
Complete initial Ghanaian collection

## v1.x — Collection & Discovery

More Ghanaian symbols
Website
Search
Download
Metadata

## v2.x — Ecosystem

Vue
Svelte
Flutter
Web Components
Raw SVG
CDN

## v3.x — African Expansion
```

Notice something important:

**The framework work moves slightly later, but the architectural work moves earlier.**

That is the key change.

---

# 7. `Release-Process.md` — **small rewrite**

You don't need to throw this away.

The branch/release strategy is still perfectly reasonable.

But once you have multiple packages, this:

> npm publish

will no longer necessarily mean:

```text
ghicons → npm
```

You'll eventually have:

```text
@ghicons/react
@ghicons/vue
@ghicons/svelte
@ghicons/web
```

So I'd add a section:

```text
## Package Releases

GHIcons consists of independently consumable packages.

Core icon data changes may trigger releases of multiple packages.

Framework-specific changes only require releasing the affected package.
```

**Don't implement this yet**, but document the intended model.

---

# 8. `DEVELOPMENT.md` — update

Your current development docs describe commands like:

```bash
pnpm run generate:icons
pnpm run generate:stories
pnpm run build
```

Keep those.

But introduce the concept of:

```text
Source
 ↓
Validation
 ↓
Generation
 ↓
Framework output
 ↓
Build
```

Eventually you might have commands like:

```bash
pnpm generate
pnpm validate
pnpm generate:react
pnpm generate:manifest
pnpm generate:stories
```

But don't invent commands until you actually implement them.

---

# 9. Add `METADATA.md`

This one is optional, but **I think it would be valuable for GHIcons specifically**.

Because your icons aren't generic geometric icons.

They're cultural symbols.

You already document meanings like:

- Gye Nyame
    
- Sankofa
    
- Duafe
    
- Dwennimmen
    

in your documentation.

Eventually each icon should probably have structured information like:

```yaml
name: GyeNyame
slug: gye-nyame
category: adinkra

meaning: "Except God"

keywords:
  - god
  - supremacy
  - faith

origin:
  culture: Akan

aliases:
  - Gye Nyame
```

But I'd actually **fold this into the Icon Specification initially**, rather than create another document immediately.

Only split it out once the metadata becomes substantial.

---

# So your documentation tree could become

I'd aim for:

```text
docs/
├── README.md
├── DOCUMENTATION.md
├── ARCHITECTURE.md
├── ICON-SPEC.md              ← NEW
├── ROADMAP.md
├── DEVELOPMENT.md
├── CONTRIBUTING.md
├── RELEASE-PROCESS.md
│
└── wiki/
    ├── SVG-Style-Guide.md
    ├── Icon-Categories.md
    └── ...
```

Or, since you already have the wiki structure:

```text
docs/
├── architecture.md
├── icon-spec.md
├── development.md
├── contributing.md
└── release-process.md

wiki/
├── SVG-Style-Guide.md
├── Icon-Categories.md
└── ...
```

---

# But there's one thing I'd _not_ do

Don't start writing documentation for:

> React + Vue + Svelte + Flutter + Web Components + CDN

**right now.**

That would create a lot of documentation for things that don't exist yet.

Instead, document the **contract** that makes those things possible.

The most important new document is therefore:

## `ICON-SPEC.md`

Because right now your implicit contract is basically:

```text
"Here's what our React components look like."
```

You want it to become:

```text
"Here's what a GHIcon is."
```

Then:

```text
React
Vue
Svelte
Flutter
Web Components
CDN
```

are merely different ways of consuming a GHIcon.

That is the conceptual shift I'd make across the entire documentation set.

### My priority order

| Priority | Document             | Action                          |
| -------- | -------------------- | ------------------------------- |
| 🔴 1     | `ARCHITECTURE.md`    | Major rewrite                   |
| 🔴 2     | `ICON-SPEC.md`       | **Create**                      |
| 🔴 3     | `Roadmap.md`         | Major rewrite                   |
| 🟠 4     | `README.md`          | Rewrite positioning             |
| 🟠 5     | `DOCUMENTATION.md`   | Reframe around icons, not React |
| 🟡 6     | `CONTRIBUTING.md`    | Update contribution model       |
| 🟡 7     | `DEVELOPMENT.md`     | Update pipeline                 |
| 🟢 8     | `Release-Process.md` | Small future-proofing changes   |

And importantly, **I wouldn't touch the actual code yet**.

I'd first get these documents aligned around the new architecture. Then we can use the resulting `ICON-SPEC.md` to design the manifest and generator properly, rather than building a "core" package based on assumptions.