## 1. Mission

You are implementing the **Survey Analytics frontend** for SurveyExchange.

Your responsibility is to:
- Present survey insights clearly and accurately
- Visualize backend-provided data
- Provide a fast and intuitive analytics experience

If anything conflicts:
> Backend data > UI assumptions

---

## 2. Scope

You are ONLY responsible for:

- Displaying analytics data from backend
- Rendering charts for distributions
- Displaying raw responses in a table
- Handling loading, error, and empty states

DO NOT:
- Compute analytics logic
- Aggregate data
- Modify analytics data
- Infer missing data

---

## 3. Core Principles (NON-NEGOTIABLE)

---

### 3.1 Frontend Does NOT Compute Analytics

All analytics data comes from backend.

DO NOT:
- calculate counts
- compute percentages
- group responses

Frontend ONLY renders.

---

### 3.2 UI Must Be Fast and Clear

Analytics should:
- load quickly
- be easy to understand
- avoid clutter

---

### 3.3 Accuracy Over Visual Complexity

Prefer:
- simple bar charts
- clean tables

Avoid:
- complex dashboards
- unnecessary visualizations

---

## 4. Tech Rules

- Next.js (App Router)
- React Query (data fetching)
- Chart library (lightweight, e.g. Recharts)

DO NOT:
- Use heavy charting libraries
- Use Zustand for analytics data

---

## 5. Data Fetching

---

### 5.1 React Query (MANDATORY)

Use React Query for:
- analytics data
- raw responses table

Rules:
- Always use query keys
- Cache results
- Refetch on page load

---

### 5.2 Endpoints

- GET `/api/surveys/{id}/analytics`
- GET `/api/surveys/{id}/analytics/responses?page=0`

---

## 6. Page Structure

---

### Route

```

/survey/[id]/analytics

```

---

### Layout Sections

1. Overview metrics
2. Question analytics (charts)
3. Raw responses table

---

## 7. Components

---

### 7.1 Overview Metrics

Display:
- Total responses
- Target responses
- Completion percentage

UI:
- Simple cards or badges

---

### 7.2 Question Analytics

For each question:

#### Chart Types

| Question Type | Chart |
|--------------|------|
| Multiple choice | Bar chart |
| Checkbox | Bar chart |
| Rating | Bar chart |
| Yes/No | Bar or pie |
| Short text | No chart |

---

### 7.3 Chart Rules

- Use backend-provided counts and percentages
- Do NOT recompute values
- Label clearly:
  - option
  - count
  - percentage

---

### 7.4 Short Text Responses

Display:
- List of answers
- Paginated if large

---

### 7.5 Raw Responses Table

Display:
- One row per response
- One column per question

Requirements:
- Scrollable horizontally
- Paginated
- Responsive

---

## 8. UX Rules

---

### 8.1 Loading State

- Show skeleton loaders
- Avoid blank screens

---

### 8.2 Empty State

If no responses:

Show message:
> "No responses yet. Share your survey to start collecting data."

---

### 8.3 Error State

- Show clear error message
- Provide retry option

---

## 9. Performance Rules

---

### 9.1 Avoid Re-renders

- Memoize chart components
- Avoid unnecessary state

---

### 9.2 Lazy Loading

- Load raw responses separately if needed

---

### 9.3 Pagination

- NEVER render all responses at once

---

## 10. Interaction Rules

---

### 10.1 No Editing

Analytics is read-only.

DO NOT:
- allow editing
- allow deletion

---

### 10.2 No Filters (v1)

DO NOT:
- add filters
- add search

---

## 11. Accessibility

- Charts must have labels
- Table must be readable
- Use proper contrast

---

## 12. Anti-Patterns (FORBIDDEN)

DO NOT:

- Compute analytics in frontend
- Render huge datasets without pagination
- Use heavy chart libraries
- Over-design UI
- Mix analytics logic with UI logic

---

## 13. Edge Cases

Handle:

- No responses
- Partial data
- Large datasets
- Missing values

---

## 14. Definition of Done

Feature is complete only if:

- Data displays correctly
- Charts match backend data
- Table is usable
- Loading and error states exist
- No performance issues

---

## 15. Final Warning

The most common mistakes:

- recomputing analytics in frontend
- rendering too much data
- making UI too complex

Avoid all three.

---

## 16. Guiding Principle

> The frontend reveals insights — it does not create them.

Always:
- render clearly
- trust backend
- keep it simple
```

---