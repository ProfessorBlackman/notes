# 🗂️ Local Project & Repo Manager

> A personal desktop app built with **Tauri + React** that serves as a central hub for all your local development projects, letting you see, organize, and jump into every project and its Git repo from one place.

---

## Overview

Managing local projects as a developer is painful. Projects are scattered across folders, Git statuses are unknown until you open a terminal, and jumping into a project requires multiple steps. The **Local Project & Repo Manager** solves this by giving you a single, fast desktop interface to track, inspect, and launch all your projects instantly.

---

## Goals

- Eliminate the need to manually track where projects live on your machine
- See Git status at a glance without opening a terminal
- Jump into any project in one click
- Stay organized with tags, notes, and filters (post-MVP)

---

## MVP Features

### 1. Project Registry

- Scan a chosen root folder (e.g. `~/Projects`) recursively for Git repositories
- Manually add a project by picking any folder from disk
- Manually remove a project from the registry
- Persist the registry locally as a JSON file — no database required

### 2. Project List View

A clean dashboard showing all registered projects, each displaying:

- 📁 **Project name** — derived from the folder name
- 🗺️ **Full path** on disk
- 🌿 **Current Git branch**
- ⚠️ **Dirty/clean status** — number of uncommitted changes
- 🕐 **Last modified date**

### 3. Quick Actions (per project)

One-click actions available on each project:

- **Open in VS Code** — launches the project in your editor
- **Open folder** — opens the directory in File Explorer / Finder
- **Open terminal** — opens a terminal session at the project path

### 4. Search & Filter

- Search projects by name
- Filter by status: **All** / **Dirty** (has uncommitted changes) / **Clean**

---

## Planned Features (Post-MVP)

|Feature|Description|
|---|---|
|Git actions|Pull, push, commit directly from the UI|
|Tags & notes|Add custom metadata to each project|
|Multi-editor support|Open in WebStorm, Neovim, Zed, etc.|
|GitHub / GitLab integration|Clickable remote URL, PR status|
|Stale project tracking|Flag repos with no recent activity|
|Archived projects|Hide projects without deleting them|
|Activity timeline|Visual history of recent work per project|

---

## Architecture

### Tech Stack

|Layer|Technology|
|---|---|
|Frontend|React (TypeScript)|
|Desktop shell|Tauri (Rust)|
|Git operations|`git2` Rust crate|
|File system|`walkdir` Rust crate|
|Data persistence|Local JSON file via `serde_json`|
|Open files/editors|`open` Rust crate|

### Project Structure

```
project-manager/
├── src/                        # React frontend
│   ├── components/
│   │   ├── ProjectList.tsx     # Main list/table of projects
│   │   ├── ProjectCard.tsx     # Individual project row/card
│   │   └── SearchBar.tsx       # Search and filter controls
│   └── App.tsx
│
└── src-tauri/                  # Rust (Tauri) backend
    ├── src/
    │   ├── main.rs
    │   └── commands/
    │       ├── scan.rs         # Scan folders for git repos
    │       ├── git_status.rs   # Read branch + dirty status
    │       └── actions.rs      # Open in editor / folder / terminal
    └── tauri.conf.json
```

### Key Rust Dependencies

```toml
[dependencies]
git2 = "0.18"          # Git repo status, branch, history
serde = "1.0"          # Serialization
serde_json = "1.0"     # JSON persistence for registry
walkdir = "2.4"        # Recursive folder scanning
open = "5.1"           # Open files/folders/editors
tauri = { version = "2.0", features = ["shell-open"] }
```

---

## Build Roadmap

### Phase 1 — MVP

1. Scaffold Tauri + React project
2. Build scan + manual add/remove commands in Rust
3. Persist registry to a local JSON file
4. Display project list in React
5. Wire up Git status reads (branch, dirty check)
6. Add quick action buttons (open editor, folder, terminal)
7. Add search and filter bar

### Phase 2 — Polish

- Improve UI design and responsiveness
- Add loading/error states
- Handle edge cases (missing repos, permission errors)
- Settings screen (choose default editor, root scan folder)

### Phase 3 — Extended Features

- Tags, notes, and custom metadata
- Git actions (pull, push, commit)
- Multi-editor support
- GitHub / GitLab integration

---

## Target User

A solo developer (personal tool) who:

- Has many projects spread across their local machine
- Works with Git daily
- Wants a fast, no-friction way to navigate and monitor their codebase portfolio

---

_Built with Tauri + React • Personal tool • MVP-first approach_


build a high-end, immersive creative agency landing page for **VersaTec Enterprise**. The application features a sophisticated "Dark Luxury" aesthetic combined with modern SaaS design patterns.
VersaTec Enterprise is a tech company in Takoradi, Ghana. I've attached the company profile, logo, and brand identity

### Key Features:

- **Atmospheric Design**: Uses layered radial gradients and blur filters to create a cinematic, deep-space background.
    
- **Glassmorphism UI**: Navigation and contact forms use semi-transparent surfaces with backdrop-blur effects for a premium feel.
    
- **Dynamic Animations**: Leverages motion for smooth entrance animations, floating elements, and interactive hover states.
    
- **Responsive Layout**: A mobile-first approach with a custom navigation menu and adaptive grid structures for services and portfolio works.
    
- **Typography-Driven Hierarchy**: Combines bold display fonts (**Anton**) with elegant serifs (**Playfair Display**) and clean sans-serifs (**Inter**) to create a strong visual rhythm.
    
- **Interactive Portfolio**: Features a "Selected Works" section with oversized numbering and grayscale-to-color transitions on hover.
    

The app is fully responsive and optimized for high-impact visual storytelling.