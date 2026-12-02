Your direction is good. Separating `ScrapedProduct` from `FDAProduct` is the right move because you need **data lineage**. When users challenge results later, you want to trace back to the original messy record.

I would go beyond just `ScrapedProduct -> FDAProduct` though.

I would structure it more like:

```text
ScrapedProduct (raw immutable source)
        ↓
NormalizedProduct (cleaned + transformed)
        ↓
CanonicalProduct (deduplicated entity users search against)
```

Why?

- Raw preserves evidence
    
- Normalized handles cleaning logic
    
- Canonical handles deduplication / aliases / variants
    

Because I think your next problems after cleaning will be **duplicates and variants**.

## Pipeline stages I think you're missing

# 1. Source metadata preservation

Store:

```text
source_name
scraped_at
scraper_version
source_url
raw_payload
source_record_id
```

This saves you when:

- scraper bugs happen
    
- FDA updates records
    
- users dispute results
    
- you reprocess later

Example:

```text
scraped_product
   raw_json
   source_url
   scraped_at
```

Never throw away raw data.

---

# 2. Text normalization layer

Normalize every searchable field.

Example transformations:

```text
trim whitespace
collapse multiple spaces
uppercase/lowercase standardization
remove duplicate punctuation
decode HTML entities
remove invisible unicode chars
normalize dashes
```

Example:

```text
W H &amp; F Frozen Food and Farm Ltd.
```

↓

```text
W H & F Frozen Food and Farm Ltd
```

Example:

```text
P.O.M
```

↓

```text
POM
```

---

# 3. Registration number extraction + normalization

Don't just extract.

Also normalize.

Example:

```text
FDA/SD.04-1234
FDA SD 04 1234
fda/sd/04/1234
```

↓

```text
FDA/SD/04/1234
```

Store:

```text
raw_registration_number
normalized_registration_number
```

Then search only normalized.

---

# 4. Manufacturer normalization

You will absolutely hit this problem.

Example:

```text
Entrance Pharmaceuticals
ENTRANCE PHARMACEUTICALS
Entrance Pharmaceuticals & Research Centre
Entrance Pharma Research Center
```

These should map.

Create:

```text
Manufacturer
    id
    canonical_name

ManufacturerAlias
```

Otherwise matching quality suffers.

---

# 5. Product name decomposition

Extract structure from names.

Example:

```text
COLDRILIF SACHETS WITH LEMON
```

Should become:

```text
brand_name = COLDRILIF
dosage_form = SACHET
variant = LEMON
```

Another example:

```text
AZITHROMYCIN 200MG/5ML POWDER FOR SUSPENSION
```

↓

```text
ingredient = AZITHROMYCIN
strength = 200MG/5ML
form = SUSPENSION
```

This makes similarity matching much stronger.

---

# 6. Alias generation

Generate searchable aliases.

Example:

```text
COLDRILIF SACHETS WITH LEMON
```

aliases:

```text
COLDRILIF
COLDRILIF LEMON
COLDRILIF SACHET
COLDRILIF SACHETS
```

Store separately:

```text
product_aliases
```

---

# 7. Duplicate detection

You need dedupe rules.

Possible fingerprint:

```text
normalized_name
manufacturer
registration_number
strength
form
```

Create:

```text
dedupe_hash
```

Example:

```python
sha256(
 normalized_name +
 manufacturer +
 registration_number
)
```

This prevents exploding duplicates.

---

# 8. Confidence scoring during normalization

Not only during verification.

Example:

```text
registration found -> +40
manufacturer found -> +20
category mapped -> +10
duplicate confidence -> +20
missing fields -> -20
```

Store:

```text
normalization_confidence
```

Low confidence records go for review.

---

# 9. Manual review queue

You need this early.

Create:

```text
NeedsReview
```

Triggers:

```text
unknown category
duplicate conflict
missing registration
multiple manufacturer matches
failed parsing
```

You do not want silent failures.

---

# 10. Category mapping strategy

Your enum idea is correct.

I would do:

```text
enum ProductCategory
    DRUG
    FOOD
    HERBAL
    DEVICE
    COSMETIC
    SUPPLEMENT
    TOBACCO
    WATER
    PET
    UNKNOWN
```

But keep:

```text
raw_category
normalized_category
```

Never overwrite source.

Also create:

```text
CategoryAlias
```

Example:

```text
DRUGS -> DRUG
Drug -> DRUG
drug -> DRUG
POM -> DRUG
VPOM -> DRUG
```

---

# 11. Search indexes optimized for messy data

Create normalized searchable columns.

```text
search_name
search_manufacturer
search_registration
```

Remove:

```text
punctuation
spaces
special chars
```

Example:

```text
FDA/SD/123
```

↓

```text
fdasd123
```

Users type messy.

---

# 12. Version your normalization rules

This is easy to ignore.

Store:

```text
normalization_version
```

Example:

```text
v1
v2
v3
```

Why?

Because later:

> "why did this product suddenly change category?"

You can trace rule changes.

---

## One architecture change I strongly recommend

Instead of:

```text
scraper
   ↓
class cleans
   ↓
FDAProduct table
```

Do:

```text
scraper
   ↓
ScrapedProduct
   ↓
normalization job queue
   ↓
NormalizedProduct
   ↓
dedupe/canonicalization
   ↓
FDAProduct
```

Use async processing.

Reason:

- scraper failures isolated
    
- reprocessing easy
    
- normalization rules change later
    
- large imports easier
    

---

## Minimum fields I'd add immediately

```text
raw_payload
raw_category
normalized_category
raw_registration_number
normalized_registration_number
normalization_confidence
normalization_version
needs_review
dedupe_hash
canonical_product_id
```

Your biggest challenge is no longer scraping.

It’s **building a resilient pharmaceutical data pipeline**.

And the earlier you architect around messy inputs, the less pain you'll have when MedVerify grows beyond FDA data into pharmacies, manufacturers, importers, and user reports.