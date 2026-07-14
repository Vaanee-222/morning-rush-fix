# Gym Cafe — End-to-End Diagnostic Report (Prioritized)

_Date: 2026-07-14 · Scope: full app audit — routes, forms, dashboards, security, backend_

Priority key:
- **P0 — Blocker.** Must fix before any real user or launch. Security, data loss, or auth bypass.
- **P1 — Critical.** Core feature is mocked or non-functional; blocks primary user journey.
- **P2 — Important.** Quality, validation, coverage, or UX polish that should ship soon.
- **P3 — Nice-to-have.** Cleanup, minor UX, extra tests.

---

## P0 — Blockers (fix first)

### P0-1 · Admin, Partner, Delivery routes are publicly accessible
Any visitor can open `/admin/*`, `/partner/dashboard`, `/delivery/dashboard`, `/beta/dashboard`. There is no auth check, no role check, no redirect.
**Fix:** create `user_roles` table + `has_role()` SECURITY DEFINER function + `<ProtectedRoute role="…">` wrapper. Enum: `admin | partner | delivery | beta | member`. Never store roles on `profiles`.

### P0-2 · Authentication is entirely mocked
`LoginPage`, `SignupPage`, `ForgotPasswordPage`, `ResetPasswordPage` do local validation then `navigate('/dashboard')`. No Cloud call, no session, no `onAuthStateChange`.
**Fix:** wire Cloud auth (email/password + Google by default). Use `signInWithPassword`, `signUp` with `emailRedirectTo: window.location.origin`, `resetPasswordForEmail` with `redirectTo: ${origin}/reset-password`, and `onAuthStateChange` at app root.

### P0-3 · No `profiles` / `user_roles` tables exist
Cloud is enabled but the database is empty (0 tables, 0 policies, 0 functions). Once auth ships, missing tables will break dashboards immediately.
**Fix:** first migration bundle — `profiles`, `user_roles`, `has_role()`, RLS + explicit `GRANT`s on every public table.

### P0-4 · No input validation on any form
Login, signup, contact, careers, beta application, chapter suggest, admin CRUD, checkout — none use zod. Free-text goes straight to state and (eventually) the DB.
**Fix:** add zod schemas with `trim()`, `max()`, `email()`, phone regex; enforce on submit before any Cloud/API call.

### P0-5 · Enable Password HIBP check
Not enabled on Cloud auth settings. Required before real signups.

---

## P1 — Critical (core journeys not real)

### P1-1 · Checkout does not take payment
`/checkout` fakes success and routes to confirmation. No Razorpay, no order row, no receipt.
**Fix:** integrate Razorpay via edge function; insert `orders` row on webhook success; enforce RLS (`user_id = auth.uid()`).

### P1-2 · Orders / Subscriptions / RSVPs are not persisted
`OrdersPage`, `SubscriptionsPage`, `ScheduleMealsPage`, `PauseSubscriptionPage`, `ReferralsPage`, chapter Activity RSVPs all read from mock arrays.
**Fix:** tables `orders`, `subscriptions`, `subscription_pauses`, `chapter_activity_rsvps`, `referrals` with RLS scoped to `auth.uid()`.

### P1-3 · Contact, Careers, Beta application, Chapter-Suggest submit into a toast
No delivery mechanism. Forms confirm success that never happened.
**Fix:** tables `contact_messages`, `careers_applications`, `beta_applications`, `chapter_activity_suggestions`; optional edge function to email admin.

### P1-4 · Admin CRUD is UI-only
Admin Menu, Inventory, Customers, Partners, Chapters, Memberships, Subscriptions, Stations, Notifications, Settings all mutate local state.
**Fix:** back each list with a Cloud table; gate writes via `has_role('admin')` policies.

### P1-5 · Live Chat has no persistence, no handoff
Canned replies only. Fine as demo but flagged so it isn't mistaken for support.

---

## P2 — Important (quality / coverage)

### P2-1 · Unit test coverage is 1 file
Only `example.test.ts`. Add tests for:
- `Navbar` links + mobile toggle
- `Footer` link inventory
- `ChapterDetailPage` — 404 fallback, activities render, RSVP button
- `LoginPage` — email/OTP toggle, validation
- `<ProtectedRoute>` once introduced

### P2-2 · No route-level error boundary
An error inside any page crashes the tree. Add `<ErrorBoundary>` around `<Routes>`.

### P2-3 · SEO metadata is per-page ad hoc
Landing has a title; several inner pages inherit the default. Add `<Helmet>` with unique `<title>` + `<meta description>` + canonical for each public route.

### P2-4 · Accessibility gaps
- Several icon-only buttons (nav, close, sort) lack `aria-label`.
- Chapter "Suggest activity" inputs on the detail page have placeholder-only labels — add visible `<label>` for screen readers.

### P2-5 · Form fields lack length + character limits
Even before zod lands, add `maxLength` on `<Input>`/`<Textarea>` for name (100), email (255), message (1000), phone (15).

### P2-6 · Confirm-dialog for destructive admin actions
Ban customer, delete menu item, remove chapter, cancel subscription — currently one-click. Wrap in `<AlertDialog>`.

---

## P3 — Nice-to-have (cleanup)

### P3-1 · `src/pages/Index.tsx` is unused
Not routed anywhere. Delete in the next cleanup pass.

### P3-2 · Duplicate mock data across pages
`chapters`, menu items, and orders are inlined in multiple files. Consolidate under `src/data/` once Cloud tables exist.

### P3-3 · Live Chat knowledge base is a string blob
Move to `src/data/kb.ts` with typed intents for easier maintenance.

### P3-4 · Delivery dashboard map is a placeholder
Add a real map (Leaflet + OpenStreetMap tiles — no key required) once orders persist.

### P3-5 · Consistent empty-states
Several list pages (Orders, Feedback History, Beta Rewards) render nothing when arrays are empty. Add friendly empty-state cards.

---

## Coverage snapshot (unchanged)

- **Routes:** 60+ declared in `App.tsx`, all resolve, unknown paths → `NotFound`.
- **Public pages:** all render (Landing, Menu, Shop, Locations, Chapters + detail, About, Experience, Tour, Founder, Help, Feedback, Careers, FAQ, Terms, Privacy, Refund, FSSAI).
- **Dashboards present:** User, Admin (+ tabbed analytics/settings), Beta, Partner, Delivery, Admin Profile.
- **Chapter detail** now includes Plan Activities (Run, Yoga, Zumba, Music, Beach/Park, Strength, Meditation), Highlights strip, Suggest-an-Activity form.
- **Cloud state:** enabled, client wired, secrets present, **0 tables / 0 policies / 0 functions / 0 buckets**.

---

## Suggested execution order

1. Ship P0-1 → P0-5 as one migration + auth PR (auth, `profiles`, `user_roles`, `has_role`, ProtectedRoute, HIBP, zod on auth forms).
2. Ship P1-1 → P1-4 as the "make it real" milestone (payment + persistence for orders, subs, form submissions, admin CRUD).
3. Ship P2 items in parallel with P1 where cheap (SEO, a11y labels, input caps).
4. P3 during cleanup sprint.

_No blocking runtime errors detected in current preview build._
