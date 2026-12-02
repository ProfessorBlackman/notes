Yes — the project actually tracks its own leftover work in docs/future-features.md, kept current by commits through Sept 2026. Here's where things stand:

Confirmed outstanding (per the project's own future-features.md)

1. Three section links are hidden — "Explore services →", "View all work →", "Our process →" have no pages to lead to yet. They were briefly wired to /contact and that was deliberately reverted (bait-and-switch). Restore instructions are written out per-section when those pages exist.
2. No project detail pages. The schema already carries status, kind, outcome, tags for this — unused by the current card, kept on purpose.
3. Work-card images are missing on all 4 projects (Savior Children Foundation, Asoma Coast, Miles, Pasta King) — cards are built to take them, just need image + tint set in the Studio. No code change needed.
4. OG social-preview card renders in the system sans, not Playfair — cosmetic; needs a committed Playfair .woff2 since Satori can't read next/font.
5. Logo is still raster, not vector (logo-mark.png / logo-mark-dark.png), properly keyed and un-premultiplied — good news is this resolves what I flagged in the brand-kit review last time; the glowing gradient logo was replaced with real traced artwork back in commit 4021faf. Vector-izing it is the only thing still open, and it's why the logo won't recolor under Windows forced-colors mode.
6. Smaller: no real-AT (NVDA/VoiceOver) accessibility pass yet, prefers-color-scheme is ignored by design (light is default, dark only via toggle), third legal-doc-type routing isn't dynamic.

One thing worth flagging: the README is stale
git@github.com:ProfessorBlackman/
README.md's "Before deploying" checklist (still all unchecked boxes) is out of date — at least two items are already done per later commits but never got checked off:
- NEXT_PUBLIC_SITE_URL is set in Vercel (commit 5619ee5)
- The revalidation webhook filter now includes legalDocument (same commit)

I can't verify the rest of that checklist (Site settings published, Studio actually deployed to Sanity's hosting, SANITY_REVALIDATE_SECRET set in the hosting env rather than just .env.local) — those are Sanity/Vercel-side state I don't have query access to from here. Worth a quick manual check before the next deploy, and worth deleting or updating that checklist so it doesn't mislead whoever reads it next.

Want me to update the README checklist to match reality, or pick one of the future-features.md items to start on?