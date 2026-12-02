## 1. 📌 Overview

This document defines the **complete authorization system** for the platform, covering:

- Role-Based Access Control (RBAC)
- Permission definitions (all domains)
- Backend enforcement
- Dashboard & UI gating

The goal is to ensure:

> **Users can only access, view, and act on data they are explicitly authorized for — at every level**

---

## 2. 🎯 Objectives

### Primary Objectives

- Secure all data access (financial, operational, sensitive)
- Enable role-based system control
- Ensure dashboard is permission-aware

### Secondary Objectives

- Keep permissions simple and scalable
- Support future system expansion
- Prevent accidental data leaks

---

## 3. 🧠 Core Principles

---

### 3.1 Permission Format

```text
resource.action
```

Examples:

- `income.read`
- `inventory.update`

---

### 3.2 Domain-Based Structure

Permissions are grouped by system domains:

- Users
- Roles
- Content
- Donations
- Reports
- Settings
- Finance
- Inventory
- Residents
- System

---

### 3.3 Role-Based Assignment

- Permissions are assigned to **roles**
- Users inherit permissions via roles
- No direct user-permission assignment (v1)

---

### 3.4 Enforcement Rule (CRITICAL)

> **No permission → No data → No UI → No inference**

---

## 4. 🧩 Full Permission List (v1)

---

### 👤 Users

- users.read
- users.create
- users.update
- users.delete
- users.assign_roles
- users.manage_status

---

### 🛡 Roles

- roles.read
- roles.create
- roles.update
- roles.delete
- roles.assign_permissions

---

### 📄 Content

- content.read
- content.create
- content.update
- content.delete
- content.publish

---

### 💰 Donations

- donations.read
- donations.export
- donations.manage

---

### 📊 Reports

- reports.read
- reports.export

---

### ⚙️ Settings

- settings.read
- settings.update

---

### 💰 Finance (Aggregates & Dashboards)

- finance.read
- finance.overview.read
- finance.trends.read
- finance.alerts.read

---

### 💵 Income

- income.read
- income.create
- income.update
- income.delete
- income.export

---

### 💸 Expense

- expense.read
- expense.create
- expense.update
- expense.delete
- expense.export
- expense.approve

---

### 🏢 Business Units

- business.read
- business.create
- business.update
- business.delete

---

### 📦 Inventory

- inventory.read
- inventory.create
- inventory.update
- inventory.delete
- inventory.adjust_stock
- inventory.view_movements
- inventory.record_movement
- inventory.low_stock_alerts
- inventory.reports

---

### 👶 Residents

- residents.read
- residents.create
- residents.update
- residents.delete
- residents.view_sensitive
- residents.manage_status
- residents.assign_resources
- residents.view_reports

---

### 🧾 System

- system.full_access

---

## 5. 👥 Default Roles

---

### 🟣 Managing Director (MD)

- `system.full_access`

👉 Full override of all permissions

---

### 🔵 Admin

- Full operational access across:
    - Users
    - Roles
    - Finance
    - Inventory
    - Residents
    - Reports
    - Settings

---

### 🟢 Staff

- Limited operational access:
    - Residents (basic management)
    - Inventory updates
    - Create income/expenses
    - Content management
    - Reports (read-only)

---

### 🧾 Accountant (Recommended)

- Finance-focused access:
    - finance.read
    - income.read
    - expense.read
    - expense.export
    - reports.read/export

---

## 6. ⚙️ System Architecture

```text
Client (React)
   ↓
Firebase Auth (Custom Claims)
   ↓
Backend (Cloud Functions / API)
   ↓
Permission Check Layer
   ↓
Filtered Data Access
   ↓
Firestore
```

---

## 7. 🔐 Permission Storage Strategy

---

### 7.1 Custom Claims (Primary)

Stored in Firebase Auth token:

```json
{
  "role": "admin",
  "permissions": ["income.read", "expense.create"]
}
```

---

### 7.2 Firestore Roles (Source of Truth)

```ts
roles/{roleId} {
  permissions: string[]
}
```

---

### 7.3 Sync Strategy

- Roles stored in Firestore
- Permissions cached in custom claims
- Updated via backend function

---

## 8. 🧠 Permission Evaluation

---

### 8.1 Basic Check

```ts
hasPermission(user, permission)
```

---

### 8.2 System Override

```ts
if (user.permissions.includes("system.full_access")) allowAll()
```

---

### 8.3 Multi-Permission Check

```ts
hasAllPermissions(user, ["income.read", "expense.read"])
```

---

## 9. 🔒 Backend Enforcement (PRIMARY SECURITY)

---

### 9.1 Rule

> All sensitive data MUST be filtered in backend before returning to client

---

### 9.2 Example: Dashboard Endpoint

```ts
GET /dashboard
```

---

### Backend Behavior:

- Checks permissions
- Fetches only allowed data
- Omits restricted sections

---

### Example Response

```json
{
  "financeOverview": { ... },
  "expenseBreakdown": { ... }
}
```

👉 Missing fields = no permission

---

## 10. ⚠️ Derived Metrics Protection

---

### Rule

> If a metric depends on data → user must have permission for that data

---

### Example

- Net Cash Flow requires:
    - income.read
    - expense.read

---

## 11. 🔥 Frontend Enforcement (SECONDARY)

---

### Purpose

- Improve UX
- Prevent invalid UI states

---

### Example

```tsx
{hasPermission("expense.read") && <ExpensePanel />}
```

---

### Important

> Frontend does NOT enforce security — backend does

---

## 12. 🔐 Firestore Security Rules (Baseline)

---

```js
function hasPermission(permission) {
  return request.auth.token.permissions.hasAny([permission]) ||
         request.auth.token.permissions.hasAny(["system.full_access"]);
}
```

---

### Example

```js
match /expenses/{doc} {
  allow read: if hasPermission("expense.read");
  allow write: if hasPermission("expense.create");
}
```

---

## 13. 🧩 Middleware Pattern

---

### Example

```ts
requirePermission("income.read")
```

Used in API routes to enforce access.

---

## 14. 📊 Dashboard Gating Rules

---

### Component-Level Mapping

| Component          | Required Permission   |
| ------------------ | --------------------- |
| Financial Overview | finance.overview.read |
| Income Breakdown   | income.read           |
| Expense Breakdown  | expense.read          |
| Alerts Panel       | finance.alerts.read   |
| Trends             | finance.trends.read   |

---

---

## 15. 🧠 Data Flow

```text
User logs in
   ↓
Auth token (with permissions)
   ↓
Backend validates permissions
   ↓
Data filtered
   ↓
UI renders available data
```

---

---

## 16. 🚫 Anti-Patterns (DO NOT DO)

---

- Fetch all data and hide in UI ❌
- Compute sensitive metrics on frontend ❌
- Trust role names instead of permissions ❌
- Return partial restricted data ❌

---

---

## 17. 🚀 MVP Scope

---

### Included

- RBAC roles
- Permission system (all domains)
- Backend enforcement
- Dashboard gating

---

### Excluded (Future)

- Attribute-based access control (ABAC)
- Field-level permissions
- Dynamic dashboards per role

---

---

## 18. 🔮 Future Enhancements

---

- Audit logs (who accessed what)
- Permission simulation (admin testing)
- Temporary roles
- Department-level restrictions

---

---

## 19. ✅ Summary

This system provides:

- Secure, role-based access control
- Permission-aware dashboards
- Backend-enforced data protection
- Scalable architecture for future growth

---

## 🔑 Final Insight

> **Permissions define capability.  
> Enforcement defines security.  
> Together, they define trust.**