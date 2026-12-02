# Technical University Waste Management App — Bollarbird

Create an intuitive, user-centered mobile application for **Bollarbird**, a specialized waste collection and sustainability platform designed specifically for the halls of residence and campus ecosystem at Takoradi Technical University (TTU).

The app should feel:

- Clean & Modern
- Action-Oriented
- Direct & Scannable
- Community-Focused
- Trustworthy
- High-Utility
- Accessible

The application should demonstrate how a smart campus system can solve critical waste disposal, overflow, and recycling challenges across TTU halls.
Avoid:
- Complex corporate clutter
- Low-contrast or hard-to-read text
- Overly bright neon greens
- Generic, non-contextual waste templates
- Overloaded multi-step forms
- Non-functional static dashboards

Instead, focus on:

> **High-contrast UI × Real-Time Campus Logistics × Gamified Sustainability.**

# BRAND CONCEPT & TTU IDENTITY

Application Name:
**Bollarbird**
Tagline:
> **Smarter Halls, Cleaner Campus.**

Bollarbird acts as an interactive digital bridge connecting TTU hall residents, commercial vendors (e.g., night market operators), hall porters, collectors, and university sanitation managers.

# COLOR PALETTE

Strictly adhere to the Takoradi Technical University (TTU) brand colors:

### Royal Blue (Primary Accent & Structure)

Deep blue (`#003399` or equivalent).

Used for:

- Top app bars and navigation headers
- Selected tab states
- Primary card frames
- Core brand elements

### Vibrant Yellow (Action & Highlights)

Rich energetic gold/yellow (`#FFCC00` or equivalent).

Used for:

- Primary Call-to-Action (CTA) buttons
- Status banners and warnings
- Floating action buttons (FABs)
- Reward counters and badges

### Pure White & Off-White (Canvas)

Clean white (`#FFFFFF`) and light gray surfaces (`#F8F9FA`).
Used for:
- Primary screens and container backgrounds
- Text readability contrast
- Scannable list layouts

# TYPOGRAPHY

Use a modern, legible sans-serif font family (e.g., Inter, Roboto, or SF Pro).
- **Bold Headlines:** For statistics, bin status alerts, and main headers.
- **Medium Labels:** For category filters, button titles, and schedule slots.
- **Regular Body:** For step-by-step reporting guides and notifications.

# USER ROLES & REGISTRATION

Create a streamlined onboarding flow allowing users to pick their operational profile:
1. **Student / Resident:** Selected Hall (e.g., Ahanta Hall, Busua Hall), Room Number.
2. **Commercial Vendor:** Location (e.g., Night Market, Main Cafeteria).
3. **Collector / Sanitation Crew:** Assigned Campus Route / Vehicle ID.
4. **Hall Admin / Management:** Executive level oversight & reporting.

# CORE SCREENS & FEATURE ARCHITECTURE

### 1. Home Dashboard (Student/Vendor View)

- **Top Bar:** Royal Blue header with TTU/Bollarbird logo, user hall location, and notifications bell.
- **Next Collection Card:** Highlighted countdown timer showing the next scheduled skip pickup for their specific hall.
- **Quick Action Grid:**
    - Report Overflowing Bin (Yellow CTA)
    - Request Pickup
    - Sachet Recycling Hub
    - Waste Timetable
- **Live Campus Status:** Visual gauge showing communal skip capacity near their residential block.

### 2. Smart Bin Reporting Flow

Allow students and caretakers to log sanitation issues in under 15 seconds:
- **Step 1:** Select Bin Location (GPS auto-select or drop-down: Ahanta Hall, Busua Hall, Night Market).
- **Step 2:** Photo Upload (Visual preview with geotag).
- **Step 3:** Issue Category (Overflowing Skip, Damaged Bin, Unsorted Waste, Foul Odor).
- **Step 4:** Submit Report (Instant confirmation with tracking ID).

### 3. Waste Collection Schedule & Timetable

- **Interactive Timeline:** Horizontal day picker (Mon–Sun).
- **Hall Filter:** Toggle between TTU Halls of Residence and Commercial Hubs.
- **Status Indicators:**
    - **Blue Tag:** Scheduled
    - **Yellow Tag:** En Route / Delayed
    - **Green Tag:** Completed

### 4. Bulk Request Pickup (Admin & Vendors)

- Designed for peak campus events, hall weeks, and move-out periods.
- **Fields:** Waste type (Organic, Sachet Plastics, Mixed Bulk), estimated volume, preferred time slot.
- **CTA Button:** Vibrant Yellow "Request Emergency Clearance".

### 5. Sustainability & Gamification Module

Addressing single-use plastic and sachet water waste:
- **Sachet Plastic Tracker:** Counter displaying number of sachet water rubbers turned in.
- **Bollarbird Points:** Reward balance redeemable for campus incentives.
- **Sorting Guide:** Visual card-based guide demonstrating source segregation (Plastics vs. Organics vs. General).
- **Hall Leaderboard:** Monthly competition ranking TTU halls by highest recycling rate and lowest waste reports.
### 6. Admin & Collector Management Dashboard

A specialized interface for campus sanitation authorities and drivers:
- **Heatmap View:** Campus map displaying active overflow alerts (Red/Yellow pins) across halls.
- **Route Optimizer:** Assigned daily collection paths for pickup drivers.
- **Contractor SLA Tracker:** Time-to-clear metrics for private waste contractors.

# DESIGN SYSTEM & UI COMPONENTS

- **Cards & Containers:** White background cards with subtle drop shadows on off-white canvas.
- **Buttons:** Rounded corner CTAs using TTU Vibrant Yellow with bold dark text for high visibility.
- **Icons:** Simple vector icons for Bins, Schedules, Alerts, Recycling, and Profiles.
- **Status Badges:** Compact pills showing real-time states (e.g., "Cleared", "Pending", "In Progress").