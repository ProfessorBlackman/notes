Source of truth for implementation. Derived from `idea.md` plus the four design files,
with the contradictions between them resolved. Where `idea.md` and this document
disagree, this document wins.

**Status:** pre-implementation. No code exists yet.
**Context:** solo build, no hard deadline. Web first, mobile later.

---

## 0. Locked decisions

| Decision | Choice |
|---|---|
| Primary object | **Journey** — user-facing language everywhere. No "Course" in the UI. |
| Journey shape | **Linear spine + optional side quests.** Not a free-form DAG. |
| Visual direction | **Hybrid** — flat/calm learning surfaces, 3D Ollie for moments. |
| Platform | Next.js + TypeScript web first. Flutter/Riverpod after the API stabilises. |
| Backend | FastAPI + SQLAlchemy 2.x (async) + Alembic. |
| Data / auth / files | Supabase: Auth (JWT verified by FastAPI), Postgres (direct, not PostgREST), Storage (uploads). |
| Challenge types (MVP) | **MCQ + true/false only.** Deterministic grading. |
| AI routing | LiteLLM. Sonnet 5 for structure + lessons; Haiku 4.5 for bulk challenge generation. |
| Background work | arq + Redis. Generation is a multi-minute job, never a request. |

### Terminology

Internal models may be named freely; these are the strings users see.

| Concept | User-facing | Internal |
|---|---|---|
| The whole thing | Journey | `journey` |
| A step on the map | Lesson / Challenge / Side quest / Milestone | `node` (with `kind`) |
| Content of a lesson | — (just the lesson) | `lesson_unit` + `blocks` |
| Skill being tracked | Topic | `topic` |
| Container of progress | Mastery | `topic_mastery` |

CTA verbs, from the component library: **Start learning**, **Continue quest**, **View details**.
"Quest" survives only as a CTA flavour word — it is never a noun in the data model.

---

## 1. The journey map, concretely

`idea.md` §2 sketches a branching map; the lesson screen in `design_direction.png`
shows a flat numbered list. Resolution:

- Every journey has **one ordered spine** of required nodes (`position` 1..n).
- Any spine node may have **side quests** attached (`parent_node_id`, `required = false`).
- A spine node is unlocked when the previous spine node is complete. Side quests unlock
  with their parent and never block progress.
- The final spine node is always a `milestone` — the Final Challenge.

This renders as a map (vertical trail, side branches budding off it) while remaining an
ordered list underneath. Progress is unambiguous, "one obvious next step" always resolves,
and the AI only has to emit a sequence plus optional attachments — not a valid dependency
graph.

```
  🌲 Foundations              (lesson, position 1)
       │
       ▼
  🏕️ Core Concepts            (lesson, position 2)
       │└── 🔍 Deep dive      (side_quest, optional)
       ▼
  ⚔️ Checkpoint               (challenge, position 3)
       │
       ▼
  🏔️ Mastery                  (milestone, position 4)
```

---

## 2. Data model

Postgres. All ids `uuid` (`gen_random_uuid()`). All timestamps `timestamptz`.

### Identity

**`profiles`** — mirrors `auth.users`, one row per user.
`id` (PK, = auth.users.id) · `display_name` · `avatar_url` · `timezone` (IANA, for streaks)
· `daily_goal_minutes` · `difficulty_preference` · `theme` (`light|dark|system`) · `created_at`

### Ingestion

**`sources`**
`id` · `owner_id` · `kind` (`pdf|url`) · `origin` (filename or URL) · `storage_path`
· `extracted_text` · `char_count` · `content_hash` (sha256 of normalised text)
· `status` (`pending|extracting|extracted|failed`) · `error` · `created_at`

`content_hash` is indexed so identical uploads skip re-extraction. Extraction is cached
across users; *generation* is not (it is personalised).

### Journey structure

**`journeys`**
`id` · `owner_id` · `source_id` · `title` · `description` · `estimated_minutes`
· `difficulty` (`beginner|intermediate|advanced`)
· `goal` (`understand|exam|work|practical`) · `experience_level` · `minutes_per_day`
· `status` (`draft|generating|ready|failed|archived`)
· `created_at` · `last_activity_at`

**`objectives`** — `id` · `journey_id` · `text` · `position`

**`topics`** — the unit mastery is measured against.
`id` · `journey_id` · `name` · `slug` · `position`

**`nodes`**
`id` · `journey_id` · `position` · `kind` (`lesson|challenge|side_quest|milestone`)
· `required` (bool) · `parent_node_id` (nullable) · `title` · `summary`
· `estimated_minutes`

**`node_topics`** — `node_id` · `topic_id` (a lesson may cover several topics)

**`lesson_units`** — `id` · `node_id` · `blocks` (jsonb)

`blocks` is an ordered array of typed blocks, matching `idea.md` §3:

```json
[
  {"kind": "explanation",  "text": "..."},
  {"kind": "key_concepts", "items": [{"term": "...", "definition": "..."}]},
  {"kind": "example",      "title": "...", "text": "..."},
  {"kind": "note",         "text": "..."},
  {"kind": "remember",     "items": ["..."]},
  {"kind": "related",      "items": [{"topic_id": "...", "label": "..."}]}
]
```

One jsonb column instead of a table per block type. The renderer maps `kind` → component;
unknown kinds are skipped, so adding block types later is not a migration.

### Challenges

**`challenges`**
`id` · `journey_id` · `topic_id` · `node_id` (nullable — null = pool, for daily/reinforcement)
· `kind` (`mcq|true_false`) · `difficulty` (smallint 1–5)
· `prompt` · `options` (jsonb `[{key, text}]`) · `correct_keys` (text[])
· `explanation` · `source_excerpt` · `created_at`

`source_excerpt` grounds the question in the material — used for the "look at that concept
again" affordance and for spotting hallucinated questions.

**`attempts`**
`id` · `user_id` · `challenge_id` · `topic_id` (denormalised — mastery queries hit this hard)
· `selected` (jsonb) · `is_correct` · `difficulty` (denormalised at attempt time)
· `time_ms` · `context` (`lesson|daily|reinforcement`) · `created_at`

Attempts are append-only. Everything about progress is derivable from them.

### Progress

**`node_progress`** — PK (`user_id`, `node_id`)
`status` (`locked|available|in_progress|complete`) · `first_viewed_at` · `completed_at`

Keyed by user even though journeys are single-owner in the MVP. It costs nothing now and
is the difference between a two-hour and a two-week migration when journey sharing lands.

**`topic_mastery`** — PK (`user_id`, `topic_id`)
`score` (numeric 0–1) · `current_difficulty` (smallint) · `attempts_count` · `correct_count`
· `max_difficulty_correct` (smallint) · `consecutive_correct` · `consecutive_wrong`
· `last_attempt_at` · `next_review_at` (nullable)

**`user_stats`** — PK `user_id`
`xp` · `level` · `streak_current` · `streak_longest` · `last_active_date` (date, user's tz)
· `total_learning_minutes`

**`xp_events`** — `id` · `user_id` · `amount` · `reason` · `ref_type` · `ref_id` · `created_at`
Unique on (`user_id`, `reason`, `ref_type`, `ref_id`) so XP award is idempotent and auditable.

### Jobs

**`generation_jobs`**
`id` · `journey_id` · `phase` (`analyze|generate`) · `status` (`queued|running|done|failed`)
· `steps` (jsonb) · `error` · `model` · `tokens_in` · `tokens_out` · `cost_cents`
· `started_at` · `finished_at`

`steps` drives the Step 2 screen verbatim:

```json
[{"key": "read",      "label": "Reading your material",   "status": "done"},
 {"key": "concepts",  "label": "Finding key concepts",     "status": "done"},
 {"key": "path",      "label": "Creating your learning path", "status": "running"},
 {"key": "challenges","label": "Preparing challenges",     "status": "pending"},
 {"key": "personal",  "label": "Personalizing your journey","status": "pending"}]
```

---

## 3. Generation pipeline

Two phases, split at the configure step — `idea.md` §8 analyses *before* asking for goal /
level / time, and that ordering is worth keeping: the config screen can show what was
actually found, and the expensive personalised generation only runs on material the user
has seen and accepted.

### Phase A — Analyse (on submit)

1. **Store.** PDF → Supabase Storage. URL → fetch server-side.
2. **Extract.** PDF via PyMuPDF. URL via trafilatura with a readability fallback.
3. **Gate.** If extracted text density is near zero, the PDF is scanned → fail with a clear
   message ("This looks like a scanned document — I can't read it yet"). OCR is Phase 2.
4. **Chunk** (~1500 tokens, overlapping) and hash.
5. **LLM pass 1 — outline.** Structured output: `title`, `description`, `objectives[]`,
   `topics[]`, `difficulty`, `estimated_minutes`.

Result: a `draft` journey the user can see before committing.

### Phase B — Generate (on configure)

6. **LLM pass 2 — structure.** Given topics + goal + level + minutes/day, emit the spine:
   ordered nodes, each mapped to topics, sized so a node is roughly one sitting.
7. **LLM pass 3 — lessons.** Per node, in parallel, grounded in the retrieved chunks for
   that node's topics. Emits `blocks`. Transform the material — do not restate the PDF.
8. **LLM pass 4 — challenges.** Per topic, in parallel: ~8 challenges spread across
   difficulty 1–5, each carrying `source_excerpt`.
9. **Validate.** Schema-check every object; assert `correct_keys ⊆ options[].key`; reject
   duplicate stems; assert every topic has ≥1 challenge at difficulty ≤2 and ≥1 at ≥4.
   Regenerate the failing unit once, then fail the job with detail.
10. **Persist**, set `status = ready`.

### Constraints

- Every LLM call uses structured output against an explicit JSON schema. No prose parsing.
- Source cap: 2 MB / ~150k characters. Above that, truncate and tell the user what was used.
- Per-user daily generation quota (start at 5) and a per-job cost ceiling; both recorded
  on `generation_jobs`.
- Steps write to the job row as they complete, so progress is real, not simulated.

### Progress delivery

`GET /journeys/{id}/generation/stream` — SSE, emits the `steps` array on change.
Client falls back to polling the same shape at 2s. The generation screen must survive a
refresh: on mount, read the job, then subscribe.

---

## 4. Mastery, adaptivity, XP

Concrete formulas, so the UI numbers mean something.

### Mastery

Difficulty-gated exponential moving average, per (user, topic):

```
score ← score + α · (correct ? 1 : 0 − score),    α = 0.35
score ← min(score, cap[max_difficulty_correct])
cap = {0: 0.25, 1: 0.40, 2: 0.60, 3: 0.80, 4: 0.90, 5: 1.00}
```

The cap is the whole point. It is what makes "Mastery: 71%" mean something that
"Completed: 63%" does not — you cannot reach high mastery by only ever answering easy
questions. A topic is **mastered** at `score ≥ 0.80`.

**Journey mastery** = mean of topic scores, weighted by how many nodes cover each topic.
Displayed alongside, never instead of, completion.

### Adaptive difficulty

Per (user, topic), starting at 1 / 2 / 3 for beginner / intermediate / advanced:

- 2 consecutive correct → `current_difficulty + 1` (cap 5), reset counter
- 2 consecutive wrong → `current_difficulty − 1` (floor 1), reset counter

**Selection:** prefer an unseen challenge for the target topic at `current_difficulty`;
fall back to ±1; then to least-recently-attempted. If any topic in the journey sits below
0.5, one challenge in three is drawn from that topic instead — this is the weak-area
injection that makes the system feel like it is paying attention.

### Spaced reinforcement

Schema is in place from day one; the surface ships in Phase 2.

- answered wrong → `next_review_at = now + 2 days`
- right after a previous wrong → `+7 days`, then `+21 days`
- right and never wrong → `null`

The daily challenge draws from due reviews first, then from the weakest topic.

### XP and levels

| Event | XP |
|---|---|
| Lesson complete | 20 |
| Correct challenge | 10 (+5 if difficulty ≥ 4) |
| Incorrect challenge | 2 |
| Topic mastered | 100 |
| Side quest complete | 30 |
| Journey complete | 250 |
| Streak day | 15 |

Awarding 2 XP for a wrong answer is deliberate: *challenge, don't punish*.

`xp_for_level(n) = round(100 · (n−1)^1.5)` → L2 at 100, L5 at 800, L12 at ~3650.
Level is derived from total XP, never stored as truth.

### Streaks

A day counts when the user completes ≥1 lesson or ≥1 challenge. Evaluated against
`profiles.timezone`, not UTC — otherwise users lose streaks at the wrong midnight.
`last_active_date` is a date in that timezone; a gap of exactly 1 day extends, more resets.

---

## 5. API surface

All routes under `/api/v1`. Supabase JWT in `Authorization: Bearer`; FastAPI verifies
signature against the project JWKS and resolves `profiles.id`.

**Auth / profile**
```
GET   /me
PATCH /me                      display_name, avatar_url, timezone, daily_goal_minutes, theme
DELETE /me                     hard delete, cascades
```

**Creating a journey**
```
POST  /sources                 multipart PDF | {url}  → 202 {source_id, journey_id, job_id}
GET   /journeys/{id}/generation          job snapshot
GET   /journeys/{id}/generation/stream   SSE
POST  /journeys/{id}/configure {goal, experience_level, minutes_per_day} → 202, starts Phase B
```

**Journeys**
```
GET   /journeys                          list + progress summary
GET   /journeys/{id}                     overview: objectives, topics, mastery
GET   /journeys/{id}/map                 nodes + per-user status, spine and side quests
PATCH /journeys/{id}                     title, archived
DELETE /journeys/{id}
```

**Learning**
```
GET   /nodes/{id}                        lesson blocks; marks in_progress
POST  /nodes/{id}/complete               → {xp_awarded, next_node_id, mastery_delta}
GET   /nodes/{id}/challenge              next adaptive challenge for this node
POST  /challenges/{id}/attempt  {selected} → {is_correct, correct_keys, explanation,
                                              xp_awarded, mastery, next}
```
Grading is server-side. `correct_keys` is never sent before an attempt.

**Progress & dashboard**
```
GET   /dashboard               continue-journey card, today's challenge, stats, recent
GET   /progress                stats, active journeys, per-topic mastery bars
GET   /daily-challenge         reinforcement- and weakness-aware pick
```

**Deliberately absent in MVP:** explore/search/social/sharing/payments.

---

## 6. Screens

The 13 from `idea.md` §18, with what each actually needs.

| # | Screen | Data | Notes |
|---|---|---|---|
| 1 | Dashboard | `/dashboard` | Continue-journey card dominates. Today's challenge second. Stats third. |
| 2 | Create Journey | — | PDF drop or URL paste. One primary action. |
| 3 | Generating | SSE job | Real steps. Survives refresh. Ollie's moment. |
| 4 | Journey Overview | `/journeys/{id}` | Title, description, objectives, time, difficulty, Begin. |
| 5 | Journey Map | `/journeys/{id}/map` | Vertical trail, side quests budding off. Current node obvious. |
| 6 | Lesson | `/nodes/{id}` | Calm. Block renderer. No gamification chrome competing with the text. |
| 7 | Challenge | `/nodes/{id}/challenge` | One question, large options, no timer. |
| 8 | Feedback | attempt response | Immediate. Explanation always shown, right or wrong. |
| 9 | Journey Complete | — | Confetti, mastery summary, what's next. |
| 10 | My Journey | `/progress` | Streak, XP, level, active journeys, mastery bars. |
| 11 | Explore | — | **MVP: stub.** See §7. |
| 12 | Profile | `/me` | Avatar, name, level, XP, streak, stats. |
| 13 | Settings | `/me` | Account, daily goal, difficulty, reminders, light/dark. |

### Build order

3 and 8 are the two screens that decide whether the product feels alive. Build
6 → 7 → 8 → 5 → 1 first, against seeded data, before wiring generation.

---

## 7. Resolving the rest of the design/doc conflicts

**Explore.** `idea.md` puts it in primary nav (§18) but in Phase 4 (§17). Resolution: the
nav slot exists, and in the MVP it shows a "What do you want to learn?" prompt that routes
into Create Journey, plus example source suggestions. No catalogue, no marketplace. The
long-term version in §9 is a prompt, not a course grid — the stub is already the right shape.

**Pricing / marketing stats.** `design_idea.png` has a Pricing nav item and "10,000+ learners
/ 4.9 rating". Out of MVP scope, and the stats must not ship as real claims. The marketing
site is a separate deliverable from the app; keep them in one Next.js project but treat
the landing page as content, built last.

**"My Courses" / "Create a Course".** Renamed to My Journeys / Create Journey. The designs
predate the §18 decision.

**Linear lesson sidebar.** Kept — it is the spine, rendered as a list inside a lesson.
The map view is the same data rendered as a trail. Two views, one structure.

**Visual fidelity.** Learning surfaces (6, 7, 8) follow `Owllix Foundations.png` and
`Owllix Component Library.png` — flat, calm, high contrast on text. Illustrated treatment
and the 3D Ollie are reserved for onboarding, the generating screen, feedback moments,
completion, empty states, and the landing page. This is principle 03 applied literally:
*play around the content, never in the way.*

---

## 8. Design system

From `Owllix Foundations.png`:

```
Violet    #6D4AFF   primary action, progress fill, active nav
Lavender  #E9E9FF   tinted surfaces, secondary buttons, badges
Mint      #59D6B3   success, correct answers, mastery gain
Sun       #FFC857   XP, levels, achievements
Coral     #FF7A7A   incorrect, streak flame, warnings
Ink       #17152B   body text, headings
```

Type: **Nunito Sans**. Expressive headings, plain body. Buttons read as inviting —
generous padding, large radii (pill for primary actions, ~16px for cards).

**Gaps to close before building components:**

- **No dark palette exists.** Settings promise light/dark. Tokens must be authored as
  semantic CSS variables (`--surface`, `--surface-raised`, `--text`, `--text-muted`,
  `--accent`, `--success`, `--danger`) with light and dark values, from the start.
  Retrofitting dark mode onto hard-coded hexes is the expensive version of this.
- **Coral on white fails contrast for text.** Use it for fills, borders and icons; pair
  incorrect-answer *text* with a darkened coral.
- **Ollie needs a pose set**, not one render: idle/greeting, thinking (generating),
  celebrating (correct/complete), gentle (incorrect), asleep (empty state). Currently
  there is a single flying pose. Decide whether to commission/generate a sheet or
  constrain Ollie's appearances to what one pose can carry.

---

## 9. Out of scope for v1

From `idea.md` §16, plus: pricing, the marketing stat bar, OCR, video ingestion,
short-answer and scenario challenges, achievements UI, Explore catalogue, search,
Flutter client.

**Content rights.** Users will upload copyrighted textbooks and paste paywalled articles,
and the output is derivative. Private single-user generation is defensible. The Phase 4
"public journeys / journey sharing" features are where this stops being defensible without
a real position. Decide it before building sharing, not after: at minimum, generated
journeys stay private by default, sharing requires an explicit attestation, and
`sources.storage_path` is never served to anyone but its owner.

---

## 10. Roadmap

**M0 — Foundation.** Monorepo, FastAPI skeleton, Supabase project, Alembic, semantic design
tokens (light + dark), auth end to end, `/me`.

**M1 — The loop, on seeded data.** Hand-write one journey as a seed fixture. Build lesson
renderer, challenge, feedback, map, dashboard. Mastery + adaptive difficulty + XP + streaks
real. **This is the milestone that answers the MVP question** — if a hand-made journey isn't
compelling to move through, no amount of AI fixes it.

**M2 — Generation.** arq + Redis, ingestion, the four LLM passes, validation, the generating
screen with live SSE. Create Journey becomes real.

**M3 — Polish.** Journey completion, Ollie's copy and appearances, animations, empty states,
settings, Explore stub, landing page.

**M4 — Intelligence.** Spaced reinforcement surfaced, daily challenge, weak-area detection,
achievements, short-answer challenges with AI grading.

**M5 — Mobile.** Flutter + Riverpod against the same API.

---

## 11. Open questions

Not blocking — defaults assumed, flagged for when they matter.

1. **Ollie's voice.** Encouraging-peer or playful-guide? Affects every string. Assumed:
   warm, brief, never saccharine, never scolding.
2. **Failed generation.** Refund the quota and offer retry, or keep the draft and let the
   user re-configure? Assumed: retry free, draft preserved.
3. **Lesson length.** How long should one node take? Assumed: `minutes_per_day` ± 5,
   so a node is one sitting.
4. **Re-generation.** Can a user regenerate a journey from the same source with different
   config? Assumed: yes, as a new journey; sources are reused via `content_hash`.
5. **Reminder delivery.** Settings mention reminder preferences with no channel. Email is
   the only option until mobile ships. Assumed: deferred to M4.
6. **Very large sources.** A 400-page textbook truncated to 150k characters produces a
   journey covering a third of the book. Better: detect and offer to split into a series.
   Assumed: truncate with a clear notice in M2, revisit.