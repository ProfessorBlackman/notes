# 🎯 MVP Goal (1 sentence)

**Help the orphanage keep accurate records of children, donations, inventory, and expenses — and generate simple monthly reports.**

That’s it.

If it does _only_ that, it’s already a win.

---
# 👥 MVP Users (only 3 roles)
### 1) Admin (your dad)
- can do everything
- can view reports
### 2) Staff
- can add donations, expenses, inventory in/out
- can view children records
- cannot delete records
### 3) Auditor / Viewer (optional but powerful)
- read-only access
- can export reports
> Keeping roles small prevents permission complexity.
---
# 🧩 MVP Modules (4 modules)
## 1) Children Register (core)
This is the heart of the system.
**Features**
- Add child profile:
    - full name
    - gender
    - date of birth (or estimated)
    - date admitted
    - status: active / left / adopted / deceased
- Upload documents:
    - birth certificate, NHIS, school forms, etc
- Add notes (free text)
**Not in MVP**
- medical history system
- school grades / full school management
- guardianship workflows
---
## 2) Donations Tracker (money + items)
This helps with transparency.
**Features**
- Add donation record:
    - donor name (optional)
    - donation type: cash / items
    - date
    - description
    - amount (if cash)
    - receipt upload (optional)
- Donor list (basic):
    - donor name
    - phone (optional)
    - total donated
**Not in MVP**
- automated donor messaging
- donor portal
- recurring donation plans
---
## 3) Inventory Tracking (simple but useful)
This is the second biggest pain point after money.
**Features**
- Inventory items list:
    - item name (Rice, Soap, Pampers)
    - unit type (bags, boxes, pieces)
    - current stock (auto-calculated)
- Stock movements:
    - IN (donation / purchase)
    - OUT (used / issued)
    - quantity
    - date
    - note
**Not in MVP**
- barcode scanning
- per-child allocation
- expiry tracking
---
## 4) Expense Tracker (simple accounting)
This is what makes the system _credible_.
**Features**
- Add expense record:
    - category (Food, Utilities, Medical, School, Transport, Salaries, Maintenance)
    - amount
    - date
    - description
    - receipt upload (optional)
- Expense list + filter by date/category
**Not in MVP**
- full accounting (balance sheet, ledger)
- payroll
- bank integrations
---
# 📊 MVP Reports (only 3 reports)
These are the “wow” features that make it feel real.
### 1) Monthly Finance Summary
- total cash donations
- total expenses
- balance
### 2) Monthly Inventory Summary
- items received
- items used
- current stock
### 3) Children Summary
- total active children
- new admissions this month
- children who left this month
> Reports should be exportable to PDF (or printable page).

---
# 🔐 MVP Security Requirements (keep it basic but serious)
### Must-have
- login system
- role-based permissions
- audit log for key actions:
    - donation created
    - expense created
    - child record updated
    - inventory movement
### Nice-to-have (still small)
- “soft delete” (records can’t be truly deleted, only archived)
---
# 🧠 MVP UX Rules (VERY important)
For your dad’s orphanage, UX matters more than fancy features.
### Must-have
- big clear buttons
- simple forms
- search for children and donors
- date filters (this month, last month, custom)
### Not needed
- complex dashboards
- charts everywhere
- notifications
---
# 🚫 Explicitly Out of Scope (to protect you)
This is the “do not touch” list for MVP:
- school management system
- staff HR / payroll
- medical records system
- mobile app
- offline sync
- multi-orphanage support
- donor portal
- SMS/WhatsApp integration
- accounting system
Those are **Phase 2+** things.
---
# 🏗️ MVP Deliverables (what you will actually ship)
### Deliverable 1: Admin Web App
- login
- modules
- reports
- file uploads
### Deliverable 2: Database + Backup strategy
- Postgres
- automated backup (even if it’s manual download)
### Deliverable 3: Deployment
- Dockerized
- hosted on a VPS (or Render/Fly.io)
---
# ⏱️ MVP Timeline (realistic)
If you work on it evenings/weekends:
- Week 1: design + DB schema + auth
- Week 2: children register
- Week 3: donations + expenses
- Week 4: inventory
- Week 5: reports + export + audit logs
- Week 6: polish + deployment + documentation
So **4–6 weeks** is realistic.
---
# ✅ MVP Success Criteria
The MVP is successful if:
- your dad can log in
- record children
- record donations + expenses
- track inventory
- generate a monthly report without Excel
That’s the win.
---
If you want, next we can do either:
1. **Database schema design** (ERD style)  
    or
2. **API + frontend pages list** (very practical)  
    or
3. **A week-by-week implementation plan** with tasks you can tick off