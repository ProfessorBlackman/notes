## 1. Overview

### Background

The current website uses an external CMS (Sanity), but this introduces complexity for non-technical users. The goal is to centralize content management داخل the existing management system so that users (e.g., admin/owner) can update the website from a single, simple interface.

### Objective

Build a lightweight, intuitive internal content management panel powered by Firebase (Auth, Firestore, Storage) that allows non-technical users to safely update key website content.

### Success Criteria

- Admin can update website content without external tools
    
- No technical knowledge required
    
- Updates reflect on website within seconds
    
- Zero breaking changes caused by user input
    

---

## 2. Goals & Non-Goals

### Goals

- Centralize website content management
    
- Minimize cognitive load for non-technical users
    
- Ensure content safety and validation
    
- Enable fast iteration and deployment
    

### Non-Goals

- Building a full-featured CMS (e.g., rich page builder, versioning system)
    
- Multi-role permission system (initially single admin)
    
- Advanced publishing workflows (draft/publish can be simplified)
    

---

## 3. Users

### Primary User

- Non-technical admin (e.g., owner)
    
- Low familiarity with CMS tools
    

### User Needs

- Simplicity
    
- Clear actions (edit, save, preview)
    
- Confidence that changes won’t break the site
    

---

## 4. Feature Scope (MVP)

### 4.1 Homepage Editor

Admin can edit:

- Hero Title
    
- Hero Subtitle
    
- Hero Image
    
- Call-To-Action (CTA) Text
    
- CTA Link
    

### 4.2 Programs / Services Management

Admin can:

- Create program
    
- Edit program
    
- Delete program
    

Each program includes:

- Title
    
- Description
    
- Image
    

### 4.3 Announcements / Updates

Admin can:

- Create announcement
    
- Edit announcement
    
- Delete announcement
    

Fields:

- Title
    
- Body (simple text or basic rich text)
    
- Date
    

### 4.4 Contact Information

Admin can edit:

- Phone number
    
- Email
    
- Address
    

---

## 5. Functional Requirements

### 5.1 Authentication

- Use Firebase Authentication
    
- Only authenticated admin can access panel
    

### 5.2 Content Storage

- Use Firestore for structured content
    
- Use Firebase Storage for media (images)
    

### 5.3 Real-Time Updates

- Website fetches content from Firestore
    
- Updates reflect instantly or near real-time
    

### 5.4 Media Upload

- Admin can upload images
    
- Images stored in Firebase Storage
    
- URLs saved in Firestore
    

### 5.5 Validation

- Required fields enforced
    
- Image size/type validation
    
- Prevent empty or malformed data
    

### 5.6 Preview Mode (Optional but Recommended)

- Admin can preview changes before publishing
    
- Toggle between draft and live content
    

---

## 6. Data Model (Firestore)

### Collection: settings

- homepage:
    
    - heroTitle
        
    - heroSubtitle
        
    - heroImageUrl
        
    - ctaText
        
    - ctaLink
        
- contact:
    
    - phone
        
    - email
        
    - address
        

### Collection: programs

- id
    
- title
    
- description
    
- imageUrl
    
- createdAt
    

### Collection: announcements

- id
    
- title
    
- body
    
- date
    
- createdAt
    

---

## 7. UX Principles

- Minimal interface (no clutter)
    
- Form-based editing (not freeform editing)
    
- Clear labels and instructions
    
- Large buttons and simple actions
    

### UI Structure

- Dashboard
    
- Homepage Editor
    
- Programs Manager
    
- Announcements Manager
    
- Contact Settings
    

---

## 8. Technical Architecture

### Stack

- Frontend: (Your existing stack – React/Flutter Web)
    
- Backend: Firebase
    
    - Auth
        
    - Firestore
        
    - Storage
        

### Flow

1. Admin logs in
    
2. Admin edits content via forms
    
3. Data saved to Firestore
    
4. Website reads from Firestore
    
5. UI updates automatically
    

---

## 9. Security Considerations

- Firestore rules restrict write access to authenticated admin
    
- Storage rules restrict uploads to authenticated users
    
- Validate all inputs client-side and server-side
    

---

## 10. Risks & Mitigation

### Risk: Admin breaks content layout

Mitigation:

- Use structured fields only (no raw HTML)
    
- Add validation rules
    

### Risk: Accidental data deletion

Mitigation:

- Add confirmation dialogs
    
- (Future) soft delete or backup
    

### Risk: Poor UX for non-technical user

Mitigation:

- Keep UI extremely simple
    
- Limit editable fields
    

---

## 11. Future Enhancements

- Draft vs Publish workflow
    
- Role-based access control
    
- Content version history
    
- Rich text editor improvements
    
- Analytics integration
    

---

## 12. Milestones

### Phase 1 (MVP)

- Auth setup
    
- Homepage editor
    
- Programs CRUD
    
- Announcements CRUD
    
- Contact settings
    

### Phase 2

- Preview mode
    
- Improved UI/UX
    

### Phase 3

- Advanced CMS features (if needed)
    

---

## 13. Key Principle

This is not a CMS.

This is a controlled content panel designed for simplicity, safety, and clarity.