# Sini: where things stand

## Done

**Product and design**

- Settled the direction:
    - an open-source engine that renders motion videos from a JSON spec written by an AI, with no video-generation model
    - AI-only workflow: describe → generate → iterate
    - no audio in v1; Docker first, npm later
    - named Sini, licensed Apache-2.0
- Docs:
    - [PRODUCT_DIRECTION.md](https://claude.ai/epitaxy/docs/PRODUCT_DIRECTION.md)
    - [MVP_SPEC.md](https://claude.ai/epitaxy/docs/MVP_SPEC.md)
    - [ARCHITECTURE.md](https://claude.ai/epitaxy/docs/ARCHITECTURE.md)
    - [PROJECT_STRUCTURE.md](https://claude.ai/epitaxy/docs/PROJECT_STRUCTURE.md)
    - [DSL_REFERENCE.md](https://claude.ai/epitaxy/docs/DSL_REFERENCE.md), now at v0.4
- Three rounds of testing by AI agents writing videos. v0.2 and v0.3 were paper tests (no engine). v0.4 used the working tools: 9 videos, none with errors in the final spec, and 7 of 9 hit the requested length exactly.

**Engine (pnpm monorepo, 7 packages)**

- **schema:** the vocabulary, plus a validator that suggests corrections ("did you mean…").
- **core:** compiles a spec into a plan; any moment of the video can be computed directly, and `describeAt` says what's on screen at a given time.
- **runtime + render:** draw each frame in Chromium (driven by Playwright) and encode with FFmpeg. Output is deterministic and byte-identical across runs and worker counts.
- **api, cli, mcp:**
    - project folders, version history and patches
    - lint (safe zone, contrast, reading time, covered text, tiny text…)
    - contact sheets, layout reports and OCR text hotspots
    - 13 MCP tools and a `create-video` prompt
- **The whole DSL renders:**
    - elements: text, image, shape, svg, button, badge, icon, toast, progress, chart, browser and phone devices (screens, overlays, scrolling), group, stack, grid, template, components
    - behaviors: interaction (cursor and finger), navigate, scroll, camera, focusCycle
    - transitions: cut, crossfade, wipe, slide/push, circle, zoom, matchCut
- **Docker:**
    - The image is 940 MB (was 2.67 GB).
    - It writes files as the owner of the mounted folder, so the permission error is gone.
    - MCP works over `docker run -i`.
    - Output is limited-range BT.709 video.
- **Quality:** 104 tests pass, including determinism tests. Every engine gap found through MCP testing is fixed: icons, interactions, patch checks, overlays and toast contrast.

## Remaining

**Needs you**

- Reserve the `sinihq` GitHub org and the `@sini` npm scope.
- Decide on the FFmpeg licence. The bundled FFmpeg is GPL because of libx264; Sini only runs it as a separate program.
- Publish the image. It's set up for GHCR because the Docker Hub `sini` name is taken.
- Remove `cinnamon-box/` and `test_project/` from the repo, as you planned.

**Known limitations (open)**

- **Text boxes measure the layout box, not the drawn glyphs.** With tight line height or italics, the ink can spill outside the box, so overlap checks, `fit: "shrink"` and stack spacing can be slightly off.
- **Lint only checks elements at rest.** Something like a big `trackIn` letter-spacing can briefly push text off-canvas without a warning.
- **Placeholders show no hint on contact sheets.**
- **Lint can't judge design quality.** The contact sheet is still the check.

**Later / roadmap**

- An npm package as an alternative to Docker.
- Audio (deliberately left out of v1).
- A design-review step in the MCP prompt, so the model critiques its own contact sheet against a checklist; the best agents already did this unprompted.
- CI publishing of the image and a release process.
- Rendering is about 10% slower since the determinism fix redraws the whole stage every frame. That cost could be reclaimed with a more targeted fix if it ever matters.

Still open

No freeform shapes (curves, paths) for organic subjects. This is the biggest gap for illustrated work.
No 3D or perspective.
Lines between two points and particles have to be computed by hand.
No highlight for a region of a screenshot, which agents have asked for twice now.
A visual glitch in the zoom transition that I haven't reproduced yet.
