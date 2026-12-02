## 1. 📌 Overview

This document defines the product requirements and data architecture for a **lightweight but scalable management system** covering:

- Inventory Management
- Donation Tracking
- Expense Tracking
- Employee & IAM (RBAC)

The system is designed to:

- Be **Firebase-native (Firestore + Auth + Storage)**
- Support **auditability and traceability**
- Remain **simple for MVP**, but extensible to enterprise-grade

---

## 2. 🎯 Goals

### Primary Goals

- Track inventory accurately
- Support multiple stock sources (donations, purchases, etc.)
- Record and categorize expenses
- Manage employees and permissions (RBAC)

### Secondary Goals

- Maintain audit trails for all actions
- Enable future analytics and reporting
- Avoid data model rigidity early on

---

## 3. 🧱 Core Entities

---

# 3.1 📦 Inventory Management

## InventoryItem

Represents any item being tracked in the system.

```ts
InventoryItem {
  id: string
  name: string
  sku: string
  description?: string

  categoryId?: string
  tags?: string[]

  unit: string // pcs, kg, meters

  costPrice: number
  sellingPrice?: number

  quantityInStock: number
  reorderLevel?: number

  location?: string

  images?: string[]

  status: "active" | "archived" | "out_of_stock"

  createdAt: Timestamp
  updatedAt: Timestamp
  createdBy: string
}
```

---

## ⚠️ Design Principle

Inventory items are **source-agnostic**.

> ❌ Do NOT attach `donationId` or `purchaseId` directly to InventoryItem  
> ✅ Track source via Stock Movements

---

## StockMovement (CRITICAL)

Tracks all inventory changes and serves as the **single source of truth for stock history**.

```ts
StockMovement {
  id: string

  itemId: string

  type: "in" | "out" | "adjustment"

  quantity: number

  sourceType?: "donation" | "purchase" | "return"
  sourceId?: string

  reason:
    | "donation"
    | "purchase"
    | "sale"
    | "damage"
    | "manual_adjustment"

  referenceId?: string

  createdAt: Timestamp
  createdBy: string
}
```

---

## 📌 Key Behaviors

- `quantityInStock` is derived from movements (but cached for performance)
- Every stock change MUST create a StockMovement record
- Enables:
    - Audit trail
    - Source tracking
    - Analytics

---

# 3.2 🎁 Donation Management

## Donation

Represents a donation event.

```ts
Donation {
  id: string

  donorName: string
  donorContact?: string

  description?: string

  donationDate: Timestamp

  receivedBy: string

  createdAt: Timestamp
}
```

---

## DonationItem

Represents individual items within a donation.

```ts
DonationItem {
  id: string

  donationId: string

  itemName: string
  quantity: number

  mappedInventoryItemId?: string
}
```

---

## 📌 Donation → Inventory Flow

1. Create Donation
2. Add DonationItems
3. Map items to InventoryItems
4. Create StockMovement:

```ts
{
  type: "in",
  sourceType: "donation",
  sourceId: donationId,
  reason: "donation"
}
```

---

## ✅ Benefits

- Supports multiple donations per item
- Supports multiple items per donation
- Maintains full traceability

---

# 3.3 💸 Expense Management

## Expense

Tracks outgoing money.

```ts
Expense {
  id: string

  title: string
  description?: string

  amount: number
  currency: "GHS"

  category:
    | "inventory"
    | "salary"
    | "rent"
    | "utilities"
    | "logistics"
    | "marketing"
    | "misc"

  paymentMethod?:
    | "cash"
    | "bank_transfer"
    | "mobile_money"

  status: "pending" | "paid" | "cancelled"

  expenseDate: Timestamp
  recordedAt: Timestamp

  recordedBy: string

  linkedInventoryItems?: string[]

  supplier?: string

  receiptUrl?: string

  isRecurring?: boolean
  recurrenceRule?: string

  approvedBy?: string
}
```

---

## 📌 Key Behaviors

- Separate:
    - `expenseDate` (real-world)
    - `recordedAt` (system entry)
- Supports:
    - Auditing
    - Approval workflows (future)
    - Financial reporting

---

# 3.4 👨‍💼 Employee & IAM

## Employee

```ts
Employee {
  id: string

  firstName: string
  lastName: string

  email: string
  phone?: string

  roleId: string

  status: "active" | "inactive" | "suspended"

  hireDate?: Timestamp

  createdAt: Timestamp
  updatedAt: Timestamp

  lastLoginAt?: Timestamp

  authProviderId?: string

  profileImageUrl?: string

  permissionsOverride?: string[]
}
```

---

## Role

```ts
Role {
  id: string

  name: string

  permissions: string[]

  isSystemRole: boolean

  createdAt: Timestamp
}
```

---

## Default Roles (v1)

- Admin
- Staff
- Managing Director (MD)

---

## 📌 IAM Design Principles

- Role-based access control (RBAC)
- Optional per-user overrides
- Firebase Auth linked via `authProviderId`

---

# 4. 🔗 Relationships Overview

|Entity|Relationship|
|---|---|
|InventoryItem|Has many StockMovements|
|StockMovement|Belongs to InventoryItem|
|StockMovement|May reference Donation / Expense|
|Donation|Has many DonationItems|
|DonationItem|Maps to InventoryItem|
|Expense|May link to InventoryItem|
|Employee|Has Role|

---

# 5. 🧠 Core Design Principles

## 5.1 Source of Truth = Events

- Inventory is derived from **StockMovement**
- Avoid direct mutation without logging

---

## 5.2 Avoid Hard Deletes

Use:

```ts
status: "active" | "archived"
```

---

## 5.3 Traceability Everywhere

All entities should include:

- `createdAt`
- `createdBy`

---

## 5.4 Flexible Source Tracking

Use:

```ts
sourceType + sourceId
```

Instead of rigid fields like:

```ts
donationId
purchaseId
```

---

## 5.5 Firebase-Friendly Design

- Store references via IDs
- Avoid deep joins
- Denormalize only when necessary

---

# 6. 🚀 MVP Scope

## Included

- Inventory CRUD
- Stock movement tracking
- Donation tracking
- Expense tracking
- Employee management
- Role-based permissions (basic)

## Excluded (Future)

- Advanced analytics
    
- Multi-warehouse support
    
- Automated stock reconciliation
    
- Payroll system
    
- Supplier management (full)
    

---

# 7. 🔮 Future Extensions

- Supplier & Purchase Orders
    
- Sales tracking
    
- Inventory forecasting
    
- Approval workflows
    
- Multi-branch support
    
- Financial reporting dashboards
    

---

# 8. ✅ Summary

This system is designed to:

- Be **simple enough to build now**
    
- Be **robust enough to scale later**
    

The key architectural decision is:

> 👉 **Tracking inventory changes via StockMovement instead of embedding source directly in InventoryItem**

This ensures:

- Accuracy
    
- Flexibility
    
- Auditability
    

---

## 🧠 Final Note

This structure moves your system from:

- “basic CRUD app”
    

➡️ to

- “event-driven, audit-ready business system”
    

---

If you want next, we can:

- Define **Firestore collection structure**
    
- Design **API endpoints**
    
- Or map this into **actual backend code (Spring Boot / Firebase functions)**