**Version:** 4.0  
**Last Updated:** June 2026  
**Status:** Planning / Pre-Implementation

---

## Goal

Transform inconsistent, incomplete, and messy Ghana FDA regulatory data into structured, searchable, and confidence-scored product records suitable for drug verification — while remaining resilient to the fundamental data quality problems of the upstream source.

---

## Design Principles

1. **Preserve raw data always** — never transform in place; the original scraped record is sacred
2. **Normalize conservatively** — when uncertain, do less and flag for review
3. **Never force uncertain extraction** — low-confidence records must not produce confidently-wrong structured data
4. **Prefer confidence scores over binary decisions** — "likely legit" is more honest and safer than "approved / not found"
5. **Use multiple signals before merging** — one matching field is not enough to collapse two records
6. **Keep all transformations traceable** — every change must point back to its source
7. **Design for the edge cases** — the FDA DB's inconsistencies are not exceptions; they are the norm

---

## Known Upstream Data Problems (Reference)

Confirmed structural problems in the Ghana FDA public database, documented from real records. The pipeline is designed around all of them.

|#|Problem|Example|
|---|---|---|
|1|Registration number placed in `Product Name` field|`Product Name: FDA/SD.245-112068`|
|2|`Dosage Form` field contains ingredient list|`Dosage Form: Vitamin E/Fish oil/EPA/DHA`|
|3|`Dosage Form` field contains ingredients + strengths combined|`Dosage Form: Omega-3 oil/EPA/DHA/Vit D3 590mg/250mg/185mg/400iu`|
|4|`Product Name` contains full composition in parentheses|`BRAINWISE PLUS SYRUP (Each 5ml contains Omega-3 oil/EPA/DHA...)`|
|5|Same product registered twice with minor field differences|BRAINWISE PLUS SYRUP — two entries, same manufacturer and dates, different name formatting|
|6|`Client Name` field contains full postal address appended|`Zutron Pharmaceuticals Limited 100 Boundary Road Ogbojo East Legon Ghana`|
|7|`Manufacturer` field contains full international address|`M/S Abhinav Healthcare Products Private Limited - 298- A. Village Neharoli...`|
|8|No registration number field in most records (only present when misplaced in Product Name)|Most food and drug records|
|9|Category inconsistencies — 60+ variants of ~14 actual categories|`drugs`, `DRUGS`, `Drug`, `DRUG`, `drug`, `POM`, `VPOM`...|
|10|`Strength` field contains compound strengths with inconsistent separators|`6.1mg/1000mg/150mg/100mg` or `590mg/250mg/185mg/400iu)` (trailing bracket)|
|11|`Generic Name: N/A` for many non-drug products|Juice, honey syrup, food items|
|12|`Classification` field inconsistent and sparsely populated|`Nutraceuticals`, `HIGH RISK`, `Solely as Supplement`, `OTC`, `N/A`|

---

## High-Level Flow

```
FDA Scraper
    │
    ▼
Stage 0: Source Validation
    │
    ▼
Stage 1: Raw Storage  ──────────────────────────────────────────────┐
    │  (ScrapedProduct)                                              │
    ▼                                                               │
Stage 1b: Change Detection & Versioning                             │
    │                                                               │
    ▼                                                               │
Stage 2: Text Cleaning                                              │
    │                                                               │
    ▼                                                               │
Stage 3: Field Extraction & Rescue                                  │
    │                                                               │
    ▼                                                               │
Stage 4: Category Normalization                                     │
    │                                                               │
    ▼                                                               │
Stage 5: Entity Normalization                                       │
    │  (Manufacturer / Client / Representative)                     │
    ▼                                                               │
 [Confidence Gate]                                                  │
    │                                                               │
    ├─── confidence < 50 ──► Manual Review Queue ◄──────────────────┤
    │                              │                                │
    ▼                              │ (resolved)                     │
Stage 6: Product Decomposition     │                                │
    │                              │                                │
    ▼                              │                                │
Stage 7: Validation & Quality Checks                                │
    │                              │                                │
    ▼                              │                                │
Stage 8a: Deduplication ◄──────────┘                               │
    │                                                               │
    ▼                                                               │
Stage 8b: Variant Linking                                           │
    │                                                               │
    ▼                                                               │
Stage 9: Confidence Scoring                                         │
    │                                                               │
    ▼                                                               │
FDAProduct  (Final Searchable Records)                              │
    │                                                               │
    ▼                                                               │
Verification Engine                                                 │
    │                                                               │
    └── near-miss / unresolved ──► Manual Review Queue ─────────────┘
```

---

## Stage 0: Source Validation

**Purpose:** Reject bad scraper output before it contaminates the pipeline.

**Trigger:** Every scraper run, before any record is written to the database.

**Checks:**
- Record has the minimum expected fields (`product_name` at minimum)
- Record is not an HTML error page cached as data (detect `<html>`, `404`, `error` strings in payload)
- Record timestamp is not identical to the previous run's timestamp for the same `source_record_id` (detect stale/stuck scraper)
- Record count for the run is not suspiciously low compared to historical averages (detect partial scrape)

**Outputs:**
- `validation_status`: `PASS` | `FAIL`
- `validation_failure_reason` (if failed)

**On failure:** Halt ingestion for that batch; alert the operator. Do not write failed records as `ScrapedProduct`.

---

## Stage 1: Raw Data Ingestion

**Purpose:** Store FDA data exactly as received, with zero transformation.

**Input:** Scraped FDA records that passed Stage 0.

**Output:** `ScrapedProduct`

**Key Fields:**

|Field|Type|Notes|
|---|---|---|
|`id`|UUID|Internal PK|
|`source_record_id`|String|FDA's own ID, or hash of key fields if absent|
|`raw_payload`|JSONB|Complete unmodified record|
|`source_url`|String|Page or endpoint scraped|
|`scraped_at`|Timestamp|When this version was fetched|
|`scraper_version`|String|Semver of the scraper that produced this|
|`ingest_status`|Enum|`PENDING` \| `PROCESSING` \| `DONE` \| `FAILED`|

> **Rule:** This table is append-only. Records are never updated or deleted. All subsequent stages read from here and write to their own tables.

---

## Stage 1b: Change Detection & Versioning

**Purpose:** Detect when a previously-seen record has been updated in the FDA DB, and manage record history.

**Scrape frequency:** Weekly. This drives all decay and staleness thresholds downstream.

**Responsibilities:**

- Look up `source_record_id` in existing `ScrapedProduct` records
- Diff the new raw payload against the most recent version
- If **changed**: create a new `ScrapedProduct` row, link to previous via `previous_version_id`
- If **unchanged**: update `last_seen_at` only; do not re-run the pipeline
- If **new**: proceed normally

**Re-processing policy:**

- If `scraper_version` has increased AND a record previously had `normalization_confidence < 60`, flag it for re-normalization on the next pipeline run
- This allows old low-quality records to benefit from pipeline improvements without re-scraping

**Key Fields (additions to Stage 1):**

|Field|Type|Notes|
|---|---|---|
|`previous_version_id`|UUID (FK)|Points to prior `ScrapedProduct` row|
|`last_seen_at`|Timestamp|Updated on every scrape, even if payload unchanged|
|`consecutive_missed_scrapes`|Integer|Incremented when record absent from scrape run|
|`change_summary`|JSONB|Field-level diff from previous version|

---

## Stage 2: Text Cleaning

**Purpose:** Standardize inconsistent formatting so all subsequent stages work on clean text.

**Responsibilities:**

- Trim leading/trailing whitespace from all string fields
- Collapse duplicate internal whitespace (`"DRUG NAME"` → `"DRUG NAME"`)
- Decode HTML entities (`&amp;` → `&`, `&nbsp;` → space)
- Normalize punctuation (strip zero-width characters, normalize dashes)
- Remove invisible/control characters
- Strip trailing punctuation artifacts (e.g. trailing `)` in `"400iu)"`)
- Normalize `N/A`, `n/a`, `N/a`, `na`, `none`, `-` → stored as `null`
- Store cleaned values in `_normalized` variants; always preserve originals

**Examples:**

|Raw|Cleaned|
|---|---|
|`" COLDRILIF SACHETS "`|`"COLDRILIF SACHETS"`|
|`"W H &amp; F Frozen Food"`|`"W H & F Frozen Food"`|
|`"590mg/250mg/185mg/400iu)"`|`"590mg/250mg/185mg/400iu"`|
|`"N/A"`|`null`|
|`"P.O.M"`|`"POM"`|

> **Rule:** Text cleaning is purely cosmetic. Do not correct spelling or interpret meaning here.

---

## Stage 3: Field Extraction & Rescue

**Purpose:** Extract structured data hidden in wrong fields, and rescue malformed records by re-routing misplaced content to the correct fields.

This stage is the most complex in the pipeline due to the number of confirmed field misuse patterns in the FDA DB.

---

### 3a: Registration Number Extraction

**Pattern:** Ghana FDA registration numbers appear in the `Product Name` field when data entry staff entered them there instead of a dedicated registration field.

**Confirmed format from real records:**

```
FDA/CF 23-178
FDA/SD.175-1111118
FDA/SD.245-112068
FDA/AD 25-060
```

**Regex (canonical):**

```
FDA\/[A-Z]{2,3}[.\s][0-9]{2,3}-[0-9]{3,7}
```

**Normalization:** The separator between the category code and numeric prefix varies (`.` or space). Normalize both to `.` for canonical storage.

```
FDA/CF 23-178      →  FDA/CF.23-178
FDA/SD.245-112068  →  FDA/SD.245-112068  (already normalized)
```

**Logic:**

- Scan ALL text fields for this pattern
- If found in `product_name`: extract the reg number, flag `product_name` as `CONTAINS_REG_NUMBER`, attempt to extract the actual product name from remaining text
- If found in correct field: normalize format only
- If found nowhere: `registration_number = null`, apply confidence deduction

---

### 3b: Dosage Form Field Rescue

**Confirmed problem:** The `dosage_form` field frequently contains ingredient lists, ingredient+strength combinations, or composition descriptions — not the actual dosage form.

**Detection rule:** If `dosage_form` contains `/` characters OR numeric values (digits followed by `mg`, `ml`, `iu`, `mcg`, `g`) → treat the field as **contaminated**.

**Rescue logic for contaminated `dosage_form`:**

1. Move content to `ingredients_raw` for Stage 3c processing
2. Attempt dosage form extraction from `product_name` instead
3. Look for known dosage form tokens: `SYRUP`, `TABLET`, `CAPSULE`, `SACHET`, `INJECTION`, `CREAM`, `OINTMENT`, `DROPS`, `SUSPENSION`, `SUPPOSITORY`, `PATCH`, `INHALER`, `GEL`, `POWDER`, `SOLUTION`, `VACCINE`, `SPRAY`
4. If found in product name: populate `dosage_form`
5. If not found anywhere: `dosage_form = null`

**Examples:**

|Raw `dosage_form`|Status|Action|
|---|---|---|
|`Vitamin E/Fish oil/EPA/DHA`|CONTAMINATED|Move to ingredients; extract form from product name|
|`Omega-3 oil/EPA/DHA/Vit D3 590mg/250mg/185mg/400iu`|CONTAMINATED|Move to ingredients+strengths; extract form from product name|
|`SYRUP`|VALID|Keep as-is|
|`N/A`|EMPTY|Set to null|

---

### 3c: Ingredient & Strength Extraction

**Input sources (in priority order):**

1. `active_ingredient` field (if not null and not contaminated)
2. `generic_name` field (if not null)
3. Rescued content from contaminated `dosage_form` (Stage 3b)
4. Parenthetical composition in `product_name` (e.g. `"BRAINWISE PLUS SYRUP (Each 5ml contains...)"`)

**Ingredient parsing:**

- Split on `/`, `+`, `,`, `and` (context-aware)
- Strip leading composition phrases: `"Each 5ml contains"`, `"Each tablet contains"`, etc.
- Output: `ingredients[]` — array of normalized ingredient name strings

**Strength parsing:**

- Extract numeric values with units: `mg`, `g`, `ml`, `mcg`, `iu`, `%`
- Handle compound strengths: `"6.1mg/1000mg/150mg/100mg"` → array of `{ value, unit }` objects
- Pair strengths with ingredients when count matches (e.g. 4 ingredients, 4 strengths → zip them)
- When counts don't match: store strengths as unpaired array, flag for review

**Example — BRAINWISE PLUS SYRUP:**

```
Input product_name:
  "BRAINWISE PLUS SYRUP (Each 5ml contains Omega-3 oil/EPA/DHA/Vit D3 590mg/250mg/185mg/400iu)"

Output:
  brand_name:        "BRAINWISE PLUS SYRUP"
  dosage_form:       "SYRUP"
  per_dose_volume:   "5ml"
  ingredients:       ["Omega-3 oil", "EPA", "DHA", "Vit D3"]
  strengths:         [
    { ingredient: "Omega-3 oil", value: 590, unit: "mg" },
    { ingredient: "EPA",         value: 250, unit: "mg" },
    { ingredient: "DHA",         value: 185, unit: "mg" },
    { ingredient: "Vit D3",      value: 400, unit: "iu"  }
  ]
```

---

### 3d: Product Name Cleaning

When `product_name` contains a registration number, the actual product name must be recovered:

```
"FDA/SD.245-112068"
  → product_name: null  (no recoverable name)

"FDA/SD.245-112068 PARACETAMOL 500MG TABLET"
  → product_name: "PARACETAMOL 500MG TABLET"

"BRAINWISE PLUS SYRUP (Each 5ml contains...)"
  → product_name: "BRAINWISE PLUS SYRUP"
```

Strip:

- Registration number patterns (moved to `registration_number`)
- Parenthetical composition blocks (moved to ingredient extraction)
- Redundant strength information already captured in `strengths[]`

---

## Stage 4: Category Normalization

**Purpose:** Map the FDA DB's chaotic category field to a controlled enum.

### Sub-Category Note

The FDA DB has a `Product Sub Category` field (e.g. `OTC`, `Drinks`, `Sugar and sugar products`, `HIGH RISK`). Store it normalized as `sub_category` where present; do not attempt to infer it where absent.

### Canonical Category Enum

|Canonical Value|Maps From (examples)|
|---|---|
|`DRUG`|`Drug`, `DRUGS`, `drugs`, `DRUG`, `drug`, `POM`, `P.O.M`, `REG`|
|`FOOD`|`Food`, `FOOD`, `food`, `Foods and`, `Food and`, `Food` , `Soups and`, `Meat and`, `Meats and`, `Fish and`, `Fisha and`, `Fats and`, `Vegetables and`, `Vgetables and`, `Roots and`, `Root and`, `Spices and`, `Spice and`, `Sugar and`, `Suagr and`, `Water`, `Drinks`|
|`SUPPLEMENT`|`SUPPLEMENT`, `supplement`, `FOOD SUPPLEMENT`, `Solely as Supplement`, `VITAMIN C`, `HERBAL`, `Herbal`, `Nutraceuticals`|
|`COSMETICS`|`Cosmetics`, `COSMETICS`|
|`NON_INVASIVE_DEVICE`|`NON-INVASIVE DEVICE`, `NON-INVASIVE`, `Non-Invasive`|
|`INVASIVE_DEVICE`|`INVASIVE DEVICE`, `INVASIVE`, `Invasive`|
|`ACTIVE_DEVICE`|`Active Device`, `ACTIVE MEDICAL DEVICE`, `ACTIVE`, `Active`|
|`IVD`|`IN VITRO DIAGNOSTIC`, `IN-VITRO DIAGNOSTIC`, `IN-VITRO DIAGNOSTIC DEVICE`, `IN-VITRO DIAGNOSTIC DEVICES`, `IN-VITRO DIAGNOSTIC TEST`, `IVD`|
|`SINGLE_USE_DEVICE`|`SINGLE-USE DEVICE`|
|`SAMD`|`Software as a Medical Device (SaMD)`|
|`TOBACCO`|`TOBACCO`|
|`VECTOR_CONTROL`|`VECTOR CONTROL`|
|`PET_FOOD`|`Pet food`, `Pet`|
|`VETERINARY`|`VPOM`|
|`UNKNOWN`|_Anything that matches no rule_|

**Matching strategy:**

1. Exact match (case-insensitive) → direct map
2. Prefix match (`"Food and"`, `"Meat and"`, etc.) → map by prefix
3. Known typo list (`"Suagr"` → `"Sugar"`, `"Vgetables"` → `"Vegetables"`) → correct then map
4. No match → `UNKNOWN`, flag for manual review

**Outputs:**

- `category_normalized`: canonical enum value
- `category_raw`: original value preserved
- `sub_category_raw`: original sub-category value preserved
- `category_mapping_method`: `EXACT` | `PREFIX` | `TYPO_CORRECTED` | `MANUAL` | `UNKNOWN`

---

## Stage 5: Entity Normalization

**Purpose:** Normalize the three distinct company-type entities present in FDA records, which are frequently mixed up or contaminated with address data.

### The Three Entities

|FDA Field|Role|Notes|
|---|---|---|
|`Client Name`|Holds the FDA registration|Often a Ghanaian distributor or importer|
|`Representative Company`|Local representative (may be same as client)|Often has full address appended|
|`Manufacturer`|Actual production entity|Often a foreign company with full international address|

### Normalization Steps (applied to all three)

1. **Address stripping:** Remove everything after the first address indicator — street numbers, road names, P.O. Box, GPS addresses, city/country names, postal codes, region suffixes (`G/R`, `V/R`, `A/R`), floor/suite indicators
2. **Punctuation normalization:** Standardize `Ltd.` → `Ltd`, `&` → `and`, remove trailing commas/periods
3. **Fingerprint generation:** Uppercase, strip all punctuation, sort tokens alphabetically, hash → `entity_fingerprint`
4. **Alias matching:** Look up fingerprint in `EntityAlias` table; if matched, link to canonical `Entity` record; if not matched, create new `Entity` with `needs_review = true`

**Examples:**

|Raw|Normalized Name|Fingerprint Tokens|
|---|---|---|
|`Zutron Pharmaceuticals Limited 100 Boundary Road Ogbojo East Legon Ghana`|`ZUTRON PHARMACEUTICALS LIMITED`|`[LIMITED, PHARMACEUTICALS, ZUTRON]`|
|`Zutron Pharmaceuticals Limited`|`ZUTRON PHARMACEUTICALS LIMITED`|`[LIMITED, PHARMACEUTICALS, ZUTRON]` → same entity ✓|
|`M/S Abhinav Healthcare Products Private Limited - 298- A. Village Neharoli...`|`ABHINAV HEALTHCARE PRODUCTS PRIVATE LIMITED`|`[ABHINAV, HEALTHCARE, LIMITED, PRIVATE, PRODUCTS]`|
|`ZOETIS INC 2000 ROCKFORD ROAD, CHARLES CITY IOWA 50616-9989, USA`|`ZOETIS INC`|`[INC, ZOETIS]`|

**Key Tables:**

- `Entity` — canonical records (shared across manufacturers, clients, representatives)
- `EntityAlias` — maps raw name variants to a canonical `Entity`
- `EntityRole` — links an `Entity` to a product with a role: `MANUFACTURER` | `CLIENT` | `REPRESENTATIVE`

> A single `Entity` can hold multiple roles across different products. Ernest Chemists appears as both `CLIENT` and `REPRESENTATIVE` on the same record — this is valid and expected.

---

## Confidence Gate

**Purpose:** Prevent low-quality records from flowing into decomposition, where they would produce confidently-wrong structured data.

**Rule:**

```
IF running_confidence < 50 after Stage 5
THEN skip Stages 6–8
     route to Manual Review Queue with priority MEDIUM
     store partial NormalizedProduct (through Stage 5) as-is
```

The partial record is still stored and searchable in the Verification Engine — it returns a lower confidence tier to users. It receives a full pipeline pass after a human resolves flagged issues.

---

## Stage 6: Product Decomposition

**Purpose:** Extract final structured product attributes from cleaned, normalized records that passed the confidence gate.

**Outputs:**

|Field|Example|
|---|---|
|`brand_name`|`BRAINWISE PLUS SYRUP`|
|`generic_name`|`Omega-3 oil/EPA/DHA/Vit D3`|
|`dosage_form`|`SYRUP`|
|`per_dose_volume`|`5ml`|
|`strengths[]`|`[{ ingredient: "EPA", value: 250, unit: "mg" }, ...]`|
|`ingredients[]`|`["Omega-3 oil", "EPA", "DHA", "Vit D3"]`|
|`classification`|`SUPPLEMENT`|
|`registration_number`|`FDA/SD.245-112068`|
|`registration_date`|`2024-11-11`|
|`expiry_date`|`2029-12-01`|
|`is_expired`|`false` _(computed at query time, not stored)_|

**Rules:**

- Every extracted field carries an individual `field_confidence` score (0–100)
- Fields with `field_confidence < 40` are stored as `null` with `needs_review = true` — never as a guessed value
- Decomposition is additive: original fields are always preserved in `NormalizedProduct`
- `is_expired` is computed dynamically at query time from `expiry_date` vs. current date — never hardcoded, so records automatically become expired as time passes without a pipeline re-run

---

## Stage 7: Validation & Quality Checks

**Purpose:** Detect and score suspicious or malformed records before they reach the final product table.

**Checks:**

|Check|Severity|Score Impact|Action|
|---|---|---|---|
|`product_name` contained registration number|HIGH|-15|Flag `MALFORMED_PRODUCT_NAME`; verify extraction succeeded|
|`dosage_form` was contaminated (contained ingredients)|HIGH|-10|Flag `CONTAMINATED_DOSAGE_FORM`; verify rescue succeeded|
|`product_name` contains full composition in parentheses|MEDIUM|-5|Flag `COMPOSITION_IN_NAME`; verify extraction succeeded|
|Missing `registration_number` after all extraction attempts|HIGH|-25|Flag `NO_REG_NUMBER`|
|`registration_number` does not match known FDA format|MEDIUM|-15|Flag `INVALID_REG_FORMAT`|
|Category mapped to `UNKNOWN`|HIGH|-20|Route to review|
|`strength` count does not match `ingredient` count|MEDIUM|-10|Flag `STRENGTH_INGREDIENT_MISMATCH`|
|`registration_date` is in the future|HIGH|-20|Flag `FUTURE_REG_DATE` — likely data entry error|
|`expiry_date` is in the past|LOW|0|Flag `EXPIRED` — surfaced to user with warning; no confidence penalty|
|Duplicate `registration_number` detected|HIGH|0|Route to Stage 8a deduplication|
|Manufacturer not matched to any known entity|LOW|-5|Flag for enrichment|

---

## Stage 8a: Deduplication

**Purpose:** Identify and merge records that represent the same product.

**Matching signals:**

|Signal|Weight|Notes|
|---|---|---|
|Identical `registration_number`|STRONG|Primary deduplication key|
|Identical barcode|STRONG|If available|
|Same manufacturer entity + same ingredients + same strengths|MEDIUM|Strong combined signal|
|Same manufacturer entity + fuzzy product name match (≥ 90%)|MEDIUM|Proceed with caution|
|Fuzzy product name match only (≥ 85%), no manufacturer match|WEAK|Never merge on this alone|

**Decision table:**

|Situation|Action|
|---|---|
|Same `registration_number`, different product names|Merge → canonical record keeps both names as aliases|
|Same `registration_number`, one record has more fields|Enrich the weaker record from the richer one|
|Same manufacturer + name + **different** `registration_number`|**Do not merge** → treat as variants (Stage 8b)|
|Same `registration_number`, **different** manufacturer|Flag as CRITICAL conflict → manual review|
|Same name, different manufacturer, no reg number|Separate products; flag if suspiciously similar|
|Fuzzy name match only, different manufacturer|Do not merge; flag for review|

**Outputs:**

- `canonical_product_id`
- `dedupe_hash`
- `dedupe_method`: `REG_NUMBER` | `BARCODE` | `FUZZY_MANUFACTURER_INGREDIENT` | `MANUAL`
- `merged_from[]` — source record IDs merged into this canonical record

---

## Stage 8b: Variant Linking

**Purpose:** Model product variants — related but distinct products from the same manufacturer — rather than collapsing them or leaving them unrelated.

**Variant detection signals:**

- Same manufacturer entity
- Same or similar brand name (fuzzy ≥ 75%)
- Different dosage form OR different strength OR different `registration_number`

**Example — Coldrilif:**

- `COLDRILIF TABLETS` (reg: FDB/XXX/001) — physical product in hand
- `COLDRILIF SACHETS WITH LEMON` — different formulation, same manufacturer

These are **variants**, not duplicates.

**Outputs:**

- `canonical_product_id` → points to the base product (typically the most complete record)
- `variant_of` (FK) → points to the canonical product
- `variant_attributes{}` → what differs: `{ "dosage_form": "SACHETS WITH LEMON" }`

**Verification Engine use:** When an exact match fails, the engine queries variants and surfaces the near-match, contributing to the `LIKELY_LEGIT` confidence tier.

---

## Stage 9: Confidence Scoring

**Purpose:** Produce a final `normalization_confidence` score (0–100) representing overall record reliability.

### Scoring Model

**Positive signals:**

|Signal|Points|
|---|---|
|Registration number present and format-valid|+40|
|Manufacturer matched to known entity alias|+20|
|Category successfully normalized (not UNKNOWN)|+10|
|Dosage form extracted cleanly|+5|
|Dosage form rescued successfully|+3|
|At least one ingredient extracted|+5|
|Strengths extracted and paired with ingredients|+5|
|`registration_date` and `expiry_date` both present|+5|
|Barcode present|+10|

**Negative signals:**

|Signal|Deduction|
|---|---|
|Missing registration number|-25|
|Category mapped to UNKNOWN|-20|
|`registration_number` failed format validation|-15|
|`dosage_form` was contaminated|-10|
|`product_name` contained registration number|-10|
|Manufacturer not matched to known entity|-10|
|Strength/ingredient count mismatch|-10|
|Category mapping required typo correction|-5|
|`EXPIRED` flag|0 _(no penalty — expiry is an FDA fact, not a data quality issue)_|

### Confidence Decay (Weekly Scrape Cycle)

|Consecutive Missed Weekly Scrapes|Action|
|---|---|
|1–12 (~up to 3 months)|No change — tolerate scraper downtime|
|13–25 (~3–6 months)|Apply -10 confidence; add `POSSIBLY_DEREGISTERED` flag|
|26+ (6+ months)|Apply -25 confidence; add `LIKELY_DEREGISTERED` flag; surface warning in Verification Engine|

### Confidence Tiers

|Score|Tier|User-Facing Label|
|---|---|---|
|80–100|`VERIFIED`|✅ **Registered** — Confirmed in FDA database|
|60–79|`LIKELY_LEGIT`|⚠️ **Likely Registered** — Partial or fuzzy match found|
|40–59|`UNCONFIRMED`|🔍 **Unconfirmed** — FDA number present but record incomplete|
|21–39|`CANNOT_VERIFY`|❓ **Cannot Verify** — Insufficient data to confirm|
|≤ 20|`NO_RESULT`|— No result returned to user; operator alerted|

> Scores ≤ 20 are genuinely "we have nothing" — surfacing them risks more harm than directing the user to search manually.

---

## Expired Registration Handling

**Philosophy:** Expired registrations are a fact about the product, not a data quality problem. They must be surfaced honestly to users, not hidden.

### Verification Engine Behaviour

When a scan or search returns results, results are split into two groups before display:

```
Search: "COLDRILIF"

┌─────────────────────────────────────────┐
│  Active Registrations (2)               │
│  ─────────────────────────────────────  │
│  ✅ COLDRILIF TABLETS                   │
│     Reg: FDA/XX.23-001 · Exp: 2027-06  │
│                                         │
│  ✅ COLDRILIF SACHETS WITH LEMON        │
│     Reg: FDA/XX.23-002 · Exp: 2026-12  │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐  ← red background
│  ⚠️ Expired Registrations (1)           │
│  ─────────────────────────────────────  │
│  ❌ COLDRILIF SYRUP                     │
│     Reg: FDA/XX.18-045                  │
│     Expired: 2023-03-01                 │
│                                         │
│  This registration has expired.         │
│  The product may no longer be           │
│  authorized for sale in Ghana.          │
└─────────────────────────────────────────┘
```

### UI Rules

- Active and expired results are always rendered in separate visual groups
- Expired group always appears **below** the active group — never mixed in
- Expired group uses a red background with a warning header
- Expired records still display their registration number and expiry date — the information is useful even if the status is bad
- If **only** expired results exist for a query: show the expired group alone with an elevated warning message
- `is_expired` is computed at query time from `expiry_date` vs. current date — never stored, so no pipeline re-run is needed as products lapse

### `FDAProduct` Fields Supporting This

|Field|Notes|
|---|---|
|`expiry_date`|Stored from FDA record|
|`is_expired`|Computed: `expiry_date < today()` — not persisted|
|`expired_warning_shown`|UI state only — not stored|

---

## Stage 10: Manual Review Queue

**Purpose:** Structured queue for resolving records the automated pipeline cannot safely process. Lives as a dedicated page in the admin dashboard, with a summary card on the main dashboard showing pending count by priority.

### AI-Assisted Review Model

Given the expected volume, the queue uses an AI-assisted triage flow with full write access and a complete audit trail.

```
New Queue Item
    │
    ▼
AI Reviewer
    │  Analyzes: raw record, trigger code, pipeline flags,
    │  previously resolved similar items, suggested action
    │
    ├── Proposes field corrections
    ├── States confidence: HIGH / MEDIUM / LOW
    └── Writes plain-language reasoning
    │
    ▼
AI applies changes directly to FDAProduct
    │
    ▼
Every AI-modified field logged to AIChangeLog
    │  (original value, new value, reasoning, timestamp)
    │
    ▼
Operator sees changes on admin dashboard
    │
    ├── Approve   →  Mark resolved; close queue item
    ├── Revert    →  One-click revert per field (available for 30 days)
    └── Override  →  Edit the field manually then mark resolved
```

**Key principle:** No confirmation dialog before AI writes. Confirmation dialogs create review fatigue and get ignored. Instead, every AI change is immediately visible on the dashboard with a clearly labelled **Revert** button per field. Speed is preserved; control is not lost.

### Pattern Promotion

When the same trigger code is resolved with the same action 5 or more times:

- The pattern is flagged for promotion to a pipeline rule
- Operator reviews and approves the promotion
- The rule is added to the relevant pipeline stage
- Future records matching that pattern are resolved automatically, reducing queue volume

### Trigger Conditions

|Trigger|Priority|
|---|---|
|Same reg number, conflicting manufacturers|CRITICAL|
|Near-miss from Verification Engine (user scan, partial match only)|HIGH|
|Category mapped to `UNKNOWN`|HIGH|
|`dosage_form` contamination rescue failed|HIGH|
|Confidence score < 50 (gate failure)|MEDIUM|
|Missing `registration_number` after all extraction|MEDIUM|
|Manufacturer not matched to any known entity|MEDIUM|
|Confidence decay triggered (13+ missed scrapes)|LOW|
|`FUTURE_REG_DATE` flag|LOW|

### Queue Item Fields

|Field|Notes|
|---|---|
|`scraped_product_id`|FK to raw record|
|`trigger_code`|Which rule triggered this|
|`review_priority`|`CRITICAL` \| `HIGH` \| `MEDIUM` \| `LOW`|
|`ai_proposed_changes`|JSONB map of field → proposed value|
|`ai_resolution_confidence`|`HIGH` \| `MEDIUM` \| `LOW`|
|`ai_reasoning`|Plain-language explanation|
|`reviewed_by`|Operator who resolved|
|`reviewed_at`|Timestamp|
|`resolution_method`|`AI_APPROVED` \| `AI_OVERRIDDEN` \| `MANUAL` \| `UNRESOLVABLE`|
|`promoted_to_rule`|Whether this became an automated pipeline rule|

### AIChangeLog Fields

|Field|Notes|
|---|---|
|`fda_product_id`|FK to changed record|
|`queue_item_id`|FK to the review item that triggered this|
|`field_name`|Which field was changed|
|`original_value`|Value before AI change|
|`new_value`|Value after AI change|
|`ai_reasoning`|Why this change was made|
|`changed_at`|Timestamp|
|`reverted_at`|Timestamp if operator reverted (null otherwise)|
|`reverted_by`|Operator who reverted (null otherwise)|

---

## Record Provenance & Source Tagging

### `source` Enum on `FDAProduct`

|Value|Meaning|UI Badge|
|---|---|---|
|`FDA_SCRAPED`|Directly from Ghana FDA public DB|✅ FDA Registered|
|`FDA_ENRICHED`|FDA record enriched with community or operator data|✅ FDA Registered + 🔧 Enhanced|
|`COMMUNITY_VERIFIED`|Not in FDA DB; verified via community submissions + operator review|👥 Community Verified|
|`OPERATOR_ADDED`|Manually added by MedVerify operator|🛡️ MedVerify Verified|

**Badge tooltip copy:**

- `COMMUNITY_VERIFIED`: _"This product was not found in the FDA public database but has been verified by the MedVerify community and reviewed by our team."_
- `OPERATOR_ADDED`: _"This product has been manually verified by the MedVerify team against available regulatory information."_

> Community and operator records must never show the same visual treatment as FDA-confirmed records. That distinction is critical to user trust.

---

## Operator-Added Records

### Current Process (v1 — Single Operator)

Direct admin action. No approval workflow. The operator:

1. Opens the "Add Product" form on the admin dashboard
2. Fills in required fields (product name, manufacturer, source evidence)
3. Submits — record is immediately created with `source: OPERATOR_ADDED`
4. Record is searchable in the Verification Engine immediately

**Required fields for operator-added records:**

- `product_name`
- `manufacturer` (linked to existing `Entity` or new one created inline)
- `source_evidence` — free text: why this record is being added (e.g. "Product confirmed with pharmacist at Lister Hospital; FDA number visible on packaging but not in DB")
- `category_normalized`

**Optional but encouraged:**

- `registration_number` (if visible on packaging)
- `expiry_date`
- `ingredients[]`

### Future Process (v2 — Multi-Operator Workflow)

When the team grows beyond a single operator, an approval layer should be added:

```
Operator A submits record
    │
    ▼
Record created with status: PENDING_APPROVAL
    │
    ▼
Operator B (or senior reviewer) reviews
    │
    ├── Approve  →  status: OPERATOR_ADDED  →  visible in Verification Engine
    └── Reject   →  status: REJECTED  →  reason logged; submitter notified
```

Tracking fields to add at that point: `submitted_by`, `submitted_at`, `approved_by`, `approved_at`, `approval_status`.

---

## Community Verification Layer

**Purpose:** Compensate for products that exist in the Ghanaian market but have not been digitized in the FDA public DB.

### Submission Flow

A user scans a product, gets no match or a low-confidence result, and chooses to submit a report.

```
User submits CommunityReport
    │  Contains: product name, FDA number (if visible), photo (optional),
    │            scan location (if consented), user account ID
    │
    ▼
CommunityReport table (quarantined — never auto-promoted)
    │
    ▼
Threshold check: 3 independent submissions for the same product?
    │  "Independent" = different user accounts + different scan timestamps
    │  + ideally different geographic regions
    │
    ├── Below threshold  →  Hold; continue accumulating
    │
    └── Threshold reached  →  Create ReviewQueueItem (priority HIGH)
                                    │
                                    ▼
                              Operator reviews
                                    │
                                    ├── Valid  →  Create FDAProduct
                                    │             (source: COMMUNITY_VERIFIED)
                                    │
                                    └── Invalid  →  Mark reports as rejected;
                                                    no record created
```

### Threshold Rationale

**Minimum: 3 independent submissions.**

- 1 submission: could be a test, a mistake, or a single user on two devices
- 2 submissions: could still be the same person on two accounts
- 3 submissions from genuinely different users with different scan timestamps is a credible market signal

This threshold can be adjusted over time — lower it if the queue is too quiet, raise it if community-originated noise becomes a problem.

### Ghana Data Protection Act (2012) Compliance

- Explicit in-app consent is captured before any geolocation data is collected during scans
- `user_id` in `CommunityReport` is a pseudonymous internal identifier — never a name or contact detail
- Scan coordinates are stored at region-level precision only (not GPS coordinates) for analytics use
- Users can withdraw consent and request deletion of their scan history

---

## Feedback Loop: Verification Engine → Pipeline

**Near-miss events** (scan returned `LIKELY_LEGIT` or lower):

- Log the anonymized query (product name / reg number scanned) against the matched record
- If fuzzy matching was used: flag the matched record for human confirmation in the review queue
- If no match was found at all: create a `CommunityReport` stub for operator awareness

**Pattern from near-misses:** If the same product name repeatedly fails to match with high confidence, it's a signal that a pipeline rule is missing (e.g. a new registration number format, a new manufacturer alias). These are surfaced on the admin dashboard as "Recurring Unmatched Queries."

---

## Database Models Summary

```
ScrapedProduct              ← raw, append-only, versioned
    │
    ▼
NormalizationJob            ← tracks pipeline run per record
    │
    ▼
NormalizedProduct           ← cleaned, extracted, scored (all stages)
    │
    ├── FDAProduct           ← final canonical searchable records
    │       │                  source: FDA_SCRAPED | FDA_ENRICHED |
    │       │                          COMMUNITY_VERIFIED | OPERATOR_ADDED
    │       └── ProductVariant        ← variant links (variant_of FK)
    │
    ├── Entity               ← canonical company records
    │       ├── EntityAlias  ← raw name → canonical entity
    │       └── EntityRole   ← entity ↔ product with role tag
    │
    ├── ReviewQueueItem      ← manual review backlog (with AI draft)
    └── AIChangeLog          ← full audit trail of AI-made field changes

CommunityReport             ← user-submitted products (quarantined)
PipelineRule                ← auto-promoted rules from resolved review patterns
```

---

## What This Pipeline Does NOT Solve

|Problem|Status|
|---|---|
|Products approved but never digitized by FDA|❌ Cannot solve — community layer partially compensates|
|Products with no barcode and no FDA number|❌ Cannot solve — manual name search fallback only|
|`Dosage Form` contamination where rescue also fails|⚠️ Routed to manual review; may remain unresolved|
|Fraudulent products with copied FDA registration numbers|⚠️ Out of scope for v1 — requires manufacturer cross-reference|
|Real-time FDA DB sync|⚠️ Bounded by weekly scrape frequency|
|FDA records with no registration number anywhere|⚠️ Partially mitigated by Stage 3a; unresolvable when absent everywhere|

---

## All Decisions — Final Record

|Question|Decision|
|---|---|
|Ghana FDA registration number regex|`FDA\/[A-Z]{2,3}[.\s][0-9]{2,3}-[0-9]{3,7}` — normalize separator to `.`|
|Re-scrape frequency|Weekly — decay begins after 13 consecutive missed scrapes (~3 months)|
|Manual Review Queue location|Dedicated admin dashboard page + summary card on main dashboard|
|AI review access|Full write access — applies changes immediately; every change logged to `AIChangeLog` with one-click revert per field (30-day window)|
|Confidence threshold for no result|≤ 20 → no result returned to user; operator alerted|
|Expired registrations|Surfaced to user with red background warning; grouped separately below active results; never mixed with active registrations|
|Community verification minimum submissions|3 independent submissions (different accounts + different timestamps) before entering operator review queue|
|Community vs FDA record distinction|`source` enum: `FDA_SCRAPED`, `FDA_ENRICHED`, `COMMUNITY_VERIFIED`, `OPERATOR_ADDED` — distinct UI badges per value|
|Operator-added record process|v1: direct admin action (single operator); v2: two-operator approval workflow documented for future implementation|
|`is_expired` storage|Computed at query time from `expiry_date` vs. `today()` — never persisted|
|Expired record confidence penalty|None — expiry is a regulatory fact, not a data quality problem|