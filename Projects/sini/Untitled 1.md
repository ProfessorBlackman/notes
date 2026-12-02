Here's what I'd work on next, ranked by how much each would improve the videos.

## Features

1. **Freeform shapes: a `path` element with curves.** This is the biggest gap for illustrated work. The bakery video failed on icing, steam and hands because Sini only has rectangles, circles and lines. A path would also cover:
    - drawn motion paths: a car following a route, which the Tro agent had to compute with trigonometry
    - smoother logos, waves and arrows
2. **Highlighting a region of a screenshot.** Agents have asked for this in both rounds: outline one area and dim the rest, with focusCycle working on screenshot regions too. App demos are Sini's strongest use case, and this is their most common move.
3. **Connectors and particles.**
    - **Connectors:** a line between two elements that follows them as they move. Both the code-to-network and DevFest videos computed this geometry by hand, and the code-to-network patches reached 34 KB because of it.
    - **Particles:** a simple scatter or drift behaviour.
4. **Text measured by its drawn letters, not its layout box.** This is the oldest open limitation, and it makes aligning big type trial and error.

## Better checks

5. **Lint over time:** check elements mid-animation, not just at rest.
6. **Readability of text over images:** the Haiku Ledgerly title sat over the dashboard and nothing flagged it.
7. **The `zoom` transition glitch** from the bakery run, which I haven't reproduced yet.

## Housekeeping (needs you)

- Create GitHub Releases for 0.1.0 to 0.1.2.
- Decide on the FFmpeg licence (it's GPL because of libx264).
- Remove `cinnamon-box/` and `test_project/` from the repo.

**My recommendation:** start with **1 (paths)** and **2 (screenshot highlights)**. Paths open up a whole category of video Sini can't do well today, and highlights polish the category it already does best. Connectors and particles (3) can share most of the path work, so they're a natural follow-on.

Shall I start on paths?

---
Most of what testing turned up is now fixed. Here's what's left, in the order I'd tackle it.

## 1. Test with real assets

Every video so far used placeholder images or a screenshot I generated, so the image side has never met real material. A round with real files would test:

- **Photos:** cropping with a focus point, Ken Burns, and text readable over busy pictures
- **Logos:** your PNG and SVG logos as they actually come
- **Screenshots:** real app screens at odd sizes, and whether OCR finds their labels

This needs you: a few real photos, a logo and an app screenshot, ideally for one of your three briefs (the bakery is a natural fit).

## 2. A design-review step for the AI

In the earlier CLI test round, the best agents critiqued their own contact sheets unprompted, and the weaker ones didn't. Adding a short checklist step to the `create-video` prompt is cheap and should lift Haiku-level results most:

- hierarchy
- one idea per scene
- empty space
- contrast
- pacing

I'd recommended this early on and it hasn't been done yet.

## 3. Audio (needs your decision)

"No audio in v1" was a deliberate choice, but social videos almost always need music. A minimal version would be:

- a background track from your assets, with fade in and out
- a few simple sound effects (clicks, whooshes) tied to cursor taps and transitions

It's a meaningful chunk of work, and it changes the render pipeline, so it's your call whether to do it now.

## 4. Smaller items

- **Masks and cut-outs:** shapes that cut holes in a card. The DevFest agent wanted them for ticket notches.
- **Speed:**
    - lint takes 20–27 s on very large videos (200+ elements)
    - renders are about 10% slower since the determinism fix
- **A showcase:** GIFs from the test videos in the README, to help adoption.

## Housekeeping (needs you)

- Create GitHub Releases for 0.1.0 to 0.1.5.
- Decide on the FFmpeg licence (GPL because of libx264).
- Remove `cinnamon-box/` and `test_project/` from the repo.

**My recommendation:** I'll do **2 (the design-review step)** now, since it's quick and needs nothing from you. Meanwhile, if you can gather real assets for **1**, we run that round next. **Audio** is the biggest open question, so tell me if you want it on the roadmap.