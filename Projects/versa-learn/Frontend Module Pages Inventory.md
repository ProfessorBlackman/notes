Below is a structured documentation of the available frontend pages in the `frontend/app` module, with a short description of each page and its main features.

## 1) Public and Authentication Pages

### `/`

**Page:** Home / Landing page  
**Description:** Marketing-facing landing page that introduces Versa-Learn and explains the product value.  
**Features:**

- Hero section with primary value proposition
- Topic/resource input prompt to start course creation
- Feature highlights for AI curriculum building, adaptive learning, and knowledge checks
- “How it works” 3-step explanation
- Testimonial section
- Final call-to-action to start learning

### `/login`

**Page:** Login  
**Description:** Sign-in page for returning users.  
**Features:**

- Email/username and password form
- Password visibility toggle
- Inline validation and error display
- Loading state during authentication
- Link to registration page
- “Forgot Password” navigation link

### `/register`

**Page:** Register / Create account  
**Description:** Account creation page for new users.  
**Features:**

- Full name, email, password, and password confirmation fields
- Password visibility toggle
- Validation for required fields and matching passwords
- Loading state during account creation
- Google sign-up button UI
- Link back to login page

### `/signin`

**Page:** Legacy auth redirect  
**Description:** Redirects users to `/login`.  
**Features:**

- Compatibility route for older links or bookmarks

### `/signup`

**Page:** Legacy auth redirect  
**Description:** Redirects users to `/register`.  
**Features:**

- Compatibility route for older links or bookmarks

---

## 2) Onboarding and Profile Setup

### `/onboarding`

**Page:** Onboarding wizard  
**Description:** Multi-step setup flow to personalize the learning experience.  
**Features:**

- Learning goal selection
- Topic interest selection, including custom topics
- Learning style selection
- Daily time commitment selection
- Profile fields for display name and profession
- Summary step before submission
- Persists preferences and profile updates
- Routes user to the dashboard on completion
- Progress indicator across all steps

### `/profile-setup`

**Page:** Legacy onboarding redirect  
**Description:** Redirects users to `/onboarding`.  
**Features:**

- Compatibility route for older onboarding links

---

## 3) Main Dashboard Area

### `/dashboard`

**Page:** Dashboard home  
**Description:** Overview page showing learner activity and quick actions.  
**Features:**

- Personalized greeting
- Summary cards for:
    - course count
    - modules completed
    - subscription tier
    - learning streak placeholder
- Recent courses overview
- Empty state when no courses exist
- Quick action to generate a new course

### `/dashboard/analytics`

**Page:** Analytics  
**Description:** Progress and learning analytics dashboard.  
**Features:**

- Summary metrics:
    - total courses
    - modules done
    - average quiz score
    - weekly activity placeholder
- Weekly bar chart visualization
- Progress breakdown by course
- Sidebar and top navigation layout

### `/dashboard/courses`

**Page:** My Courses  
**Description:** Course management page for viewing and organizing all courses.  
**Features:**

- Course statistics:
    - total
    - in progress
    - completed
    - generating
- Status filtering
- Search by course title
- Course cards with progress bars
- Start / Continue / Review actions
- Delete flow with confirmation
- Empty state when no courses match

### `/dashboard/roadmaps`

**Page:** My Roadmaps  
**Description:** Roadmap overview page tied to available courses.  
**Features:**

- Course-to-roadmap progress cards
- Completion percentage per roadmap
- Start / Continue / Review action
- Empty state when no courses exist

### `/dashboard/ai-coach`

**Page:** AI Coach  
**Description:** Chat-style assistant interface for learning guidance.  
**Features:**

- Chat history sidebar
- Search conversations field
- New chat action
- Quick action prompts for common learning tasks
- Suggested prompt chips
- Chat input box
- Collapsible history panel

### `/dashboard/assessments`

**Page:** Assessments  
**Description:** Assessment-related area within the dashboard.  
**Features:**

- Present as a dedicated dashboard route
- Likely intended for quiz, test, or evaluation workflows

### `/dashboard/community`

**Page:** Community  
**Description:** Community engagement page within the dashboard.  
**Features:**

- Dedicated space for peer interaction, discussions, or community features

### `/dashboard/help`

**Page:** Help  
**Description:** Support/help center page within the dashboard.  
**Features:**

- User assistance and support entry point

### `/dashboard/resources`

**Page:** Resources  
**Description:** Learning resources page within the dashboard.  
**Features:**

- Access to supplementary learning material and references

### `/dashboard/settings`

**Page:** Dashboard settings  
**Description:** Settings page scoped inside the dashboard layout.  
**Features:**

- User preferences and account-related settings access

### `/dashboard/layout`

**Page:** Dashboard layout shell  
**Description:** Shared layout wrapper for dashboard routes.  
**Features:**

- Common navigation structure
- Shared dashboard UI container

---

## 4) Course Pages

### `/courses`

**Page:** Courses landing/listing  
**Description:** Public or general course listing page.  
**Features:**

- Entry point to browse courses
- Acts as a general courses hub

### `/courses/generate`

**Page:** Generate course  
**Description:** Page for creating an AI-generated course from a topic or link.  
**Features:**

- Course generation flow entry point
- Supports topic or URL-based course creation

### `/courses/[id]`

**Page:** Course details  
**Description:** Dynamic course detail page for a specific course.  
**Features:**

- Displays content for an individual course
- Likely includes modules, progress, and learning actions

---

## 5) Roadmap and Settings Pages

### `/roadmap`

**Page:** Roadmap  
**Description:** Standalone roadmap page outside the dashboard.  
**Features:**

- Personal learning roadmap access
- Separate from dashboard roadmap overview

### `/settings`

**Page:** Settings  
**Description:** Global settings page outside the dashboard.  
**Features:**

- General user settings
- Distinct from dashboard-scoped settings

---

## 6) Upgrade / Monetization

### `/upgrade`

**Page:** Upgrade  
**Description:** Subscription upgrade page.  
**Features:**

- Path for moving from free to paid plans
- Likely shows plan comparison or upgrade CTA

---

## 7) App-Level Infrastructure Pages

### `app/layout.tsx`

**Page:** Root layout  
**Description:** Global layout for the entire application.  
**Features:**

- Shared app shell
- Global providers and common structure

### `app/providers.tsx`

**Page:** Providers wrapper  
**Description:** Application-level provider setup.  
**Features:**

- Global context/provider composition
- Likely includes theme and data-layer providers

### `app/globals.css`

**Page:** Global styles  
**Description:** Shared stylesheet for the app.  
**Features:**

- Global theme and base styles
- Tailwind/global design tokens

---

## 8) Page Group Summary

### Public-facing pages

- `/`
- `/login`
- `/register`
- `/signin` → redirect
- `/signup` → redirect

### User setup pages

- `/onboarding`
- `/profile-setup` → redirect

### Learning workspace pages

- `/dashboard`
- `/dashboard/analytics`
- `/dashboard/courses`
- `/dashboard/roadmaps`
- `/dashboard/ai-coach`
- `/dashboard/assessments`
- `/dashboard/community`
- `/dashboard/help`
- `/dashboard/resources`
- `/dashboard/settings`

### Course management pages

- `/courses`
- `/courses/generate`
- `/courses/[id]`

### Utility/other pages

- `/roadmap`
- `/settings`
- `/upgrade`

---

## 9) Notes on Route Behavior

A few routes are clearly maintained for backward compatibility:

- `/signin` redirects to `/login`
- `/signup` redirects to `/register`
- `/profile-setup` redirects to `/onboarding`

This suggests the app has evolved toward a newer auth/onboarding structure while preserving older URLs.

If you want, I can also turn this into:

1. a polished `README.md` section,
2. a standalone `frontend-pages.md` file, or
3. a route map table with columns for **path**, **purpose**, **key features**, and **status**.