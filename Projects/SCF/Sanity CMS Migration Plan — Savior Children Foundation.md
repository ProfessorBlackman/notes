**Status:** Draft for review

**Date:** 2026-08-17

**Scope:** Move all editorial content in the Next.js app (`app/`, `components/`, `lib/data.ts`) into Sanity, and re-wire the frontend to read from Sanity.

---
## 1. Executive Summary

  

The site currently has **no CMS**. Every word, number, price, FAQ, report entry and image URL is either hardcoded in JSX or sits in a single `lib/data.ts` module. There is no source system to export from — the "source" is the codebase itself, which means:

  

- **Extraction is manual transcription**, not an API dump. Fidelity risk is in human error, not parser bugs.

- **Modeling is a free choice.** We are not inheriting anyone else's content model, so we should model by *meaning*, not by the current section layout.

- **Two things are genuinely urgent** and should not wait for the rest of the plan:

1. **~48 of ~50 images are hosted on `lh3.googleusercontent.com/aida-public/…`** — ephemeral AI-Studio/Figma-generated URLs with no persistence guarantee. If they expire before we mirror them, the content is gone. Download all of them to disk in week one (Phase 3).

2. **`savior-children-foundation/.env.example` contains a real-looking Gemini API key.** It is committed to the repo and currently shows as modified in git. Rotate the key and scrub it from history regardless of this migration.

  

Beyond plumbing, the migration surfaces **content debt**: the site contradicts itself on founding year, child counts, budget allocation percentages, meal costs and contact details (see §4). Single-sourcing these in Sanity is arguably the biggest editorial win of the project — but it requires the foundation to decide which numbers are true. That is a blocking decision, listed in §11.

  

**Recommended shape:** ten typed page singletons + ~15 reusable document types, structured content (no free-form page builder), embedded Studio at `/studio`, assets uploaded to Sanity's CDN, deterministic IDs, NDJSON import via CLI.

  

**Rough effort:** 12–18 working days for one developer, plus foundation stakeholder time for content decisions and PDF sourcing.

  

---

  

## 2. Content Inventory

  

### 2.1 Routes

  

| Route | File | Lines | Client/Server | Content density |

|---|---|---|---|---|

| `/` | [app/page.tsx](../app/page.tsx) | 196 | Server | 5 sections, 3 images, 6 stats |

| `/story` | [app/story/page.tsx](../app/story/page.tsx) | 225 | Client | 5 sections, 5 images, 3 timeline items, 3 values |

| `/programs` | [app/programs/page.tsx](../app/programs/page.tsx) | 395 | Client | 6 sections, 9 images, 6 giving tiers, 3 projects |

| `/transparency` | [app/transparency/page.tsx](../app/transparency/page.tsx) | 428 | Client | 7 sections, 1 image, 3 reports, 3 FAQs, legal block |

| `/financials` | [app/financials/page.tsx](../app/financials/page.tsx) | 277 | Client | 6 sections, 2 images, 4 allocations, 3 reports |

| `/annual-reports` | [app/annual-reports/page.tsx](../app/annual-reports/page.tsx) | 319 | Client | 6 sections, 6 images, 4 reports, 1 testimonial |

| `/volunteer` | [app/volunteer/page.tsx](../app/volunteer/page.tsx) | 359 | Client | 6 sections, 3 images, 4 roles, 5 FAQs, 1 spotlight |

| `/gallery` | [app/gallery/page.tsx](../app/gallery/page.tsx) | 347 | Client | 4 narrative chapters, 15 images |

| `/contact` | [app/contact/page.tsx](../app/contact/page.tsx) | 228 | Client | 6 sections, map embed, 4 FAQs |

| `/donate` | [app/donate/page.tsx](../app/donate/page.tsx) | 366 | Client | 5 sections, 4 images, 3 urgent needs, 2 forms |

  

### 2.2 Global chrome

  

| Component | Content |

|---|---|

| [components/navbar.tsx](../components/navbar.tsx) | Logo, org name, 7 nav links (from `lib/data.ts`), donate CTA |

| [components/footer.tsx](../components/footer.tsx) | Org blurb, 5 quick links, 3 legal links, 2 socials, copyright ("© 2024") |

| [components/chatbot.tsx](../components/chatbot.tsx) | Greeting + 4 quick-reply buttons, 4 suggestion chips, **11 hardcoded keyword→response intents** with button sets |

| [app/layout.tsx](../app/layout.tsx) | Site title + description metadata (duplicated as a raw `<title>` in `<head>` — a bug worth fixing during the rewire) |

  

### 2.3 Structured data already extracted

  

[lib/data.ts](../lib/data.ts) (172 lines) holds: `navLinks` (7), `galleryImages` (14, each with `src`/`alt`/`description`), `volunteerFaqs` (5), `contactFaqs` (4), `urgentNeeds` (3, with `raised`/`goal`/`image`), `timelineItems` (3, with `reverse` layout flag). Everything else is inline in JSX — including two FAQ sets that were never moved out (`/transparency` has 3 local FAQs, `/financials` has 3 local report entries).

  

### 2.4 Assets

  

| Host | Count (approx.) | Risk |

|---|---|---|

| `lh3.googleusercontent.com/aida-public/…` | ~45 | **High — ephemeral generated URLs, no SLA, all served with `referrerPolicy="no-referrer"`** |

| `res.cloudinary.com/dfbctgvvq/…` | 3 | Low — real account, but still an external dependency |

| `public/logo.png` + favicons | 7 | Local, fine |

  

Per-route image counts: home 3, story 5, programs 9, transparency 1, financials 2, annual-reports 6, volunteer 3, gallery 15, donate 4.

  

**No PDFs exist anywhere.** Nine report entries are advertised across three pages with invented file sizes ("4.2 MB", "5.1 MB") and non-functional download buttons. Real PDFs must be sourced from the foundation or the reports must be marked as coming soon.

  

### 2.5 Explicitly out of scope

  

- **Forms.** Donate, contact, volunteer and three newsletter forms are all inert (`onSubmit={e => e.preventDefault()}` or no handler). Their *labels and select options* migrate into Sanity; making them actually submit needs a backend (payment provider, mail service) and is a separate project.

- **`savior-children-foundation/`** — a standalone Vite + `@google/genai` prototype, unrelated to the Next app. Decide whether to delete it; either way, rotate the leaked key.

- **Chatbot intelligence.** Migrating the canned responses into Sanity is in scope. Replacing the keyword matcher with an LLM is not.

  

---

  

## 3. Target Content Model

  

### 3.1 Modeling stance

  

The current pages are bespoke, art-directed layouts (rotated cards, bento grids, sticky columns, masonry). A free-form page builder would let editors break them and would buy freedom nobody has asked for. **Recommendation: one typed singleton per route**, each with named, fixed section objects. Editors change words, numbers and images; layout stays in code.

  

The counter-case: if the foundation expects to add new landing pages (campaigns, appeals) without a developer, add a single generic `landingPage` document with a `sections[]` array *later* — after the ten fixed pages are proven. Don't build both up front.

  

### 3.2 Document types

  

**Page singletons (10)** — `homePage`, `storyPage`, `programsPage`, `transparencyPage`, `financialsPage`, `annualReportsPage`, `volunteerPage`, `galleryPage`, `contactPage`, `donatePage`.

Each holds a `seo` object plus its section objects. Singletons are locked to fixed document IDs and hidden from the "create new" menu via the structure tool.

  

**Global singletons (3)**

  

| Type | Fields |

|---|---|

| `siteSettings` | orgName, logo, tagline, foundingYear, registeredYear, address (structured), phone, whatsapp, emails[] (labelled), visitingHours, mapEmbedUrl, socials[], footerBlurb, legalLinks[], defaultSeo, copyrightLine |

| `navigation` | primary[] (link), footerQuickLinks[], footerLegalLinks[], donateCta |

| `chatbotSettings` | greeting, quickReplies[] (link), suggestionChips[], intents[] (`chatIntent` objects) |

  

**Reusable content documents (~15)**

  

| Type | Purpose | Feeds |

|---|---|---|

| `program` | Education / Nutrition / Healthcare. slug, title, icon, eyebrow, summary, body (PT), heroImage, features[], gallery[], order | home cards, programs page sections, donate purpose select, chatbot |

| `givingTier` | amount, currency, title, description, frequency, program→ref | programs page tiers, financials "impact per dollar", donate presets |

| `project` | Long-term capital projects. title, category, description, image, cta, status | programs page |

| `urgentNeed` | title, slug, description, image, goalAmount, raisedAmount, currency, deadline, active, program→ref | donate page |

| `report` | kind (`impact`\|`financial-audit`\|`program-evaluation`\|`quarterly`), year, title, description, coverImage, **file (PDF asset)**, releaseDate, featured, highlights[] | annual-reports (featured + archive), financials list, transparency teaser |

| `financialPeriod` | year, totalRevenue, currency, growthPercent, programEfficiency, overheadPercent, allocations[], lineItems[], auditor, notes | transparency breakdown, financials figures + bars |

| `impactMetric` | key, value, label, note, icon, order | **single source for 500+, 98%, 100%, 85%, 50+, 8+, 24/7 across home / transparency / donate** |

| `timelineMilestone` | year, title, description, image, order | story page |

| `person` | name, role, organization, photo, bio (PT), kind (`founder`\|`staff`\|`curator`\|`community`) | founder's vision, gallery curator, testimonial attribution |

| `testimonial` | quote (PT), attribution→`person`, context, kind (`volunteer`\|`community`\|`donor`), featured | annual-reports, volunteer spotlight |

| `volunteerRole` | title, kind (`local`\|`international`\|`virtual`\|`skill-based`), description, tags[], skills[], icon, cta, order | volunteer page |

| `galleryChapter` | title, intro, pullQuote, layout (enum), photos[]→`galleryPhoto`, order | gallery page |

| `galleryPhoto` | image (alt + caption), description, tags[], order | gallery grid + modal, reusable elsewhere |

| `faq` | question, answer (PT), audience (`donor`\|`volunteer`\|`visitor`\|`general`), order | volunteer, contact, transparency FAQ sections (all three merge into one type, filtered by audience) |

| `legalRegistration` | jurisdiction, registrationBody, registrationNumber, statusDescription, taxNote, document (PDF) | transparency legal block |

  

**Objects (not documents)** — `seo`, `link` (internal ref \| external URL \| anchor + aria-label), `figure` (image + alt + caption + credit), `sectionHeader` (eyebrow/title/subtitle), `ctaBlock`, `pullQuote`, `featureItem`, `statCard`, `allocationSlice`, `lineItem`, `chatIntent` (keywords[] + response + buttons[]), `formOptions` (select choices for donate purpose / volunteer interest / delivery method / accepted physical items), `migrationMeta` (sourceFile, sourceLine, migratedAt, qualityFlags[]).

  

### 3.3 Modeling rules

  

- **Icons stay constrained.** Every icon field is a `string` with an explicit `options.list` mapped to a `lucide-react` component in a frontend lookup table. Never a free-text icon name — the current pages also mix `lucide-react` with Google `material-symbols-outlined` glyphs; pick one (recommend lucide) during the rewire.

- **Portable Text only for real prose:** founder's vision, program bodies, FAQ answers, report descriptions, testimonial quotes, legal status text. Headings, eyebrows, labels, stat values and button text stay plain strings — Portable Text on a 3-word label is a usability tax on editors.

- **Layout flags don't migrate as data.** `timelineItems[].reverse` and the gallery's `idx % 2 !== 0 ? 'translate-y-8'` offsets are presentation; derive them from array index in the component. `galleryChapter.layout` is the one exception (an enum choosing between the four existing chapter layouts).

- **Numbers become references, not copies.** `impactMetric` and `financialPeriod` exist specifically so "500+ families" and "85% to programs" are entered once.

- **Preserve provenance.** Every migrated document carries `migrationMeta` with its source file and line range. Cheap to add, invaluable during QA.

  

### 3.4 Deterministic ID convention

  

`<type>.<stable-slug>` — e.g. `homePage`, `siteSettings`, `program.education`, `givingTier.education-term-tuition`, `report.2023-impact`, `report.2023-q4-financial`, `galleryPhoto.children-laughing`, `galleryChapter.morning-routine`, `faq.volunteer-minimum-time-commitment`, `impactMetric.families-supported`, `timelineMilestone.2011`, `person.founder`.

  

No random IDs. Reruns must converge.

  

---

  

## 4. Content Debt to Resolve Before Import

These contradictions exist in the code today. Migration forces a decision on each; importing them as-is would bake the inconsistency into the CMS.

| #   | Conflict                               | Locations                                                                                                                                                               |
| --- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|     |                                        |                                                                                                                                                                         |
| 1   | **Founding year: 2011 vs 2014**        | `/story` "ESTABLISHED 2011" + timeline 2011 vs `/` "Empowering Kasoa since 2014" + `/donate` "Year Registered 2014"                                                     |
| 2   | **Children served: 50+ vs 150+ vs 45** | `/` "50+ Children Fed Daily" vs `/programs` "Supporting 150+ children daily" vs `/programs` "45 children entering the new term"                                         |
| 3   | **Budget allocation**                  | `/transparency` 85% programs / 10% facilities / 5% admin vs `/financials` 42/28/18/12 and 85% programs / **15%** overhead                                               |
| 4   | **Meal cost**                          | `/programs` "$20 feeds a child/week, $80/month" vs `/financials` "$50 provides meals for one child for a month" vs chatbot "$50 provides meals for a child for a month" |
| 5   | **Sponsorship price**                  | Chatbot "$35/month partial sponsor" vs `/programs` "$35 routine wellness" — different things at the same price, easy to confuse                                         |
| 6   | **Phone number**                       | `/contact` "+233 24 XXX XXXX" (placeholder) vs `/volunteer` "+233 24 000 0000" (placeholder)                                                                            |
| 7   | **Email domains**                      | `hello@saviorchildren.org` (`/contact`) vs `volunteer@saviorfoundation.org` (`/volunteer`) — two different domains                                                      |
| 8   | **Nine reports, zero PDFs**            | File sizes are fabricated; all download buttons are inert                                                                                                               |
| 9   | **Social links are `#`**               | Footer (Facebook, Instagram), `/contact` (Globe, Instagram, YouTube)                                                                                                    |
| 10  | **Stale copyright**                    | Footer "© 2024" hardcoded                                                                                                                                               |
| 11  | **Auditor claim**                      | `/financials` "Audited yearly by Global Trust Alliance" — needs verification before republishing                                                                        |
| 12  | **Map embed is generic**               | `/contact` iframe uses placeholder coordinates (`0xfdf0f0000000000%3A0x0`), not a real place ID                                                                         |

  

Deliverable: a one-page decision sheet sent to the foundation, answers folded into the transform before import.

  

---

  

## 5. Phase Plan

  

### Phase 0 — Decisions & access (0.5 day + stakeholder wait)

Resolve §11 blockers. Confirm the §4 decision sheet is in flight (it does not block schema work, only final import).

  

### Phase 1 — Provision Sanity (1 day)

- Create a new project (the account's only existing project, `versatec-site`, is unrelated). Datasets: `production` + `staging`.

- Install `sanity`, `next-sanity`, `@sanity/image-url`, `@sanity/vision`, `@portabletext/react` (pin whatever `latest` resolves to and verify Next 16 / React 19 compatibility).

- Embed the Studio at `app/studio/[[...tool]]/page.tsx` via `NextStudio` — one deployment, one auth surface, and Presentation-tool visual editing works without cross-origin setup.

- `sanity.config.ts` with `structureTool` (custom structure for singletons), `visionTool`, later `presentationTool`.

- Env vars: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`, `SANITY_API_READ_TOKEN` (viewer, for drafts), `SANITY_API_WRITE_TOKEN` (**migration only, never in the app runtime**), `SANITY_REVALIDATE_SECRET`.

- Add `cdn.sanity.io` to `images.remotePatterns` in [next.config.ts](../next.config.ts).

- Add CORS origins for localhost + the deployed domain.

  

### Phase 2 — Schema authoring (2–3 days)

- Write every type from §3.2 using `defineType` / `defineField` / `defineArrayMember`.

- Structure tool: singletons as fixed list items; collections (`report`, `faq`, `galleryPhoto`…) grouped and sorted; `faq` filtered by audience; hide singleton create/delete actions.

- Image fields: `hotspot: true` + a required-ish `alt` field. Alt text is not optional for a charity site.

- `sanity schema deploy` (needed before MCP/content tooling touches the dataset), then `sanity schema extract` + `sanity typegen generate` to produce `sanity.types.ts`.

  

### Phase 3 — Asset rescue (1 day) — **do this first, in parallel with Phase 1**

The `aida-public` URLs are the single biggest irreversible risk.

1. Script a crawl of every `src` in `app/`, `components/`, `lib/data.ts` → `migration/extracted/assets/` (largest available original, `Referer` stripped to match `referrerPolicy="no-referrer"`).

2. Deduplicate by content hash — the Cloudinary community photo appears on both `/` and `/financials`.

3. Produce `migration/reports/assets.csv`: local filename, original URL, every source location, current alt text, proposed alt text, chapter/section, HTTP status.

4. Flag any URL that already 404s so it can be re-sourced from the foundation immediately.

  

### Phase 4 — Content extraction (2–3 days)

There is no export API, so this is careful transcription into typed TypeScript fixtures under `migration/extracted/`, one file per route plus `global.ts`. Rules:

- Copy strings verbatim, including HTML entities decoded correctly (`&apos;`, `&amp;`, `&bull;`) and the deliberate curly quotes.

- Record source file + line range per record for `migrationMeta`.

- Where a §4 conflict applies, keep **both** values in the fixture with a `TODO(decision-N)` flag so the decision sheet's answer can be applied in one place.

- Merge duplicated content once, not per page: three FAQ sets → one `faq` collection; nine report entries → one `report` collection (the same 2023 Impact Report appears on `/transparency` *and* `/financials` with different stated file sizes).

  

Review checkpoint: a human reads the fixtures against the rendered pages before anything is written to Sanity.

  

### Phase 5 — Transform (1–2 days)

`migration/scripts/transform.ts` → `migration/import.ndjson`:

- Deterministic `_id`s per §3.4; stable `_key`s on every array member.

- Markdown-ish prose → Portable Text via `@portabletext/markdown` (or hand-authored block arrays — the volume is small enough that hand-authoring is defensible and more faithful).

- Images emitted as `{"_type":"image","alt":"…","_sanityAsset":"image@file:///abs/path.jpg"}`; PDFs as `file@file:///…` once real files exist.

- References emitted as deterministic `_ref` values — no fetch-then-create.

- Unset empty fields; never `null` or `""`.

- Validate against the schema in-process before writing (schema validation rules do **not** run on API writes) and emit `migration/reports/validation.json`.

  

### Phase 6 — Import (0.5 day)

1. Dry run into `staging`: `npx sanity@latest dataset import migration/import.ndjson staging --replace`.

2. Inspect in Studio; fix; rerun (idempotent by construction).

3. Import to `production` once staging is signed off. Pause any webhooks first.

Write order is handled by the CLI's weak-reference pass, but keep the NDJSON ordered assets → shared refs (`person`, `program`, `impactMetric`, `galleryPhoto`) → collections → page singletons for readability.

  

### Phase 7 — Frontend rewire (3–4 days) — the largest engineering slice

This is more than swapping data sources. Three structural fixes come with it:

  

1. **Delete the fake loading states.** Eight of ten pages are `'use client'` purely to run `useEffect(() => setTimeout(() => setIsLoading(false), 1200))` and render skeletons against data that was already in the bundle. Replace with server components fetching from Sanity, `<Suspense>` boundaries, and the *existing* `Skeleton` component as real fallbacks. This is a genuine performance and SEO improvement, not just refactoring.

2. **Split client interactivity out.** FAQ accordions, the donate form's tab/amount state, the gallery modal and the chatbot stay client components, but receive content as props from server parents.

3. **Replace index-based coupling.** `/gallery` hardcodes `images[0]`…`images[13]` with inline captions keyed on index (`idx === 10 ? "The daily championship." : …`). Drive it from `galleryChapter.photos[]` so adding a photo can't silently shuffle four chapters.

  

Mechanics: co-locate GROQ in `sanity/queries/` using `defineQuery` for TypeGen; one query per route returning that route's whole payload; `next-sanity` client with tag-based caching; `@sanity/image-url` for responsive images; `@portabletext/react` with a shared component map. Then **delete `lib/data.ts`** and the dead `selectedImage` state in [lib/store.ts](../lib/store.ts).

  

### Phase 8 — Editing experience (1–2 days, optional but recommended)

- `presentationTool` + `@sanity/visual-editing` + draft-mode route handlers → click-to-edit from the rendered page. For a small non-technical editorial team this is the difference between the CMS being used and being abandoned.

- Webhook → `app/api/revalidate/route.ts` using `parseBody` from `next-sanity/webhook` + `revalidateTag`, so publishes appear without a redeploy.

- Roles: administrator for staff, editor for content contributors.

  

### Phase 9 — Validation (1 day)

See §7.

  

### Phase 10 — Cutover & handover (1 day)

- Content freeze is trivial here (no live CMS to drift), so cutover is a normal deploy.

- **No redirects needed** — every route keeps its path. Verify anyway with a crawl.

- Rotate the leaked Gemini key; scrub it from git history; decide `savior-children-foundation/`'s fate.

- Write a short editor guide: how to log in, what each singleton controls, how to add a report/photo/FAQ, why alt text matters, what *not* to touch.

  

---

  

## 6. Source → Target Mapping (abridged)

  

| Source | Target |

|---|---|

| `lib/data.ts` `navLinks` | `navigation.primary[]` |

| `lib/data.ts` `galleryImages[14]` | 14 × `galleryPhoto` + 4 × `galleryChapter` |

| `lib/data.ts` `volunteerFaqs[5]` | 5 × `faq` (`audience: volunteer`) |

| `lib/data.ts` `contactFaqs[4]` | 4 × `faq` (`audience: visitor`) |

| `/transparency` inline `faqs[3]` | 3 × `faq` (`audience: donor`) |

| `lib/data.ts` `urgentNeeds[3]` | 3 × `urgentNeed` |

| `lib/data.ts` `timelineItems[3]` (drop `reverse`) | 3 × `timelineMilestone` |

| `/` program cards ×3 + `/programs` sections ×3 | 3 × `program` (merged) |

| `/programs` tiers ($50, $120, $20, $80, $300, $35) + `/financials` impact ($50, $250, $1,000) | `givingTier` collection (dedupe + resolve §4.4) |

| `/programs` long-term projects ×3 | 3 × `project` |

| `/transparency` reports ×3 + `/financials` reports ×3 + `/annual-reports` featured + archive ×3 | `report` collection (dedupe: 2023 Impact Report is listed twice with different sizes) |

| `/financials` figures + allocations + `/transparency` breakdown | 1 × `financialPeriod` (year 2023) |

| Stats: 500+, 98%, 100%, 85%, 50+, 10+, 8+, 24/7, 150+ | `impactMetric` collection (resolve §4.2, §4.3) |

| `/transparency` legal block (DSW/GHA/2021/0432) | 1 × `legalRegistration` |

| `/annual-reports` testimonial (Nana Kwame Mensah) | 1 × `testimonial` + 1 × `person` |

| `/volunteer` spotlight (Elena Rodriguez) | 1 × `testimonial` + 1 × `person` |

| `/gallery` curator (Kwame Mensah) | 1 × `person` (`kind: curator`) |

| `/story` founder's vision | `storyPage.founderSection` + 1 × `person` (`kind: founder`) |

| `/volunteer` opportunity cards ×4 | 4 × `volunteerRole` |

| `/volunteer` 3-step process, `/donate` accepted items ×6, form select options | Page singleton fields / `formOptions` objects |

| `components/footer.tsx`, `navbar.tsx`, `app/layout.tsx` metadata | `siteSettings` + `navigation` |

| `components/chatbot.tsx` (11 intents, 4 chips, greeting) | `chatbotSettings.intents[]` |

| Hero/section copy, headings, quotes, CTAs per page | Corresponding page singleton section objects |

| Layout flags (`reverse`, `translate-y-8`, `rotate-2`, colour tokens) | **Not migrated** — stays in code |

  

---

  

## 7. Validation Checklist

  

- [ ] Document counts match the inventory: 10 page singletons, 3 global singletons, 3 `program`, 3 `project`, 3 `urgentNeed`, 3 `timelineMilestone`, 4 `volunteerRole`, 4 `galleryChapter`, 14 `galleryPhoto`, 12 `faq`, ≥7 `report`, 1 `financialPeriod`, 1 `legalRegistration`, ≥4 `person`, ≥2 `testimonial`.

- [ ] Every image is a `cdn.sanity.io` asset — `grep -r "aida-public\|res.cloudinary" app components lib` returns nothing.

- [ ] Every image asset has non-empty `alt`.

- [ ] Every Portable Text field is an array of blocks, never an HTML/Markdown string.

- [ ] Every `_ref` resolves to an existing document (`npx sanity@latest documents validate`).

- [ ] Every §4 conflict has one agreed value, present once.

- [ ] Each `report` either has a real PDF asset or an explicit `status: coming-soon` that the UI honours (no dead download buttons).

- [ ] Side-by-side screenshot diff of all ten routes, pre- vs post-migration, desktop + mobile.

- [ ] All ten routes return 200; no console errors; no hydration warnings.

- [ ] Lighthouse/CWV not regressed — expect an *improvement* from removing the artificial 1.0–1.5s skeleton delays.

- [ ] `lib/data.ts` deleted; no imports remain.

- [ ] Editing a field in Studio and publishing updates the live page without a redeploy.

- [ ] Migration report filed with skipped content and open editorial tasks.

  

---

  

## 8. Repo Layout

  

```text

sanity/

schemaTypes/ # documents/ objects/ index.ts

queries/ # defineQuery GROQ, one file per route

lib/ # client.ts, image.ts, live.ts, fetch helpers

structure.ts

sanity.config.ts

sanity.cli.ts

sanity.types.ts # generated by TypeGen — committed

app/studio/[[...tool]]/page.tsx

app/api/revalidate/route.ts

app/api/draft-mode/enable/route.ts

migration/

extracted/ # transcribed fixtures + downloaded assets (gitignored except fixtures)

transformed/ # gitignored

reports/ # assets.csv, validation.json, quality-issues.md (committed)

scripts/ # crawl-assets.ts, transform.ts, validate.ts

import.ndjson # gitignored

docs/sanity-migration-plan.md

```

  

Commit scripts, fixtures, mapping docs and reports. Gitignore downloaded binaries, generated NDJSON and all tokens.

  

---

  

## 9. Risk Register

  

| Risk | Severity | Mitigation |

|---|---|---|

| `aida-public` image URLs expire before mirroring | **Critical** | Phase 3 runs in week one, in parallel with setup |

| Leaked Gemini API key in committed `.env.example` | **High** | Rotate immediately; scrub history; independent of this migration |

| Transcription drift (manual extraction) | High | Typed fixtures + human review checkpoint + screenshot diff |

| Foundation can't resolve §4 conflicts quickly | Medium | Schema and frontend work proceed on staging; conflicts block only final production import |

| No real PDFs for 9 advertised reports | Medium | Model `status`; render honestly rather than fake download buttons |

| Client→server component refactor breaks interactivity | Medium | Phase 7 route-by-route, each with its own screenshot diff |

| Editors reshape art-directed layouts | Low | Typed sections, no free-form builder, constrained icon lists |

| Studio deployed with an over-privileged token | Low | Write token lives only in the migration script's local env |

  

---

  

## 10. Effort Estimate

  

| Phase | Days |

|---|---|

| 0 Decisions & access | 0.5 |

| 1 Provision Sanity | 1 |

| 2 Schema authoring | 2–3 |

| 3 Asset rescue | 1 |

| 4 Content extraction | 2–3 |

| 5 Transform | 1–2 |

| 6 Import | 0.5 |

| 7 Frontend rewire | 3–4 |

| 8 Editing experience | 1–2 |

| 9 Validation | 1 |

| 10 Cutover & handover | 1 |

| **Total** | **14–19 developer-days** |

  

Phases 1 and 3 overlap; phases 2 and 4 can overlap with two people. Excludes foundation stakeholder time for §4 decisions and PDF sourcing.

  

---

  

## 11. Blocking Decisions Needed Before Coding

  

1. **Sanity project & plan** — create a new project under org `oynQRtjuk`, or a fresh org? Free plan limits (users, datasets, API CDN) vs Growth?

2. **Studio hosting** — embedded at `/studio` in this Next app (recommended), or a separately deployed Studio?

3. **Studio access** — who are the editors, and what roles do they get?

4. **Page-builder freedom** — confirm typed sections only (recommended), or does the foundation expect to add whole new pages unaided?

5. **Real PDFs** — do the nine advertised reports exist? If not, do we render "coming soon" or remove the sections?

6. **Real contact details** — the phone numbers are placeholders and there are two email domains. Which are live?

7. **Localization** — English only, or plan for Twi/other locales? Retrofitting localization is expensive; deciding now is cheap.

8. **Donation currency** — the site mixes USD ($) and GHS. Is USD canonical with GHS for local giving, or does it depend on the payment provider (undecided)?

9. **`savior-children-foundation/`** — delete, keep as a prototype, or fold the Gemini chatbot into the main site?

10. **Icon system** — standardise on `lucide-react` and drop the Google `material-symbols-outlined` stylesheet from [app/layout.tsx](../app/layout.tsx)? Currently both are loaded.

  

---

  

## 12. Recommended First Actions

  

1. **Today:** rotate the Gemini key in `savior-children-foundation/.env.example`.

2. **Today:** run the asset crawl (Phase 3) — every day of delay risks losing images.

3. **This week:** answer §11 items 1–4 and send the §4 decision sheet to the foundation.

4. **Then:** Phase 1 + Phase 2, against a `staging` dataset.