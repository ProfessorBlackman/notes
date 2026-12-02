
> **Minklet** is a B2B marketing SaaS that combines intelligent link shortening with compliant lead capture. Marketers create short links, optionally gate them behind a password or a custom lead-capture form, then share them across any channel. Visitors who click the link are redirected instantly after submitting the form, and the marketer sees every lead, click, and geographic dimension in a real-time analytics dashboard.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Service: `secure-link-funnel` (Dashboard)](#3-service-secure-link-funnel-dashboard)
4. [Service: `mink-redirector` (Public Redirector)](#4-service-mink-redirector-public-redirector)
5. [Shared Data Layer — Firestore](#5-shared-data-layer--firestore)
6. [Authentication & Session Management](#6-authentication--session-management)
7. [Link Gating System](#7-link-gating-system)
8. [Analytics Pipeline](#8-analytics-pipeline)
9. [Lead Management & GDPR](#9-lead-management--gdpr)
10. [Security Model](#10-security-model)
11. [Infrastructure & Deployment](#11-infrastructure--deployment)
12. [Key Libraries & Dependencies](#12-key-libraries--dependencies)
13. [Environment Variables](#13-environment-variables)
14. [Directory Structure](#14-directory-structure)

---

## 1. Project Overview

### What it does

| Persona | Action | Value |
|---------|--------|-------|
| Marketer | Creates a short link and attaches a lead-capture form | Captures verified contact details before granting content access |
| Visitor | Clicks the short link, fills in the form, gets redirected immediately | Frictionless, branded experience |
| Marketer | Views the dashboard | Sees click timeline, countries, referrers, devices, and all collected leads |

### Product features at a glance

- **Link shortening** with custom slugs and optional expiry dates
- **Three gate types:** no gate (instant redirect), password-protected, or lead-capture form
- **Drag-and-drop form builder** with 10 field types and live preview
- **Themed, branded forms** — custom hex colors applied per link
- **QR code generation** with optional logo overlay
- **Real-time analytics** — timeline, geo breakdown, device, browser, OS, referrer, source
- **Lead dashboard** — search, filter, CSV + XLSX export
- **GDPR/CCPA tooling** — data-policy consent field, right-to-erasure (Art. 17), right of access (Art. 15), audit log, configurable retention policy
- **Demo mode** — unauthenticated visitors can try the product; demo links expire in 24 hours

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser / Client                         │
└───────────┬────────────────────────────┬────────────────────────┘
            │                            │
            ▼                            ▼
┌───────────────────────┐   ┌──────────────────────────────────┐
│   secure-link-funnel  │   │        mink-redirector           │
│   (Dashboard App)     │   │    (Public Redirect Service)     │
│                       │   │                                  │
│  Next.js 15 App Router│   │  Next.js 15 App Router           │
│  NextAuth v5 (JWT)    │   │  Edge + Node.js runtimes         │
│  Hosted: Vercel       │   │  Hosted: AWS Amplify             │
└───────────┬───────────┘   └──────────────┬───────────────────┘
            │                              │
            └──────────────┬───────────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │    Firebase / GCP      │
              │                        │
              │  • Firestore (NoSQL)   │
              │  • Firebase Auth       │
              │  • Firebase Storage    │
              └────────────────────────┘
                           │
                    ┌──────┴──────┐
                    │   Sentry    │
                    │ (Error Mon) │
                    └─────────────┘
```

### Service responsibilities

| | `secure-link-funnel` | `mink-redirector` |
|-|----------------------|-------------------|
| **Purpose** | Authenticated management UI | Public-facing redirect + lead capture |
| **Users** | Signed-in marketers | Anonymous end-users clicking shared links |
| **Reads Firestore** | Firebase Client SDK (authenticated) | Firebase Client + Admin SDK |
| **Writes Firestore** | Client SDK (links, QR) + Admin SDK (leads, analytics) | Admin SDK (leads, analytics, click counts) |
| **Auth** | NextAuth v5 / Firebase Auth | No user auth; per-request rate limiting |
| **Rendering** | Server Components + Client Components | Primarily Client Components (Edge runtime) |

### Data flow for a link click

```
Visitor clicks https://go.minklet.com/abc123
        │
        ▼
mink-redirector: [shortCode]/page.tsx
  └── loadLinkWithAnalytics(shortCode)
        ├── getLinkByShortCode()   ← Firestore read (links collection)
        ├── isLinkExpired()?       ← check expiresAt
        ├── void fetch('/api/analytics', …) ← fire-and-forget
        └── return link

  ┌── gate type?
  ├── none     → isSafeUrl() → window.location.href = destinationUrl
  ├── password → /p/[shortCode] page → POST /api/verify-password (rate-limited)
  └── form     → /f/[shortCode] page → user fills form → POST /api/leads
                                                        → increment click count
                                                        → redirect
```

---

## 3. Service: `secure-link-funnel` (Dashboard)

**Root:** `secure-link-funnel/`  
**Package manager:** pnpm  
**Framework:** Next.js 15 (App Router)

### 3.1 Pages & Routes

```
app/
├── page.tsx                        # Landing / demo form
├── login/                          # Sign in
├── signup/                         # Create account
├── dashboard/
│   ├── page.tsx                    # Home — aggregate metrics + links list
│   ├── links/
│   │   ├── page.tsx                # All links, search, filter by status/lead
│   │   ├── new/page.tsx            # Create link wizard (3 steps)
│   │   └── [id]/
│   │       ├── page.tsx            # Link detail + analytics
│   │       ├── qr/page.tsx         # QR code editor
│   │       └── leads/page.tsx      # Leads for a single link
│   └── leads/
│       └── page.tsx                # All leads across all links
├── about/, contact/, terms/,
│   privacy/, cookies/, security/,
│   help/, status/                  # Static / legal pages
└── api/
    ├── auth/[...nextauth]/         # NextAuth handler
    ├── analytics/
    │   ├── link/                   # POST — per-link event query
    │   └── aggregate/              # GET  — cross-link aggregate query
    ├── dashboard/                  # GET  — dashboard summary metrics
    ├── geo/                        # GET  — CloudFront geo headers proxy
    ├── health/                     # GET  — Firestore connectivity check
    ├── leads/
    │   ├── route.ts                # POST — submit lead (called by redirector)
    │   ├── [leadId]/               # DELETE — GDPR Art. 17 erasure
    │   ├── export-log/             # POST — audit log for bulk exports
    │   └── download-data/          # GET  — GDPR Art. 15 right of access
    └── internal/
        └── purge-leads/            # POST — scheduled data retention cleanup
```

### 3.2 Link Creation Wizard

The three-step wizard at `/dashboard/links/new` collects:

| Step | Fields |
|------|--------|
| 1 — Basics | Destination URL, title, description, optional expiry date, optional custom slug |
| 2 — Gate | Gate type (none / password / form), then password input or form builder |
| 3 — Appearance | Link tags; QR code preview |

URL validation enforces `http:` or `https:` protocol only. Custom slugs are validated for uniqueness before saving.

### 3.3 Form Builder

`components/form-builder-panel.tsx` — a multi-step builder that outputs a `FormField[]` array stored in `gateConfig.formFields`.

**Available field types:**

| Type | Description |
|------|-------------|
| `text` | Single-line text input (max 500 chars) |
| `email` | Email input with regex validation |
| `tel` | Phone input (`+` and digits, 6–20 chars) |
| `textarea` | Multi-line input (max 2 000 chars) |
| `select` | Dropdown with configurable options |
| `checkbox` | Boolean checkbox |
| `alert` | Non-input info/warning/error banner |
| `title` | Heading display element |
| `paragraph` | Body-text display element |
| `hyperlink` | External link element |
| `dataPolicy` | Consent checkbox linked to a policy URL |

Field names are sanitized to `[a-zA-Z0-9_]` and validated against a reserved-names list. Theme hex colors are validated with `/^#[0-9A-Fa-f]{6}$/` before storage. A live `FormPreviewModal` renders the form as the user builds it.

### 3.4 Analytics Dashboard

The dashboard home (`app/dashboard/page.tsx`) shows aggregate metrics for all links:
- Total clicks (rolling window)
- Total leads
- Conversion rate (leads / clicks)
- Click timeline chart (Recharts)

The link detail page (`app/dashboard/links/[id]/page.tsx`) shows per-link breakdowns:
- Click timeline (day granularity)
- Top countries / regions (table)
- Referrer sources (bar chart)
- Device types (pie chart)
- Browser / OS breakdown

Both analytics routes accept an optional `timezone` parameter (IANA string, e.g. `America/New_York`). Date boundaries are shifted to the correct UTC equivalents for the user's local day, preventing off-by-one errors for non-UTC users.

### 3.5 Server Actions

`app/actions/auth.ts` contains the sign-up server action:
- Validates email format with regex before calling Firebase
- Creates the Firebase Auth user
- Returns structured error objects to the form

---

## 4. Service: `mink-redirector` (Public Redirector)

**Root:** `mink-redirector/`  
**Package manager:** yarn  
**Framework:** Next.js 15 (App Router)  
**Hosting:** AWS Amplify

### 4.1 Pages & Routes

```
src/app/
├── page.tsx                     # Root landing / demo entry point
├── [shortCode]/page.tsx         # No-gate: instant redirect
├── p/[shortCode]/page.tsx       # Password-gated redirect
├── f/[shortCode]/page.tsx       # Form-gated lead capture
└── api/
    ├── analytics/               # POST — record link event to Firestore
    ├── geo/                     # POST — extract geo from CloudFront headers (Edge)
    ├── increment-clicks/        # POST — atomic click counter increment
    ├── leads/                   # POST — store captured lead
    ├── verify-password/         # POST — server-side password check (rate-limited)
    ├── status/                  # GET  — health check (Firestore ping)
    └── internal/
        └── cleanup-demo-links/  # POST — batch delete expired demo links
```

### 4.2 Redirect Page Types

#### No-gate (`[shortCode]/page.tsx`)
1. Calls `loadLinkWithAnalytics(shortCode, recordInitialClick=true)`
2. Fires analytics POST (fire-and-forget via `void (async…)()`)
3. Validates `destinationUrl` with `isSafeUrl()` (must be `http:` or `https:`)
4. Sets `window.location.href`

#### Password-gated (`p/[shortCode]/page.tsx`)
1. Loads link + records analytics visit on page load
2. User enters password → POST to `/api/verify-password`
3. Server verifies hash (PBKDF2 / legacy SHA-256), enforces rate limit (10 attempts / shortCode+IP / minute)
4. On success → validates URL → redirects

#### Form-gated (`f/[shortCode]/page.tsx`)
1. Loads link, renders dynamic form fields from `gateConfig.formFields`
2. Client-side validation with 300ms debounce per field
3. On submit → POST to `/api/leads` (server validates again)
4. On 201 → increments click count → validates URL → redirects

### 4.3 Theme Rendering

Themes are stored in `gateConfig.theme` in Firestore. Before applying to inline styles, every color field is validated with `/^#[0-9A-Fa-f]{6}$/`. Invalid values fall back to the shared `DEFAULT_THEME` in `src/lib/defaults.ts`. `fontFamily` and `borderRadius` always use the defaults regardless of stored values to prevent CSS injection.

### 4.4 Analytics Recording

`loadLinkWithAnalytics()` in `src/lib/link-loader.ts`:
- Builds metadata: `referrer`, `device` (mobile/tablet/desktop), `userAgent`, `source`
- The `src` query parameter is validated against an allowlist (`link`, `email`, `social`, `qr`, `direct`, `referral`) to prevent log injection
- Fires `POST /api/analytics` without awaiting (does not block redirect latency)

`/api/analytics` (Node.js runtime):
- Reads CloudFront geo headers: `cloudfront-viewer-country`, `cloudfront-viewer-country-name`, `cloudfront-viewer-country-region`
- Parses User-Agent string (browser + OS detection)
- Writes a `linkEvents` document to Firestore using the Admin SDK

---

## 5. Shared Data Layer — Firestore

Both services share a single Firestore database. `secure-link-funnel` uses the Firebase Client SDK (authenticated as the logged-in user) and the Admin SDK (server routes). `mink-redirector` uses both SDKs.

### Collections

#### `links`

| Field | Type | Description |
|-------|------|-------------|
| `userId` | string | Owner's Firebase Auth UID |
| `shortCode` | string | 6-char random code or custom slug |
| `destinationUrl` | string | The target URL |
| `title` | string | Human-readable name |
| `description` | string | Optional subtitle |
| `requiresLeadCapture` | boolean | Whether a form gate is active |
| `gateConfig` | object | `{ type, passwordHash?, formFields?, theme? }` |
| `expiresAt` | Timestamp\|null | Optional expiry; `null` = permanent |
| `clickCount` | number | Aggregate click total |
| `tags` | string[] | User-defined labels |
| `disabled` | boolean | Soft-disable without deletion |
| `isDemo` | boolean | Created by demo flow; auto-expires in 24h |
| `qrCodeUrl` | string | Firebase Storage URL for QR PNG |
| `qrLogoUrl` | string | Firebase Storage URL for logo overlay |
| `createdAt` | Timestamp | Creation time |

#### `linkCounts`

Separate collection for atomic click increments (avoids write contention on the `links` document).

| Field | Type | Description |
|-------|------|-------------|
| `linkId` | string | Reference to `links` document |
| `clickCount` | number | Atomically incremented via `FieldValue.increment()` |

#### `linkEvents`

One document per redirect event (analytics).

| Field | Type | Description |
|-------|------|-------------|
| `linkId` | string | Reference to `links` document |
| `ts` | Timestamp | Event time (server timestamp) |
| `country` | string | ISO country code (lowercase) |
| `countryName` | string | Full country name |
| `region` | string | Region / state code |
| `referrer` | string | Normalized referrer hostname (`direct` if none) |
| `device` | string | `mobile` / `tablet` / `desktop` |
| `browser` | string | Detected browser name |
| `os` | string | Detected OS name |
| `source` | string | Allowlisted `src` param value |
| `userAgent` | string | Raw UA (truncated to 300 chars) |

**Composite indexes** (defined in `firestore.indexes.json`):
- `(linkId ASC, ts ASC)` — for per-link time-range queries
- `(linkId ASC, ts ASC, country ASC)` — for geo-filtered queries

#### `leads`

One document per form submission.

| Field | Type | Description |
|-------|------|-------------|
| `linkId` | string | Reference to the link |
| `consentGiven` | boolean | Whether the data-policy field was accepted |
| `consentTimestamp` | Timestamp | When consent was recorded |
| `createdAt` | Timestamp | Submission time |
| `email` | string | `your_email` field value |
| `name` | string | Optional |
| `company` | string | Optional |
| `phone` | string | Optional |
| `customFields` | object | All other captured fields |
| `country` / `region` | string | From geo headers |
| `browser` / `os` / `deviceType` | string | From UAParser |
| `referrer` / `source` | string | From request context |
| `ip` | string | Client IP (`x-forwarded-for`) |
| `userAgent` | object | Full UAParser result |

#### `auditLog`

Written on every GDPR-significant action.

| Field | Type | Description |
|-------|------|-------------|
| `action` | string | `leads.export`, `leads.delete`, `leads.download_my_data` |
| `actorId` | string | Firebase Auth UID of the link owner |
| `resourceId` | string\|null | Lead document ID (for delete/download) |
| `metadata` | object | Action-specific context (format, count, linkId) |
| `ts` | Timestamp | Server timestamp |

#### `_rateLimits`

Used by the Firestore-backed distributed rate limiter (both services).

| Field | Type | Description |
|-------|------|-------------|
| `count` | number | Requests in current window |
| `resetAt` | number | Unix ms timestamp when window resets |

---

## 6. Authentication & Session Management

### Provider

`secure-link-funnel` uses **NextAuth v5** (beta) with the **JWT session strategy** and **Firebase Auth** as the identity provider.

```
User submits login form
        │
        ▼
app/actions/auth.ts  (server action)
  └── Firebase signInWithEmailAndPassword()
        │
        ▼
NextAuth session created (JWT in HttpOnly cookie)
  └── session.user.id = Firebase Auth UID
```

### Route protection

`middleware.ts` runs the NextAuth `auth()` middleware on all paths (excluding `_next/static`, `_next/image`, `favicon.ico`). The `authorized` callback in `auth.config.ts`:
- Redirects unauthenticated requests to `/dashboard/**` → `/login`
- Redirects authenticated users away from `/login` → `/dashboard`
- All other routes are publicly accessible

### Request ID

Every request through middleware gets a `crypto.randomUUID()` injected as `x-request-id` into both the forwarded request headers and the response. API route handlers can read this from `req.headers.get('x-request-id')` and attach it to Sentry captures.

---

## 7. Link Gating System

### Gate types

```typescript
type GateType = "none" | "password" | "form"

interface GateConfig {
    type: GateType
    passwordHash?: string        // PBKDF2: "pbkdf2:<saltHex>:<hashHex>"
    formFields?: FormField[]
    theme?: FormTheme
}
```

### Password gate

Passwords are hashed using **PBKDF2** (100 000 iterations, SHA-256, 256-bit output) with a random salt. The hash is stored as `pbkdf2:<saltHex>:<hashHex>`.

Verification is performed **server-side** at `POST /api/verify-password` (mink-redirector). Client code never compares the raw hash. Comparison uses a timing-safe XOR loop to prevent timing attacks. Rate limiting: 10 attempts per `shortCode + IP` per 60 seconds, enforced via Firestore transactions.

Legacy hash formats are supported for backward compatibility:
- Salted SHA-256: `<saltHex>:<hashHex>`
- Unsalted SHA-256: `<hashHex>` (old demo links only)

### Form gate

The full validation pipeline:

```
Browser (on input, 300ms debounce)
  └── validateField() — lib/form-validation.ts

Browser (on submit)
  └── validateForm() — complete pass

POST /api/leads  ← mink-redirector or secure-link-funnel
  ├── CSRF Origin check
  ├── Rate limit: 10 requests / IP / minute
  ├── Re-fetch link from Firestore (inside transaction)
  ├── Re-run validateForm() server-side
  ├── EMAIL_REGEX on your_email field
  ├── Consent check on dataPolicy field
  └── addDoc('leads', enrichedLead)  — with 5s timeout
```

---

## 8. Analytics Pipeline

```
Click event
    │
    ▼
mink-redirector: void fetch('/api/analytics', payload)  ← non-blocking
    │
    ▼
POST /api/analytics  (Node.js runtime, mink-redirector)
  ├── CSRF Origin check
  ├── Parse geo from CloudFront headers
  ├── Parse UA → browser + OS
  └── db.collection('linkEvents').add(eventDoc)
    │
    ▼
Firestore: linkEvents collection

secure-link-funnel reads via Admin SDK:
  ├── POST /api/analytics/link
  │     Body: { linkId, from, to, timezone? }
  │     → WHERE linkId == X AND ts BETWEEN fromUtc AND toUtc
  │     → Returns timeline, locations, regions, referrers, devices, browsers, oses, sources
  │
  └── GET /api/analytics/aggregate
        Query: ?from=YYYY-MM-DD&to=YYYY-MM-DD&timezone=Tz
        → Fan-out: batches of 10 linkIds (Firestore `in` limit)
        → Merges results across all user's links
        → Returns same shape as per-link endpoint
```

### Timezone handling

Both endpoints accept a `timezone` IANA string (e.g. `Europe/London`). Date boundaries are converted using the "double Date" technique:

```typescript
function toUtcBoundary(dateStr: string, endOfDay: boolean, timezone: string): Date {
    const time = endOfDay ? '23:59:59.999' : '00:00:00.000'
    const approxUtc = new Date(`${dateStr}T${time}Z`)
    const localTime = new Date(approxUtc.toLocaleString('en-US', { timeZone: timezone }))
    const offset = approxUtc.getTime() - localTime.getTime()
    return new Date(approxUtc.getTime() + offset)
}
```

---

## 9. Lead Management & GDPR

### Dashboard features

- Search leads by email, name, or company
- Filter by link
- Filters persist in URL query params and `localStorage`
- Export to CSV or XLSX (uses the `xlsx` library)
- Per-row delete with confirmation dialog

### GDPR compliance endpoints

| Endpoint | Article | Description |
|----------|---------|-------------|
| `DELETE /api/leads/[leadId]` | Art. 17 — Right to Erasure | Verifies ownership, deletes lead, writes audit log |
| `GET /api/leads/download-data?leadId=` | Art. 15 — Right of Access | Returns all personal and technical data held for a lead as JSON |
| `POST /api/leads/export-log` | Art. 30 — Records of Processing | Client calls this when exporting; logs format, count, linkId |
| `POST /api/internal/purge-leads` | Retention policy | Deletes leads older than `LEAD_RETENTION_DAYS` (default 730 days); protected by `INTERNAL_PURGE_SECRET` |

### Consent model

- Every form with a `dataPolicy` field records `consentGiven: boolean` and `consentTimestamp` alongside the lead
- If the `dataPolicy` field is `required: true`, a missing consent blocks the lead from being stored
- The consent field name is dynamic (set by the marketer in the form builder)

---

## 10. Security Model

### Defense-in-depth summary

| Layer | Control |
|-------|---------|
| Network | CSRF: `Origin` vs `Host` comparison on all state-mutating POST routes |
| Authentication | NextAuth JWT (HttpOnly cookie); dashboard routes require valid session |
| Authorization | Every lead operation verifies `linkSnap.data().userId === session.user.id` |
| Rate limiting | Firestore-backed distributed rate limiter (atomic transactions); keyed on `action:IP` |
| Input validation | URL protocol whitelist, hex color regex, field name charset, email/phone regex, string length caps |
| Password storage | PBKDF2 (100k iterations, random salt); timing-safe comparison server-side |
| XSS prevention | Theme colors validated before inline styles; React escapes all text content |
| Data minimization | `sendDefaultPii: false` in Sentry across all configs |
| Secrets | Sentry DSN in env vars; no secrets in source; internal endpoints behind `Bearer` shared secret |
| Observability | Sentry error capture on all unhandled exceptions; structured JSON logger; `x-request-id` trace header |

### CSRF strategy

```typescript
export function validateCsrfOrigin(req: Request): boolean {
    const origin = req.headers.get('origin')
    if (!origin) return true          // server-to-server calls have no Origin
    const host = req.headers.get('host')
    if (!host) return false
    try { return new URL(origin).host === host } catch { return false }
}
```

Applied to: `POST /api/leads`, `POST /api/analytics`, `POST /api/increment-clicks`, `POST /api/verify-password`, `DELETE /api/leads/[leadId]`, `POST /api/leads/export-log`, `GET /api/analytics/*`.

---

## 11. Infrastructure & Deployment

### `secure-link-funnel`

| Concern | Solution |
|---------|----------|
| Hosting | Vercel (recommended) |
| Runtime | Node.js (server routes) + Edge (middleware) |
| Package manager | pnpm |
| Error monitoring | Sentry (`@sentry/nextjs`) |
| Analytics UI | `@vercel/analytics` |

### `mink-redirector`

| Concern | Solution |
|---------|----------|
| Hosting | AWS Amplify |
| Runtime | Edge (geo/status routes) + Node.js (leads/analytics/verify-password) |
| Package manager | yarn |
| Geo enrichment | CloudFront viewer headers (injected by Amplify CDN) |
| Error monitoring | Sentry (`@sentry/nextjs`) |

### Firebase / GCP

| Service | Purpose |
|---------|---------|
| Firestore | Primary database (NoSQL, real-time) |
| Firebase Auth | User identity for `secure-link-funnel` |
| Firebase Storage | QR code PNG and logo image storage |

### Scheduled jobs

Both services expose secret-protected internal endpoints that should be called by a scheduler (Vercel Cron, AWS EventBridge, GitHub Actions):

| Service | Endpoint | Frequency | Purpose |
|---------|----------|-----------|---------|
| `secure-link-funnel` | `POST /api/internal/purge-leads` | Daily | Delete leads older than retention threshold |
| `mink-redirector` | `POST /api/internal/cleanup-demo-links` | Hourly | Delete expired 24-hour demo links |

---

## 12. Key Libraries & Dependencies

### Both services

| Library | Version | Role |
|---------|---------|------|
| Next.js | 15.x | Framework (App Router) |
| React | 19.x | UI |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Styling |
| Radix UI / shadcn | various | Accessible component primitives |
| `firebase` | 12.x | Client-side Firestore + Auth |
| `firebase-admin` | 13.x | Server-side Firestore writes |
| `@sentry/nextjs` | 10.x | Error and performance monitoring |
| `ua-parser-js` | 2.x | User-agent parsing |
| `lucide-react` | 0.454 | Icon library |
| `clsx` + `tailwind-merge` | — | Class name utilities |
| `zod` | 3.x | Schema validation |

### `secure-link-funnel` only

| Library | Role |
|---------|------|
| `next-auth` 5 beta | Session management |
| `@auth/firebase-adapter` | NextAuth ↔ Firebase Auth bridge |
| `recharts` | Analytics charts |
| `qrcode` | QR code generation |
| `xlsx` | Lead export to `.xlsx` |
| `uuid` | Request ID generation |

### `mink-redirector` only

| Library | Role |
|---------|------|
| `react-hook-form` | Form state management |
| `@hookform/resolvers` | Zod resolver for form validation |
| `date-fns` | Date utilities |

---

## 13. Environment Variables

### `secure-link-funnel`

```bash
# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin SDK
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_SERVICE_ACCOUNT_KEY=   # PEM private key (or use JSON below)
FIREBASE_SERVICE_ACCOUNT_JSON=  # Full service account JSON (alternative)

# NextAuth
AUTH_SECRET=                    # 32-byte random string
NEXTAUTH_URL=                   # e.g. https://app.minklet.com

# Redirector (used to construct short link preview URLs)
NEXT_PUBLIC_REDIRECTOR_URL=     # e.g. https://go.minklet.com

# Sentry
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=         # Same value; used in client bundle

# Internal scheduler secret
INTERNAL_PURGE_SECRET=          # Protects /api/internal/purge-leads

# Data retention
LEAD_RETENTION_DAYS=730         # Optional; defaults to 730 (2 years)
```

### `mink-redirector`

```bash
# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase Admin SDK
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_SERVICE_ACCOUNT_KEY=
FIREBASE_SERVICE_ACCOUNT_JSON=  # alternative

# App URLs
NEXT_PUBLIC_APP_URL=            # e.g. https://app.minklet.com (dashboard URL)

# Sentry
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=

# Internal scheduler secret
INTERNAL_CLEANUP_SECRET=        # Protects /api/internal/cleanup-demo-links
```

---

## 14. Directory Structure

### `secure-link-funnel`

```
secure-link-funnel/
├── app/
│   ├── actions/
│   │   └── auth.ts                 # Sign-up / sign-in server actions
│   ├── api/                        # API routes (see §3.1)
│   ├── dashboard/                  # Protected pages
│   └── (public pages)
├── components/
│   ├── form-builder-panel.tsx      # Drag-and-drop form builder
│   ├── form-preview-modal.tsx      # Live form preview
│   └── ui/                         # shadcn components
├── lib/
│   ├── analytics.ts                # Client-side analytics helpers
│   ├── api-auth.ts                 # requireSession() helper
│   ├── api-response.ts             # Typed response helpers (ok, badRequest, …)
│   ├── audit-log.ts                # writeAuditLog() — GDPR audit trail
│   ├── auth.ts                     # NextAuth config + distributed rate limit
│   ├── csrf.ts                     # validateCsrfOrigin()
│   ├── firebase.ts                 # Firebase Client SDK instance
│   ├── links.ts                    # Link + lead CRUD, PBKDF2 hashing, CSV/XLSX export
│   ├── logger.ts                   # Structured JSON logger
│   ├── server-firebase.ts          # Firebase Admin SDK instance
│   ├── server-rate-limit.ts        # Firestore-backed rate limiter
│   └── utils.ts                    # cn(), utility functions
├── auth.ts                         # NextAuth initialization
├── auth.config.ts                  # Authorized callback + session callback
├── middleware.ts                   # Auth middleware + x-request-id
├── instrumentation.ts              # Env var validation + Sentry init
├── firestore.indexes.json          # Required composite index definitions
├── sentry.server.config.ts
└── sentry.edge.config.ts
```

### `mink-redirector`

```
mink-redirector/
├── src/
│   ├── app/
│   │   ├── [shortCode]/page.tsx    # No-gate redirect
│   │   ├── p/[shortCode]/page.tsx  # Password-gated redirect
│   │   ├── f/[shortCode]/page.tsx  # Form-gated lead capture
│   │   └── api/                    # API routes (see §4.1)
│   ├── components/
│   │   └── ui/                     # shadcn components
│   └── lib/
│       ├── analytics.ts            # recordLinkEvent() (client-side fallback)
│       ├── csrf.ts                 # validateCsrfOrigin()
│       ├── defaults.ts             # DEFAULT_THEME constant
│       ├── firebase.ts             # Firebase Client SDK instance
│       ├── firebase-admin.ts       # Firebase Admin SDK (singleton)
│       ├── form-validation.ts      # validateField(), validateForm()
│       ├── link-loader.ts          # loadLinkWithAnalytics(), createAnalyticsMetadata()
│       ├── links.ts                # getLinkByShortCode(), verifyPassword(), …
│       ├── logger.ts               # Structured JSON logger
│       ├── server-firebase.ts      # Firebase Client SDK (server context)
│       ├── server-rate-limit.ts    # Firestore-backed rate limiter
│       └── utils.ts                # cn(), parseUserAgent(), isSafeUrl()
│   ├── instrumentation-client.ts   # Sentry client init
│   └── middleware.ts               # Cache-control headers + x-request-id
├── sentry.server.config.ts
└── sentry.edge.config.ts
```
