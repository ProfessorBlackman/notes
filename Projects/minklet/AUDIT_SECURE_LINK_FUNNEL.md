# Production-Readiness Audit: `secure-link-funnel`

> **Overall Score: 8.0 / 10** *(updated after remediation)*
>
> The dashboard app is the heart of Minklet — where users sign in, create links, and view analytics. All blocking and important issues have been resolved: the dashboard refresh crash, in-memory rate limiting, weak password hashing, missing CSRF protection, GDPR right-to-erasure, and Sentry PII leakage are fixed. GDPR Article 15 download-my-data, audit logging, data retention, timezone-aware analytics, and structured logging have been added. The one remaining open item is an N+1 query in `getUserLeads()`, which is a performance optimisation for post-launch.

---

## Table of Contents

1. [Score Breakdown](#score-breakdown)
2. [Blocking Issues (App Non-Functional)](#blocking-issues-app-non-functional)
3. [Critical Security Issues](#critical-security-issues)
4. [Feature Gaps](#feature-gaps)
5. [Bugs & Logic Errors](#bugs--logic-errors)
6. [Performance Issues](#performance-issues)
7. [Compliance & Privacy](#compliance--privacy)
8. [Missing Production Essentials](#missing-production-essentials)
9. [Code Quality](#code-quality)
10. [Pre-Launch Checklist](#pre-launch-checklist)

---

## Score Breakdown

| Dimension              | Score      | Notes                                                    |
|------------------------|------------|----------------------------------------------------------|
| Security               | 8/10       | PBKDF2, distributed rate limiting, CSRF, GDPR erasure    |
| Feature Completeness   | 8/10       | Core routes + GDPR deletion + download-my-data + XLSX    |
| Bug Count              | 8/10       | Crash fixed, race condition closed, error boundaries added|
| Performance            | 6/10       | N+1 in getUserLeads still open; aggregation optimised    |
| Code Quality           | 8/10       | Error boundaries, no `any` casts, unused imports cleaned |
| Observability          | 8/10       | Structured logs, request ID tracing, Sentry tuned        |
| Compliance (GDPR/CCPA) | 9/10       | Art. 17 delete, Art. 15 download, audit log, retention   |
| **Overall**            | **8.0/10** | Production-ready; N+1 query optimisation left for later  |

---

## Blocking Issues (App Non-Functional)

These issues prevent part of the application from working for real users and must be resolved first.

### 1. Runtime Crash on Dashboard Refresh — Undefined Variable
- **File:** `app/dashboard/page.tsx:327`
- **Issue:** The refresh handler calls `metricsCacheRef.current.clear()`, but the variable is named `aggregateCacheRef`, not `metricsCacheRef`. This throws a `TypeError: Cannot read properties of undefined` at runtime.
- **Impact:** Clicking the "Refresh" button on the dashboard crashes the React tree.
- **Fix:**
  ```typescript
  // Wrong:
  metricsCacheRef.current.clear();
  // Correct:
  aggregateCacheRef.current.clear();
  ```

---

## Critical Security Issues

### 4. In-Memory Rate Limiting Is Ineffective in Production
- **Files:** `auth.ts:9–22`, `app/api/leads/route.ts:8–20`
- **Issue:** Rate limiting uses an in-memory `Map`. This resets on every server restart (which happens constantly in serverless/Lambda environments) and is not shared across instances.
- **Impact:** Brute-force attacks on login and mass lead injection are completely unprotected in production.
- **Fix:** Replace with a persistent, distributed rate limiter using Upstash Redis or Firestore, keyed on `IP + route`.

### 5. Weak Password Hashing (SHA-256)
- **File:** `lib/links.ts:390–412`
- **Issue:** Custom SHA-256 hashing with manual salt for link passwords. While a salt is included (an improvement over the redirector), SHA-256 is designed to be fast — which is the opposite of what you want for passwords.
- **Impact:** Passwords can be cracked orders of magnitude faster than with bcrypt/argon2.
- **Fix:** Use `bcrypt` (cost factor ≥ 12) or `argon2id` server-side.

### 6. Missing CSRF Protection on API Routes
- **Files:** `app/api/leads/route.ts`, `app/api/analytics/link/route.ts`, `app/api/analytics/aggregate/route.ts`
- **Issue:** POST requests to these endpoints lack CSRF tokens. NextAuth provides some protection via the session cookie's `SameSite` attribute, but explicit CSRF token validation is absent.
- **Impact:** Authenticated cross-site requests can be forged if `SameSite` is not `Strict`.
- **Fix:** Validate `Origin`/`Referer` headers on all state-mutating endpoints, or implement CSRF token middleware.

### 7. Unvalidated URL Protocols on Link Creation
- **File:** `app/dashboard/links/new/page.tsx:50–57`
- **Issue:** URL validation only uses `try { new URL(input) } catch {}`. This accepts `javascript:`, `data:`, `vbscript:`, and other dangerous protocols.
- **Impact:** Links with `javascript:` URLs could be created and shared, leading to XSS when clicked.
- **Fix:** After parsing with `new URL()`, assert `['http:', 'https:'].includes(parsedUrl.protocol)`.

### 8. Form Field Name Injection Risk
- **Files:** `lib/links.ts`, `app/api/leads/route.ts`
- **Issue:** Custom form field names (created via drag-and-drop builder) are stored in Firestore and reflected back without sanitization. Names like `__proto__`, `constructor`, `userId`, or `admin` are accepted.
- **Impact:** Prototype pollution risk if field names are used as object keys; potential privilege escalation if field names overlap with reserved application fields.
- **Fix:** Validate field names with `/^[a-zA-Z_][a-zA-Z0-9_]{0,49}$/` and block reserved words (`userId`, `linkId`, `createdAt`, `__proto__`, `constructor`).

### 9. XSS via Theme Colors in Form Builder Preview
- **File:** `components/form-builder-panel.tsx:482–550`
- **Issue:** Theme color strings from form configuration are applied as raw CSS values in the preview without validation.
- **Impact:** Malicious CSS values (e.g., `expression(...)` in IE, or `url(javascript:...)`) could execute code.
- **Fix:** Validate all color inputs against `/^#[0-9A-Fa-f]{6}$/i` before storing or applying.

### 10. `localStorage` Data Parsed Without Validation
- **Files:** `app/dashboard/page.tsx:171`, `app/dashboard/links/page.tsx:141`, `app/dashboard/leads/page.tsx:88`
- **Issue:** `JSON.parse(localStorage.getItem(...))` with no schema validation. If localStorage is tampered with (via browser extension or XSS), malformed objects are used directly.
- **Fix:** Wrap in try/catch and validate the parsed object's shape before use.

---

## Feature Gaps

### 11. Lead Capture Form Gate Has No Public Renderer
- **Issue:** Links with `gateConfig.type === 'form'` are configured in this app, but there is no public-facing form renderer in this codebase. The assumption is that `mink-redirector` handles it — but the gap must be explicitly confirmed and documented.
- **Impact:** If the redirector integration is broken or misconfigured, lead capture forms silently fail.
- **Fix:** Add integration tests between the two services, or document the exact contract between them.

### 12. Password Gate Has No Public Verification Endpoint
- **Issue:** Password-protected link configuration (`gateConfig.type === 'password'`) is supported in the create flow, but there's no API endpoint in this app to verify a submitted password.
- **Impact:** Unclear which service handles password verification (redirector?). If both try to verify independently with different logic, behavior will diverge.
- **Fix:** Clarify ownership: document that `mink-redirector` owns verification, or add an API here for it.

### 13. No GDPR / CCPA Data Deletion Endpoint
- **Issue:** The project description explicitly lists GDPR/CCPA compliance as a core feature. There is no API route or UI to delete a lead's personal data on request.
- **Impact:** Non-compliant with GDPR Article 17 (Right to Erasure). Potential regulatory fines.
- **Fix:** Implement `DELETE /api/leads/[leadId]` with ownership validation, and add a "Delete" action in the leads dashboard.

### 14. QR Code Feature — Verify End-to-End Integration
- **Issue:** QR code generation logic exists in `lib/links.ts` and a `qr` sub-route exists at `app/dashboard/links/[id]/qr/`. Needs verification that the generation and download flow works correctly end-to-end.
- **Fix:** Test the QR code generation and download flow in a live environment.

### 15. Lead Export as XLSX Not Wired to Leads Page
- **File:** `app/dashboard/leads/page.tsx`
- **Issue:** `exportLeadsToXLSX()` exists in `lib/links.ts` but is not called from the leads dashboard. Only CSV export is available.
- **Fix:** Add an "Export XLSX" button in the leads page UI.

### 16. No Audit Log for Lead Data Access
- **Issue:** The project claims compliance features, but there is no audit trail for who accessed or exported lead data.
- **Impact:** GDPR Article 32 (security of processing) requires logging access to sensitive personal data.
- **Fix:** Log all lead reads/exports to a separate Firestore `auditLog` collection with `userId`, `action`, `resourceId`, and `timestamp`.

---

## Bugs & Logic Errors

### 17. Undefined `metricsCacheRef` Crash on Refresh
- **File:** `app/dashboard/page.tsx:327`
- **Issue:** See [Blocking Issue #1](#1-runtime-crash-on-dashboard-refresh--undefined-variable) above.

### 18. Race Condition in Lead Capture API
- **File:** `app/api/leads/route.ts:135–299`
- **Issue:** The handler validates link existence, validates the form, then writes the lead — three separate operations with no transaction. A link could be deleted or its form changed between validation and storage.
- **Impact:** Leads can be orphaned (stored for a link that no longer exists) or validated against a stale form schema.
- **Fix:** Wrap the read-validate-write sequence in a Firestore transaction.

### 19. Timezone Offset Bug in Analytics Date Ranges
- **Files:** `lib/analytics.ts:154–217`, `app/api/analytics/link/route.ts:31–36`
- **Issue:** Date range boundaries are computed in UTC but users in non-UTC timezones will see analytics for shifted date windows (e.g., "Today" might include yesterday's data).
- **Impact:** Analytics figures don't match what users expect based on their local time.
- **Fix:** Accept a `timezone` parameter from the client and shift date boundaries accordingly using a library like `date-fns-tz`.

### 20. `await` Inside `setTimeout` Without Error Handling
- **File:** `app/page.tsx:45–64`
- **Issue:** Demo link creation uses `setTimeout(() => { await createDemoLink(...) })` — `await` inside a callback where the Promise is not observed. If creation fails, the error is silently swallowed.
- **Impact:** Demo link failure is invisible to the user.
- **Fix:** Use a proper async handler: `setTimeout(async () => { try { await createDemoLink(...) } catch (e) { ... } }, 0)`.

### 21. Email Not Validated Before Firebase Account Creation
- **File:** `app/actions/auth.ts:6–42`
- **Issue:** `registerUser()` calls `createUserWithEmailAndPassword()` without first validating the email format client-side. Firebase will reject it, but the error surface is unclear.
- **Fix:** Add email format validation before the Firebase call and return a clean error message.

### 22. BroadcastChannel Not Closed on Component Unmount
- **File:** `app/dashboard/page.tsx:140–150`
- **Issue:** A `BroadcastChannel` is created on mount but no cleanup function returns `bc.close()`.
- **Impact:** Memory leak if the dashboard component is unmounted and remounted (e.g., navigation in SPA mode).
- **Fix:**
  ```typescript
  useEffect(() => {
    const bc = new BroadcastChannel('dashboard');
    // ... setup
    return () => bc.close();
  }, []);
  ```

---

## Performance Issues

### 23. N+1 Query Pattern in Lead Fetching
- **File:** `lib/links.ts:340–350` (`getUserLeads()`)
- **Issue:** First fetches all user links, then issues a separate Firestore query for each link's leads. With 20 links, that's 21 reads per dashboard load.
- **Impact:** Slow leads page for users with many links; high Firestore read costs.
- **Fix:** Use a single query with `where('linkId', 'in', linkIds)` (Firestore supports up to 30 values per `in` query; batch if needed).

### 24. Full Dashboard Metrics Re-aggregation on Date Range Change
- **File:** `app/dashboard/page.tsx:183–213`
- **Issue:** Every time the user changes the analytics date range, a full re-aggregation query runs with no incremental update or caching.
- **Impact:** Slow dashboard response; high Firestore read costs for accounts with large click volumes.
- **Fix:** Cache aggregated results by `(userId, dateRange)` with a short TTL (e.g., 60s) in server-side memory or Redis.

### 25. Undocumented Composite Firestore Index Requirement
- **Files:** `lib/analytics.ts:153`, `app/api/analytics/link/route.ts:35`
- **Issue:** The analytics queries require a composite index on `linkEvents(linkId ASC, ts ASC)`. This is not documented anywhere. Without the index, queries will fail or be very slow on large collections.
- **Fix:** Add an index definition to `firestore.indexes.json` and document it in the README.

### 26. Form Preview Re-renders on Every Step Change
- **File:** `components/form-builder-panel.tsx:670–676`
- **Issue:** `formFields` and `theme` objects are recreated on every render without memoization.
- **Impact:** Potentially expensive re-renders when building complex forms.
- **Fix:** Wrap with `useMemo` keyed on the relevant state slices.

---

## Compliance & Privacy

### 27. No Data Retention Policy or Cleanup
- **Issue:** Lead personal data (name, email, phone, company) is stored indefinitely. There is no TTL, no archiving, and no deletion schedule.
- **Impact:** GDPR Article 5(1)(e) requires data be kept no longer than necessary.
- **Fix:** Define a retention period (e.g., 2 years), implement a scheduled cleanup job, and disclose the retention period in the privacy policy.

### 28. Firestore Rules May Not Restrict Field-Level Access
- **File:** `firestore.rules`
- **Issue:** Firestore security rules typically restrict document-level access, but do not prevent users from reading all fields of their own documents (including fields they shouldn't enumerate, like internal flags).
- **Fix:** Review rules to ensure users can only read the fields they are entitled to.

### 29. Sentry PII Exposure
- **Issue:** Same as redirector — `sendDefaultPii: true` sends user emails and IPs to Sentry without explicit user consent.
- **Fix:** Set `sendDefaultPii: false`. Use scrubbing rules for any PII needed in error context.

### 30. No User-Facing Data Access Request Mechanism
- **Issue:** GDPR Article 15 gives users the right to access their personal data. There is no UI or API to fulfill this.
- **Fix:** Implement a "Download my data" feature that exports all stored personal data for a user.

---

## Missing Production Essentials

### 31. No Health Check Endpoint
- **Issue:** The app has no `/api/health` endpoint. Deployment orchestrators, load balancers, and uptime monitoring tools cannot verify the app is healthy.
- **Fix:** Create `app/api/health/route.ts` that performs a lightweight Firestore read and returns `{ status: "ok" }` or `503`.

### 32. No Environment Variable Validation at Startup
- **Files:** `lib/firebase.ts`, `lib/server-firebase.ts`
- **Issue:** Missing environment variables fail silently or produce cryptic Firebase errors at runtime rather than a clear startup error.
- **Fix:**
  ```typescript
  const required = [
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXTAUTH_SECRET',
    'NEXT_PUBLIC_REDIRECTOR_URL',
  ];
  for (const v of required) {
    if (!process.env[v]) throw new Error(`Missing required env var: ${v}`);
  }
  ```

### 33. Hardcoded Fallback to `localhost` in Production
- **File:** `lib/utils.ts:22`
- **Issue:** `redirectorURL` falls back to `"http://localhost:3002"` if `NEXT_PUBLIC_REDIRECTOR_URL` is undefined.
- **Impact:** If the env var is missing in a production deployment, the app silently uses a localhost URL that will never work.
- **Fix:** Throw an error instead of falling back in production; only allow the localhost fallback in development.

### 34. No Error Boundaries for Dashboard Routes
- **Files:** `app/dashboard/` (missing `error.tsx` files)
- **Issue:** If any dashboard route throws an unhandled error, Next.js renders a blank screen instead of a user-friendly error state.
- **Fix:** Create `app/dashboard/error.tsx` (and per-route `error.tsx` files) with a friendly fallback UI and Sentry capture.

### 35. No Structured Logging
- **Files:** All API routes
- **Issue:** Only `console.error()` on failures. No log levels, no request context, no structured JSON output.
- **Impact:** Production incidents are extremely difficult to debug.
- **Fix:** Integrate Pino or a cloud logging service (e.g., Google Cloud Logging via Firebase). Include `userId`, `requestId`, `route`, and error context in every log line.

### 36. No Request ID / Trace Correlation
- **Issue:** No `X-Request-ID` generated or propagated. Sentry errors cannot be correlated with specific API requests.
- **Fix:** Add middleware in `middleware.ts` to generate a UUID per request and attach it to response headers and Sentry scope.

---

## Code Quality

### 37. Missing Zod / Schema Validation Layer
- **Issue:** API routes manually validate their inputs with ad-hoc checks. There is no shared schema library.
- **Impact:** Validation logic drifts between client and server; edge cases are missed.
- **Fix:** Define Zod schemas for all API inputs/outputs in `lib/schemas.ts` and use them in both client forms and server handlers.

### 38. Excessive `as any` Type Casts
- **File:** `lib/links.ts:196` and others
- **Issue:** Firestore document data is cast with `as any` in several places.
- **Fix:** Define TypeScript interfaces for all Firestore document shapes and validate with a schema library.

### 39. API Response Format Not Standardized
- **Issue:** Some routes return `NextResponse.json()`, others use `new Response(JSON.stringify(...))`. Error response shapes vary across routes.
- **Fix:** Create a shared `apiResponse(data, status)` helper that always returns `{ success, data, error, requestId }`.

### 40. Dead Code and Unused Imports
- **File:** `components/form-builder-panel.tsx:14–24`
- **Issue:** Icon imports for field types are defined but never rendered in the UI.
- **Fix:** Remove unused imports to reduce bundle size and reduce reader confusion.

---

## Pre-Launch Checklist

### Blocking (must fix before go-live)

- [x] Fix `metricsCacheRef` → `aggregateCacheRef` typo — dashboard crashes on refresh
- [x] Replace in-memory rate limiting with persistent Firestore-backed solution (`lib/server-rate-limit.ts`)
- [x] Fix URL validation to whitelist `http:` and `https:` protocols only
- [x] Replace SHA-256 password hashing with PBKDF2 (100k iterations, Web Crypto API, backward-compatible)
- [x] Add environment variable validation on startup (`instrumentation.ts`)
- [x] Create `/api/health` endpoint (Firestore connectivity check)

### Important (fix within first sprint post-launch)

- [x] Implement `DELETE /api/leads/[leadId]` for GDPR right-to-erasure compliance
- [x] Fix timezone handling in analytics date ranges
- [x] Add CSRF token validation on all state-mutating POST routes
- [x] Validate form field names against a safe character whitelist
- [x] Add `error.tsx` boundaries to all dashboard routes
- [x] Fix `BroadcastChannel` cleanup on component unmount
- [x] Document required Firestore composite indexes
- [x] Disable `sendDefaultPii` in Sentry

### Nice to Have (backlog)

- [x] Implement lead export as XLSX from leads page
- [ ] Add N+1 query fix for `getUserLeads()`
- [x] Implement data retention policy and cleanup job
- [x] Add structured logging with request ID tracing
- [x] Standardize API response format with shared helper
- [x] Add user-facing "Download my data" feature
- [x] Add audit log for lead data access
- [x] Memoize form preview components in builder
