## 1. 📌 Overview

This document defines the **updated Main Dashboard** focused on delivering **clear, actionable financial and operational insights** to the Managing Director (MD).

This version shifts the dashboard from:

- ❌ Action-first (buttons, setup)

to:

- ✅ **Insight-first (status, risks, decisions)**

---

## 2. 🎯 Objectives

### Primary Objectives

- Provide **instant financial clarity (≤ 5 seconds)**
- Surface **risks and issues automatically**
- Enable **fast decision-making**

### Secondary Objectives

- Reduce cognitive load
- Guide non-technical users
- Support sustainability tracking

---

## 3. 👤 Target User

### Managing Director (MD)

- Time-constrained
- Needs high-level summaries
- Focused on:
    - Financial stability
    - Risk detection
    - Sustainability of care

---

## 4. 🧠 Core Design Principle

> **“Show me if we’re okay — then show me why.”**

---

## 5. 🔁 MD Daily Workflow (Design Anchor)

---

### Step 1: Awareness (0–5 seconds)

- Are we in surplus or deficit?

---

### Step 2: Diagnosis (5–30 seconds)

- Why is this happening?

---

### Step 3: Action (30–120 seconds)

- What needs my attention?

---

👉 The dashboard must support this exact flow.

---

## 6. 🧩 Dashboard Layout Structure

---

### 🏠 A. Header (Context)

Displays:

- Welcome message
- Organization name
- Financial status (color-coded)
- Last updated timestamp

---

### 🔴 B. Financial Overview (HERO)

## 🎯 Purpose

Provide instant financial clarity

---

### Metrics:

- Net Cash Flow (MTD)
- Income (MTD)
- Expenses (MTD)
- Active Residents
- Avg Cost per Resident

---

### Behavior:

- Full-width
- Most visually prominent section
- Color-coded status:
    - 🔴 Deficit
    - 🟡 Break-even
    - 🟢 Surplus

---

### Data Requirements:

- income.read
- expense.read
- residents.read

---

### ⚠️ C. Alerts Panel

## 🎯 Purpose

Highlight urgent issues

---

### Example Alerts:

- No income recorded this month
- Expenses exceed income
- Unusual spending detected

---

### Rules:

- Max 3 alerts
- Only show when relevant
- Severity-based prioritization

---

### Permissions:

- finance.alerts.read

---

### 💡 D. Insights Panel

## 🎯 Purpose

Explain financial situation

---

### Example Insights:

- “100% of expenses are unsupported by income”
- “Expenses increased 40% compared to last month”

---

### Rules:

- Derived from data
- Simple, human-readable language

---

### Permissions:

- finance.read
- income.read
- expense.read

---

### 📊 E. Financial Breakdown

---

#### Income Breakdown

- By source (donations, business, grants)

#### Expense Breakdown

- By category (inventory, food, utilities, etc.)

---

### Behavior:

- Side-by-side layout
- Clickable → drill-down

---

### Permissions:

- Income → income.read
- Expense → expense.read

---
### ⚡ F. Quick Actions
---

### Actions:

- Log Donation
- Record Expense
- Add Resident
- Update Inventory

---

### Behavior:

- Secondary priority (not dominant)
- Always accessible

---

### Permissions:

- Action-specific (e.g. expense.create)

---
### 📈 G. Trends Section
---

### Metrics:

- Income vs Expenses over time

---

### Purpose:

- Show direction (improving vs declining)

---

### Permissions:

- finance.trends.read

---
### 📜 H. Recent Activity
---

### Content:

- Latest income
- Recent expenses
- Resident updates

---

### Empty State:

- Guide user to take first action

---

### Permissions:

- Based on underlying data types

---
## 7. 🔐 Permission-Aware Rendering
---
### Rule

> Each dashboard component is gated by its required permissions

---

### Behavior:

- If no permission → component hidden
- If partial permission → metric omitted

---

### Derived Metrics Rule:

> If a metric depends on multiple data sources → require all related permissions

---

## 8. ⚙️ Data Architecture

---

### Single Endpoint

```http
GET /dashboard
```

---

### Backend Responsibilities:

- Aggregate data
- Apply permission filtering
- Return only allowed sections

---

### Example Response:

```json
{
  "financeOverview": {...},
  "alerts": [...],
  "expenseBreakdown": {...}
}
```

---
## 9. 🚨 Alert Engine (Rules v1)
---

### Examples:

```ts
if (incomeMTD === 0)
  → "No income recorded"

if (expenses > income)
  → "Running at a deficit"

if (expensesToday > threshold)
  → "Unusual spending"
```

---
## 10. 💡 Insights Engine (Rules v1)
---

### Examples:

```ts
if (income === 0 && expenses > 0)
  → "All spending is unsupported by income"

if (expenses > lastMonthExpenses)
  → "Expenses increased month-over-month"
```

---
## 11. 🎨 UX Principles
---
### 11.1 Clarity over aesthetics

- Avoid visual clutter
- Use clear labels

---

### 11.2 Hierarchy matters

- Financial Overview is dominant
- Actions are secondary

---

### 11.3 Minimal cognitive load

- Avoid requiring interpretation
- Provide conclusions (alerts/insights)

---
## 12. 🚀 MVP Scope
---

### Included

- Financial overview
- Alerts
- Income & expense breakdown
- Basic trends
- Activity feed

---

### Excluded (Future)

- Predictive analytics
- Forecasting
- Advanced drill-down dashboards

---
## 13. 🔮 Future Enhancements
---

- Forecasting (runway, burn rate)
- Budget vs actual comparisons
- AI-generated recommendations
- Mobile dashboard optimization

---
## 14. ✅ Success Criteria
---

- MD understands financial state in < 5 seconds
- Key issues identified in < 30 seconds
- Decisions made within 2 minutes

---

## 15. 🔑 Summary

This dashboard transforms the system into:

> **A decision engine, not just a data display**

---

## Final Insight

> **Good dashboards show data.  
> Great dashboards show meaning.**