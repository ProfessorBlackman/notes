## 1. 📌 Overview

This document defines the requirements and data model for **tracking income (financial inflows)** within the system.

The goal is to support:

- Donations (monetary)
- Business income (side ventures)
- Grants and sponsorships
- Miscellaneous inflows

This module complements:

- Expense tracking (outflows)
- Inventory/donations (physical goods)

---

## 2. 🎯 Goals

### Primary Goals

- Track all incoming funds accurately
- Clearly identify **source of funds**
- Support multiple income types (donations, business revenue, etc.)
- Enable basic financial reporting (profitability, sustainability)

### Secondary Goals

- Support auditability and traceability
- Allow linking income to activities (e.g. business unit)
- Prepare for future accounting features

---

## 3. 🧱 Core Concepts

### Key Principle

> 💡 **Every income must have a clearly defined source**

Instead of treating all money the same, we classify it by:

- Where it came from
- Why it was received

---

## 4. 💰 Income Model

## Income

```ts
Income {
  id: string

  title: string // e.g. "T-shirt Sales - March Batch"
  description?: string

  amount: number
  currency: "GHS"

  sourceType:
    | "donation"
    | "business"
    | "grant"
    | "sponsorship"
    | "other"

  sourceId?: string // optional link to related entity

  paymentMethod?:
    | "cash"
    | "bank_transfer"
    | "mobile_money"

  status: "pending" | "received" | "cancelled"

  incomeDate: Timestamp // when money was received
  recordedAt: Timestamp // when entered into system

  recordedBy: string // employeeId

  reference?: string // transaction ID, MoMo ref, etc.

  receiptUrl?: string

  createdAt: Timestamp
  updatedAt: Timestamp
}
```

---

## 📌 Key Design Decisions

### 4.1 Separate `incomeDate` vs `recordedAt`

- Allows correction and late entry without losing accuracy
    

---

### 4.2 Flexible `sourceType + sourceId`

Instead of rigid fields:

```ts
donationId
businessId
```

We use:

```ts
sourceType + sourceId
```

👉 This allows:

- One unified income model
    
- Easy expansion in the future
    

---

## 5. 🧩 Supporting Models

---

# 5.1 🏢 BusinessUnit (Side Businesses)

Represents a revenue-generating activity owned by the orphanage.

```ts
BusinessUnit {
  id: string

  name: string // e.g. "BGS Clothing", "Farm Produce"
  description?: string

  type?: 
    | "retail"
    | "agriculture"
    | "services"
    | "manufacturing"

  status: "active" | "inactive"

  createdAt: Timestamp
  createdBy: string
}
```

---

### 📌 Usage

Income example:

```ts
Income {
  sourceType: "business",
  sourceId: businessUnitId
}
```

---

# 5.2 🤝 Monetary Donation (Optional but Recommended)

Separate from physical donations.

```ts
MonetaryDonation {
  id: string

  donorName: string
  donorContact?: string

  amount: number
  currency: "GHS"

  donationDate: Timestamp

  notes?: string

  receivedBy: string

  createdAt: Timestamp
}
```

---

### 📌 Usage

```ts
Income {
  sourceType: "donation",
  sourceId: monetaryDonationId
}
```

---

# 5.3 🎓 Grant / Sponsorship (Optional)

```ts
FundingSource {
  id: string

  name: string // e.g. NGO name

  type: "grant" | "sponsorship"

  contactInfo?: string

  description?: string

  createdAt: Timestamp
}
```

---

---

## 6. 🔗 Relationships Overview

|Entity|Relationship|
|---|---|
|Income|May reference BusinessUnit|
|Income|May reference MonetaryDonation|
|Income|May reference FundingSource|
|Employee|Records Income|
|Income|Complements Expense|

---

## 7. 📊 Core Use Cases

---

### 7.1 Record Business Income

- Select Business Unit (e.g. clothing brand)
    
- Enter amount
    
- Record payment method
    

---

### 7.2 Record Donation (Cash)

- Create MonetaryDonation
    
- Link to Income
    

---

### 7.3 Financial Tracking

- Total income per month
    
- Income by source:
    
    - Business vs Donations vs Grants
        

---

### 7.4 Sustainability Insight

> “Is the orphanage self-sustaining?”

Compare:

- Total Income (business)  
    vs
    
- Total Expenses
    

---

## 8. 📈 Derived Insights (Future)

- Profit per business unit
    
- Donation dependency ratio
    
- Monthly burn rate
    
- Revenue growth trends
    

---

## 9. 🧠 Design Principles

---

### 9.1 Single Source of Truth for Money In

All inflows go through `Income`

---

### 9.2 Source is Mandatory

```ts
sourceType: required
```

👉 Prevents:

- “mystery money”
    
- poor accounting
    

---

### 9.3 Flexible but Structured

Avoid rigid schemas like:

```ts
businessIncomeTable
donationIncomeTable
```

👉 One unified model is easier to scale

---

### 9.4 Auditability

All records must include:

- `recordedBy`
    
- `recordedAt`
    

---

## 10. 🚀 MVP Scope

### Included

- Income CRUD
    
- BusinessUnit management
    
- Basic source linking
    
- Income categorization
    
- Payment method tracking
    

---

### Excluded (Future)

- Full accounting system
    
- Double-entry bookkeeping
    
- Tax handling
    
- Automated reconciliation
    

---

## 11. 🔮 Future Extensions

- Profit & Loss (P&L) statements
    
- Budgeting system
    
- Expense vs Income dashboards
    
- Alerts (low income / high burn rate)
    
- Multi-currency support
    

---

## 12. ✅ Summary

This module ensures:

- Every cedi coming in is **tracked, categorized, and traceable**
    
- The orphanage can:
    
    - Measure sustainability
        
    - Understand financial health
        
    - Make better decisions
        

---

## 🔑 Key Architectural Insight

> 👉 Use **`sourceType + sourceId` instead of rigid foreign keys**

This keeps the system:

- Clean
    
- Flexible
    
- Future-proof
    

---
