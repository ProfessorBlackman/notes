## What I would prioritize before launch

1. Build normalization pipeline first
2. Add confidence scoring
3. Replace binary verification states
4. Add multiple verification methods
5. Add alias support
6. Add manual review queue
7. Store raw + normalized + canonical records
8. Instrument search failures heavily

---
Methuselah, what you’re describing is not a product problem — it’s a data quality problem, and in regulated ecosystems, data quality problems are common. The mistake would be designing MedVerify as if the regulator’s database is a clean source of truth.

Right now, your biggest risk is not “FDA data is messy.” Your biggest risk is **building a verification product that assumes perfect inputs.**

A few things jump out immediately:

- Missing products
    
- Inconsistent naming
    
- Bad categorization
    
- Variations stored as separate products
    
- Registration numbers hidden in wrong fields
    
- Missing barcodes
    
- Missing registration numbers
    
- Different capitalization/spelling conventions
    
- Likely OCR/scraping errors too
    

Your category data alone is screaming that the source is noisy:

- `DRUG`, `Drug`, `drug`, `DRUGS`, `Drugs`, `drugs`
    
- `Food`, `FOOD`, `food`
    
- `Non-Invasive`, `NON-INVASIVE`, `NON-INVASIVE DEVICE`
    
- `Suagr and`
    
- `Fisha and`
    
- actual product descriptions appearing as categories
    

This is a classic dirty-master-data problem.

## Reframe what MedVerify actually is

Don’t position MedVerify internally as:

> “A database lookup tool”

Position it as:

> “A confidence engine for product authenticity and regulatory verification”

That subtle difference matters.

Users do not care whether FDA data is messy.

Users care about:

- “Can I trust this medicine?”
    
- “Is this suspicious?”
    
- “Should I avoid this?”
    
- “Where can I buy a safer alternative?”
    

## Design around uncertainty instead of hiding it

Avoid binary outputs:

❌ VERIFIED  
❌ FAKE

Use confidence states:

🟢 Verified Match  
🟡 Probable Match  
🟠 Incomplete Information  
🔴 Suspicious / No Match

Example:

**Coldrilif scan result**

- Product found: `COLDRILIF SACHETS WITH LEMON`
    
- Manufacturer matches
    
- Registration number pattern matches
    
- Packaging variation detected
    
- Confidence: 82%
    

Result:

> “This product likely corresponds to a registered variation, but available public records are incomplete.”

That is much safer than saying “not found.”

## Create a multi-stage matching pipeline

Instead of:

`barcode → exact db lookup`

Do:

```text
barcode / text / image
        ↓
extract identifiers
        ↓
normalize text
        ↓
registration number lookup
        ↓
name similarity search
        ↓
manufacturer match
        ↓
dosage/form similarity
        ↓
confidence score
        ↓
result state
```

Signals you should combine:

**Strong signals**

- Registration number
    
- Barcode
    
- Manufacturer
    
- Batch number
    
- Product form (tablet, syrup, sachet)
    

**Weak signals**

- Product name similarity
    
- Active ingredients
    
- Dosage
    
- Packaging text
    
- Category
    

## Normalize aggressively during ingestion

You probably need an ingestion pipeline:

```text
Scrape
 ↓
Clean
 ↓
Normalize
 ↓
Deduplicate
 ↓
Store canonical version
```

Examples:

```text
DRUG
Drug
drug
DRUGS
Drugs
```

↓

```text
DRUG
```

And:

```text
Suagr and
```

↓

```text
Sugar and
```

And:

```text
COLDRILIF SACHETS WITH LEMON
Coldrilif Sachets Lemon
COLDRILIF SACHETS
```

↓

```text
canonical_product = COLDRILIF
variant = Lemon Sachet
```

You should probably maintain:

```text
raw_record
normalized_record
canonical_entity
```

Separating those three layers saves pain later.

## Introduce aliases

Products often have:

- trade names
- abbreviations
- spelling variants
- dosage variants
- packaging variants

Example:

```text
COLDRILIF
COLDRILIF SACHETS
COLDRILIF SACHETS WITH LEMON
COLDRILIF LEMON
```

↓

```text
canonical: COLDRILIF
aliases: [...]
```

## Barcode absence is not fatal

Support multiple verification paths:

**Path A**

```text
Scan barcode
```

**Path B**

```text
Scan registration number
```

**Path C**

```text
Take package photo
```

**Path D**

```text
Manual search
```

**Path E**

```text
Manufacturer + product name
```

Users care about successful verification, not how you got there.

## Use community correction loops carefully

If users repeatedly search:

```text
Coldrilif
```

and select:

```text
COLDRILIF SACHETS WITH LEMON
```

you can learn mappings.

Similarly:

```text
unknown product
        ↓
many users report same manufacturer
        ↓
flag for review
```

This creates your own improving dataset.

## You may need your own regulatory layer

Long-term, MedVerify’s moat may become:

> “the cleaned pharmaceutical intelligence layer on top of messy public data”

Not:

> “we query FDA”

That cleaned layer itself becomes valuable.

## What I would prioritize before launch

1. Build normalization pipeline first
    
2. Add confidence scoring
    
3. Replace binary verification states
    
4. Add multiple verification methods
    
5. Add alias support
    
6. Add manual review queue
    
7. Store raw + normalized + canonical records
    
8. Instrument search failures heavily
    

And one more thing:

If your app currently says:

> “Not Found”

Change that immediately.

Use:

> “No exact regulatory match found. Try another identifier or review similar matches.”

That single wording change will reduce false panic.

From everything you’ve told me about MedVerify over time, I think the product is still viable — but the center of gravity shifts from **regulator database consumer** to **regulatory data intelligence platform**. That’s a harder product technically, but it’s also a much stronger moat.