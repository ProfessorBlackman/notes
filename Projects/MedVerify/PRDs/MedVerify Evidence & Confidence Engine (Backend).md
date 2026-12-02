# Objective

Implement a backend Evidence & Confidence Engine that evaluates product verification requests using multiple evidence sources instead of relying on exact FDA database matches.

The engine will:

- Match scanned products against normalized FDA records.
- Collect evidence from multiple identifiers.
- Calculate a confidence score.
- Produce an explainable verification result.
- Replace the existing binary "Verified / Not Found" approach.

---

# Problem Statement

FDA public data contains numerous inconsistencies, including:

- Missing products
- Missing barcodes
- Missing registration numbers
- Registration numbers stored in incorrect fields
- Product variations stored under different names
- Inconsistent manufacturer names
- Poor data quality

Exact matching produces many false negatives.

The verification engine must instead determine how confidently a scanned product corresponds to a known regulatory record using multiple corroborating signals.

---

# Goals

- Support explainable product verification.
- Reduce false negatives caused by inconsistent FDA data.
- Generate a confidence score based on multiple evidence signals.
- Produce user-friendly verification states.
- Keep verification logic centralized and extensible.

---

# Non-Goals

- Detect counterfeit medicines from packaging or images.
- Replace FDA regulatory decisions.
- Guarantee product authenticity.

The engine measures confidence that a scanned product matches an available regulatory record. It does **not** certify that a physical product is genuine.

---

# High-Level Flow

```text
Verification Request
        ↓
Candidate Product Search
        ↓
Evidence Collection
        ↓
Evidence Scoring
        ↓
Confidence Calculation
        ↓
Verification State
        ↓
API Response
```

---

# Evidence Sources

## Strong Evidence Pool

Strong identifiers contribute to a shared pool capped at **50 points**.

Strong evidence includes:
- Registration Number
- Barcode

### Rationale

A registration number and barcode together provide stronger evidence than either identifier alone. However, allowing them to dominate the overall score would reduce the importance of corroborating evidence such as manufacturer, ingredients, and product identity.

The Strong Evidence Pool ensures that:

- Either identifier alone provides strong confidence.
- Matching both identifiers increases confidence.
- Medium and supporting evidence remain necessary to achieve a `VERIFIED_MATCH`.

Implementation:

```
strong_score = min(
    registration_score + barcode_score,
    50
)
```

---

## Medium Evidence

Identity confirmation.

- Manufacturer
- Active Ingredients
- Generic Name

---

## Supporting Evidence

Additional matching signals.

- Product Name Similarity
- Strength
- Dosage Form
- Classification
- Product Category

---

# Evidence Weighting

|Evidence|Individual Weight|Notes|
|---|--:|---|
|Registration Number|45|Strong Evidence Pool|
|Barcode|45|Strong Evidence Pool|
|Manufacturer|15|Medium|
|Active Ingredients|15|Medium|
|Generic Name|10|Medium|
|Product Name|8|Supporting|
|Strength|5|Supporting|
|Dosage Form|5|Supporting|
|Category|2|Supporting|

Strong evidence is capped at **50 points**.

Maximum raw score:

- Strong Evidence Pool: 50
- Medium + Supporting: 60

Maximum possible raw score = **110**

The final confidence score is normalized to a 0–100 scale.

---

# Candidate Search

Before scoring, the engine retrieves one or more candidate FDA products.

Search priority:

1. Registration Number
2. Barcode
3. Exact Product Name
4. Normalized Product Name
5. Manufacturer + Product Name
6. Ingredient Similarity

Multiple candidate products may be evaluated.

---

# Evidence Evaluation

Each candidate product is evaluated independently.

Every evidence provider returns:

- status
- similarity (if applicable)
- score contribution
- explanation

Example:

```json
{
  "type": "manufacturer",
  "status": "MATCH",
  "similarity": 0.98,
  "score": 15,
  "message": "Manufacturer names match."
}
```

---

# Confidence Calculation

The engine combines all evidence into a normalized confidence score.

The weighting strategy must be configurable.

Scoring should be deterministic for identical inputs.

---

# Verification States

## VERIFIED_MATCH

**Score:** 90–100

Characteristics

- Strong evidence present.
- Medium evidence corroborates identity.
- High confidence that the scanned product matches a known FDA record.

Returns

- Full product information
- Confidence score
- Evidence summary

---

## PROBABLE_MATCH

**Score:** 70–89

Characteristics

- Strong evidence exists.
- Minor inconsistencies detected.
- Likely product variation or incomplete FDA data.

Returns

- Full product information
- Confidence score
- Warnings
- Evidence summary

---

## INSUFFICIENT_INFORMATION

**Score:** 40–69

Characteristics

- Partial evidence available.
- Unable to confidently determine a match.

Returns

- Partial product information
- Confidence score
- Warnings
- Evidence summary

---

## NO_RELIABLE_MATCH

**Score:** 20–39

Characteristics

- Weak evidence.
- No reliable regulatory match.

Returns

- Weak match information (if available)
- Strong disclaimer
- Confidence score
- Manual search suggestion

---

## NO_RESULT

**Score:** <20

Characteristics

- No meaningful confidence.
- Engine could not identify a sufficiently reliable candidate for presentation.

Returns

- No candidate product
- Manual search prompt
- Suggestion to scan another identifier (registration number or barcode)

### Implementation Note

The Evidence Engine should still internally evaluate and rank candidate products for logging and analytics.

`NO_RESULT` is a **presentation policy**, not an indication that no candidate was evaluated.

---

# Evidence Object

Each verification generates structured evidence.

Example:

```json
{
  "type": "registration_number",
  "status": "MATCH",
  "weight": 45,
  "score": 45,
  "similarity": 1.0,
  "message": "Registration number matches FDA record."
}
```

Possible statuses:

- MATCH
- PARTIAL_MATCH
- MISMATCH
- NOT_AVAILABLE

---

# Verification Result

Example response:

```json
{
  "matched_product_id": "...",
  "confidence": 92,
  "verification_state": "VERIFIED_MATCH",
  "evidence": [],
  "warnings": [],
  "candidate_count": 3
}
```

For `NO_RESULT`:

```json
{
  "matched_product_id": null,
  "confidence": 18,
  "verification_state": "NO_RESULT",
  "manual_search": true,
  "warnings": [
    "No sufficiently reliable match could be identified. Please search manually or scan another identifier."
  ]
}
```

---

# Warnings

The engine may attach informational warnings.

Examples:

- Product name differs slightly from FDA record.
- Registration number missing.
- Public FDA data appears incomplete.
- Multiple candidate products found.
- Dosage form could not be verified.

Warnings do not directly affect confidence.

---

# Candidate Ranking

When multiple FDA products are found, candidates should be ranked by:

1. Confidence Score
2. Registration Match
3. Barcode Match
4. Manufacturer Similarity
5. Product Name Similarity

The highest-ranked candidate is selected for presentation if it satisfies the minimum presentation threshold.

---

# Explainability

Every verification result must be explainable.

The engine should never return only:

```
Confidence: 82%
```

It must explain why.

Example:

- Registration number matched.
- Manufacturer matched.
- Product name similarity: 91%.
- Strength matched.
- Dosage form unavailable.

---

# Extensibility

Evidence providers should be modular.

Initial providers:

- Registration Number Provider
- Barcode Provider
- Manufacturer Provider
- Product Name Provider
- Generic Name Provider
- Active Ingredient Provider
- Strength Provider
- Dosage Form Provider
- Category Provider

Future providers may include:

- Pharmacy inventory
- Manufacturer APIs
- User reports
- Packaging analysis
- Batch verification
- Recall databases

New providers should be added without changing the existing engine contract.

---

# Logging

Every verification should persist:

- Verification ID
- Input identifiers
- Candidates evaluated
- Individual evidence results
- Strong Evidence Pool score
- Final normalized confidence
- Verification state
- Processing duration

This data supports debugging, analytics, score tuning, and future model improvements.

---

# Acceptance Criteria

- Verification no longer relies on exact database matches.
- Multiple evidence providers contribute to every verification.
- Registration number and barcode participate in a capped Strong Evidence Pool.
- Confidence scores are deterministic.
- Every confidence score includes structured supporting evidence.
- Five verification states are supported, including `NO_RESULT`.
- Evidence weights are configurable.
- New evidence providers can be added without modifying existing providers.
- Every verification response is explainable.
- Low-confidence candidates remain available internally for logging and analytics, even when the API returns `NO_RESULT`.