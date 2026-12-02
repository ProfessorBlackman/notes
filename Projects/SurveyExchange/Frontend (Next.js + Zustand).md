## 1. Product Overview

The frontend is a responsive web application that allows users to:

- Earn credits by answering surveys
- Spend credits to boost their own surveys
- Manage surveys, responses, and credits seamlessly

This replaces the current Vite React setup with a scalable **Next.js App Router architecture**.

Aligned with core platform vision in

---

## 2. Goals

### Primary Goals

- Fast, responsive UI (<500ms perceived latency)
- Real-time UI updates (credits, responses)
- Clean separation of global vs server state
- Mobile-first usability (students in Ghana context)

### Non-Goals (v1)

- Offline-first support
- Advanced analytics dashboards
- Notifications system

---

## 3. Tech Stack

|Layer|Technology|
|---|---|
|Framework|Next.js (App Router)|
|State|Zustand|
|Data Fetching|React Query / TanStack Query|
|Styling|Tailwind CSS|
|API Client|Axios|
|Auth|JWT (stored in memory + secure cookie fallback)|

---

## 4. Core Features

### 4.1 Authentication

#### Functional Requirements

- Register (email, password, name, institution, field)
- Login (JWT stored client-side)
- Auto-login via persisted session
- Logout (clear store + token)

#### UX Requirements

- Show credit bonus after signup (+10)
- Inline validation errors
- Redirect to feed after login

---

### 4.2 Survey Feed

#### Functional Requirements

- Paginated feed (10 per page)
- Filter by category
- Boosted surveys always appear first
- Exclude surveys user already answered

#### UI Components

- SurveyCard
- FilterBar
- Pagination controls

#### State (Zustand)

```ts
feed: {
  surveys: Survey[]
  page: number
  hasMore: boolean
  filters: { category?: string }
}
```

---

### 4.3 Survey Creation

#### Functional Requirements

- Create survey with:
    - Title
    - Description
    - Category
    - Estimated time
    - Questions (5 types)

#### Question Types

- Multiple choice
- Checkbox
- Short text
- Rating (1–5)
- Yes/No

#### UX

- Dynamic question builder
- Add/remove/reorder questions
- Preview before submit

---

### 4.4 Respond to Survey

#### Functional Requirements

- One response per survey enforced
- Cannot respond to own survey
- Submit answers

#### UX

- Progress indicator
- Validation before submit
- Success state:
    - "+1 credit earned"

---

### 4.5 Credits System UI

#### Functional Requirements

- Display current balance
- Show transaction history
- Instant updates after:
    - Survey completion
    - Boost purchase

#### UI Components

- CreditBalanceBadge
- TransactionList

---

### 4.6 Boosting

#### Functional Requirements

- Boost survey (-5 credits)
- Show boost expiry timer (24h)

#### UX

- Confirmation modal
- Disabled button if insufficient credits

---

### 4.7 My Surveys Dashboard

#### Functional Requirements

- List user’s surveys
- Show:
    - Response count
    - Progress toward target
    - Boost status

---

## 5. State Management Strategy

### Zustand Responsibilities

- Auth state (user + token)
- Credit balance (global)
- UI state (modals, filters)

### React Query Responsibilities

- Server data:
    - Feed
    - Surveys
    - Transactions

---

## 6. Routing Structure (Next.js)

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
  /settings
```

---

## 7. API Integration Layer

Centralized API client:

```ts
/api/client.ts
```

Responsibilities:

- Attach JWT
- Handle 401 globally
- Retry logic (optional)

---

## 8. Performance Requirements

- Feed load < 500ms
- Optimistic UI updates for credits
- Lazy load survey details

---

## 9. Security Considerations

- No token in localStorage (prefer memory + cookie fallback)
- CSRF-safe patterns for mutations
- Input sanitization

---

## 10. Success Metrics

- Survey completion rate
- Avg session duration
- Credits earned/spent ratio
- Feed engagement (scroll depth)

---