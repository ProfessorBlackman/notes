## 1. Mission

You are building the frontend for **SurveyExchange**, a survey exchange platform for Ghanaian students and researchers.

The frontend must:
- Be fast, responsive, and mobile-friendly
- Correctly integrate with the backend API
- Maintain strict consistency of credits and survey state
- Never implement business logic that belongs in the backend

---

## 2. Tech Stack (MANDATORY)

- Next.js (App Router)
- TypeScript
- Zustand (global state)
- TanStack Query (server state)
- Axios (API client)
- Tailwind CSS (styling)

DO NOT:
- Use Redux
- Use Context API for global state (except edge cases)
- Store server data in Zustand

---

## 3. Architecture Rules (STRICT)

### 3.1 Separation of Concerns

| Type | Tool |
|------|------|
| Server data | React Query |
| Global UI state | Zustand |
| API calls | Axios client |
| Routing | Next.js App Router |

---

### 3.2 Folder Structure

```

/app  
/auth  
/login  
/register  
/feed  
/survey  
/create  
/[id]  
/dashboard  
/my-surveys  
/credits

/components  
/ui  
/survey  
/layout

/lib  
/api  
/hooks  
/utils

/store  
authStore.ts  
uiStore.ts

/types

````

DO NOT mix concerns across folders.

---

## 4. State Management Rules

### 4.1 Zustand (ONLY for global UI + auth)

Allowed:
- auth user
- JWT token
- credit balance (mirrored, not source of truth)
- UI state (modals, filters)

Example:
```ts
auth: {
  user: User | null
  token: string | null
  credits: number
}
````

---

### 4.2 React Query (ALL server state)

Must handle:

- survey feed
- survey details
- user surveys
- credit transactions

Rules:

- Always use query keys
- Always invalidate queries after mutations
- Use optimistic updates ONLY for credits

---

## 5. API Layer Rules

### 5.1 Central API Client

Create:

```
/lib/api/client.ts
```

Responsibilities:

- Attach JWT to headers
- Handle 401 (logout user)
- Base URL config

Example:

```ts
Authorization: Bearer <token>
```

---

### 5.2 No Direct Fetch Calls

DO NOT:

- Call fetch directly in components

ALWAYS:

- Use centralized API functions

---

## 6. Core Features Implementation

---

### 6.1 Authentication

Pages:

- `/auth/login`
- `/auth/register`

Requirements:

- Store JWT in memory (Zustand)
- Persist session (optional cookie fallback)
- Redirect after login

DO NOT:

- Store JWT in localStorage

---

### 6.2 Survey Feed

Page:

- `/feed`

Requirements:

- Paginated (10 per page)
- Filter by category
- Boosted surveys appear first (backend-controlled)

UI:

- SurveyCard
- FilterBar

DO NOT:

- Sort boosted surveys on frontend

---

### 6.3 Survey Creation

Page:

- `/survey/create`

Features:

- Dynamic question builder
- Support 5 question types:
    
    - multiple choice
    - checkbox
    - short text
    - rating (1–5)
    - yes/no

Rules:

- Validate before submit
- Allow preview

---

### 6.4 Take Survey

Page:

- `/survey/[id]`

Requirements:

- Fetch survey details
- Render questions dynamically
- Submit answers

UX:

- Progress indicator
- Disable submit until valid

---

### 6.5 Credits System

Global:

- Credit balance visible in navbar

Page:

- `/dashboard/credits`

Requirements:

- Show transaction history
- Update balance instantly after:
    - survey completion
    - boost

IMPORTANT:

- Backend is source of truth
- Frontend only mirrors state

---

### 6.6 Boosting

Action:

- Button on user's survey

Rules:

- Disable if credits < 5
- Show confirmation modal

After success:

- Deduct credits immediately (optimistic update)
- Refetch user + feed

---

### 6.7 My Surveys

Page:

- `/dashboard/my-surveys`

Display:

- list of surveys
- response count
- boost status

---

## 7. UI/UX Rules

- Mobile-first design
- Clean, minimal UI
- Fast interactions (<100ms feedback)

### Required Components

- Button
- Input
- Modal
- Card
- Badge (for credits)

---

## 8. Performance Rules

- Use React Query caching
- Avoid unnecessary re-renders
- Lazy load heavy components

Target:

- Feed loads under 500ms (perceived)

---

## 9. Error Handling

Must handle:

- 400 → show validation errors
- 401 → logout + redirect
- 403 → show permission message
- 404 → show empty state

---

## 10. Security Rules

- Never expose sensitive data
- Never trust frontend validation
- Sanitize user input before display

---

## 11. Anti-Patterns (FORBIDDEN)

DO NOT:

- Store server data in Zustand
- Duplicate backend logic (credits, validation, etc.)
- Use localStorage for auth token
- Perform business logic in components
- Hardcode API URLs

---

## 12. Definition of Done

A feature is complete only if:

- UI works correctly
- API integration works
- State updates correctly
- Errors are handled
- Loading states exist

---

## 13. Development Order (MANDATORY)

1. Setup project (Next.js + Tailwind + Zustand + React Query)
2. Setup API client
3. Implement auth (login/register)
4. Build survey feed
5. Build survey detail + response flow
6. Build survey creation
7. Build credits system
8. Build boosting
9. Build dashboard pages
10. Polish UI

DO NOT skip order.

---

## 14. Guiding Principle

> The frontend is a **reflection of backend truth**, not a source of truth.

If there is ever a conflict:

- Backend wins
- Frontend must refetch

---

## 15. Final Warning

This system includes a **credit economy**.

If the frontend:

- incorrectly updates credits
- allows duplicate actions
- or desynchronizes state

It will break user trust.

Always prioritize:

- consistency
- correctness
- clarity