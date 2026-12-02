
## Orphanage Management System (OMS)

---

# 1. Overview

The **Orphanage Management System (OMS)** is a web-based platform designed to help orphanages manage their daily operations in a structured, transparent, and efficient way.

This system is being developed primarily for internal use at the orphanage, with the goal of improving:

- Record keeping
    
- Financial transparency
    
- Inventory tracking
    
- Operational efficiency
    

It replaces manual record systems (notebooks, scattered files, informal tracking) with a **centralized digital system**.

---

# 2. Objectives

The system aims to:

- Maintain accurate records of children
    
- Track donations (cash and items)
    
- Monitor inventory and supplies
    
- Record and categorize expenses
    
- Generate simple operational reports
    
- Improve accountability and transparency
    

---

# 3. Target Users

## 3.1 Administrator

- Full access to all features
    
- Manages records and users
    
- Generates reports
    

## 3.2 Staff

- Records daily operations
    
- Adds donations and expenses
    
- Updates inventory
    
- Views children records
    
- Cannot delete critical data
    

## 3.3 Viewer / Auditor (Optional)

- Read-only access
    
- Can view and export reports
    

---

# 4. MVP Scope

The first version (MVP) focuses on **four core modules**.

---

## 4.1 Children Register

### Features

- Create and manage child profiles
    
- Store:
    
    - Full name
        
    - Gender
        
    - Date of birth (or estimated)
        
    - Admission date
        
    - Status (active, adopted, left, etc.)
        
- Add notes
    
- Upload documents:
    
    - Birth certificates
        
    - NHIS cards
        
    - School records
        

---

## 4.2 Donations Tracking

### Features

- Record donations:
    
    - Cash or items
    - Donor name (optional)
    - Amount (for cash)
    - Description
    - Date
    - Receipt upload (optional)

### Donor Tracking

- Basic donor list
    
- Total contributions per donor
    
 && request.auth.token.email_verified == true
---

## 4.3 Inventory Management

### Features

- Maintain item list:
    
    - Item name
        
    - Unit type (bags, boxes, pieces)
        
    - Current stock (auto-calculated)
        

### Stock Movement

- Stock In:
    
    - Donations
        
    - Purchases
        
- Stock Out:
    
    - Usage or distribution
        

---

## 4.4 Expense Tracking

### Features

- Record expenses:
    
    - Category (Food, Utilities, Medical, etc.)
        
    - Amount
        
    - Date
        
    - Description
        
    - Receipt upload
        

---

# 5. Reports

The system will generate simple reports.

## 5.1 Monthly Financial Summary

- Total donations
    
- Total expenses
    
- Balance
    

## 5.2 Inventory Summary

- Items received
    
- Items used
    
- Current stock
    

## 5.3 Children Summary

- Total active children
    
- New admissions
    
- Children who left
    

---

# 6. Security

### Core Features

- User authentication (login system)
    
- Role-based access control
    
- Audit logs:
    
    - Record creation
        
    - Updates
        
    - Key actions
        

### Data Protection

- Secure storage
    
- Controlled access to sensitive data
    

---

# 7. UX & Design Principles

The system is designed to prioritize:

- Simplicity
    
- Clarity
    
- Ease of use
    
- Speed of data entry
    

### Key UX Rules

- Minimal and clear forms
    
- Always-visible action buttons
    
- Immediate feedback (success/error messages)
    
- Simple navigation
    
- Easy search and filtering
    

---

# 8. UI Design System

## 8.1 Color System

### Primary

- #2563EB (Blue)
    
- #1D4ED8 (Hover/Active)
    

### Secondary (Accent)

- #14B8A6 (Teal)
    

### Background & Surfaces

- Background: #F8FAFC
    
- Cards: #FFFFFF
    
- Borders: #E2E8F0
    

### Text

- Primary: #1E293B
    
- Secondary: #64748B
    
- Muted: #94A3B8
    

### States

- Success: #22C55E
    
- Warning: #F59E0B
    
- Danger: #EF4444
    

---

## 8.2 Typography

- Font: Inter (or system fallback)
    

|Usage|Size|Weight|
|---|---|---|
|Page Title|24px|600|
|Section|18px|600|
|Body|14px|400|
|Small|12px|400|

---

## 8.3 Spacing System

- 4px, 8px, 12px, 16px, 24px, 32px
    

Used consistently across all components.

---

## 8.4 Layout

### Structure

- Sidebar (navigation)
    
- Main content area
    
- Top bar
    

### Sidebar

- Width: 240px
    
- Background: dark blue
    
- Text: white
    

---

## 8.5 Core Components

### Buttons

- Primary (blue)
    
- Secondary (outlined)
    
- Danger (red)
    

### Inputs

- Rounded fields
    
- Clear labels
    
- Focus states
    

### Cards

- White background
    
- Soft borders
    
- Rounded corners
    

### Tables

- Clean rows
    
- Hover states
    
- Pagination
    
- Filters
    

### Status Tags

- Color-coded labels (active, pending, etc.)
    

---

# 9. Navigation Structure

- Dashboard
    
- Children
    
- Donations
    
- Inventory
    
- Expenses
    
- Reports
    
- Settings
    

---

# 10. Technology Stack

### Frontend

- Next.js (React)
    
- Tailwind CSS
    

### Backend

- Django / Spring Boot
    

### Database

- PostgreSQL
    

### Storage

- File uploads (documents, receipts)
    

### Deployment

- Docker
    
- VPS / cloud hosting
    

---

# 11. Non-Functional Requirements

- Fast and responsive UI
    
- Secure authentication
    
- Reliable data storage
    
- Simple deployment and updates
    
- Backup capability
    

---

# 12. Out of Scope (MVP)

The following features are intentionally excluded from the first version:

- School management system
    
- Payroll and HR
    
- Medical records system
    
- SMS/WhatsApp notifications
    
- Mobile application
    
- Offline-first synchronization
    
- Advanced accounting
    
- Donor portals
    
- Multi-orphanage support
    

---

# 13. Development Plan

### Estimated Timeline: 4–6 Weeks

- Week 1: System design, database, authentication
    
- Week 2: Children module
    
- Week 3: Donations & expenses
    
- Week 4: Inventory
    
- Week 5: Reports + audit logs
    
- Week 6: Testing, polish, deployment
    

---

# 14. Success Criteria

The system is successful if it allows the orphanage to:

- Store and manage children records
    
- Track donations and expenses
    
- Monitor inventory
    
- Generate monthly reports
    
- Reduce reliance on manual record keeping
    

---

# 15. Future Enhancements

Possible future improvements include:

- Mobile application (Flutter)
    
- Offline support
    
- Donor communication tools
    
- SMS/WhatsApp notifications
    
- School tracking features
    
- Multi-orphanage support
    

---

# 16. Conclusion

The Orphanage Management System is designed to be a **simple, practical, and impactful tool**.

By focusing on core operational needs, it delivers immediate value while remaining easy to use and maintain.

This approach ensures that the system can be adopted quickly and improved over time based on real usage.