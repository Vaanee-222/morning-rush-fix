# Gym Cafe — End-to-End Diagnostic Report

_Date: 2026-07-14 · Scope: full app audit (routes, forms, dashboards, security)_

## 1. Executive Summary

| Area | Status | Notes |
|---|---|---|
| Routing | ✅ Pass | 60+ routes wired in `App.tsx`, all resolve to real components |
| Public pages | ✅ Pass | Landing, Menu, Shop, Locations, Chapters, About, Experience, Tour, Founder, Help, Feedback, Careers, FAQ, Terms, Privacy, Refund, FSSAI all render |
| Auth pages | ⚠️ UI-only | Login / Signup / Forgot / Reset are mocked (no Lovable Cloud calls yet) |
| User dashboards | ✅ Pass | Dashboard, Orders, Subscriptions, Schedule, Pause, Referrals, Profile |
| Beta Eater flow | ✅ Pass | Apply → Status → Dashboard → Feedback → History → Previews → Rewards |
| Partner / Delivery | ✅ Pass | Program page, partner dashboard, delivery dashboard w/ tracking |
| Admin suite | ✅ Pass | 15 admin pages + tabbed analytics/settings |
| Chapters | ✅ Pass | 32 chapters listed, detail page now includes plan activities & highlights |
| Backend (Cloud) | ⚠️ Empty | Cloud enabled, client configured, but **no tables, no RLS, no functions yet** |
| Security | ⚠️ Action needed | Auth flows still local-only; enable Cloud auth + tables before launch |

## 2. Route ↔ Page Coverage

All routes declared in `src/App.tsx` map to an imported component. No dead imports, no missing pages. `LiveChat` mounts globally.

**Verified public routes:** `/`, `/menu`, `/menu/:persona`, `/menu/item/:id`, `/pricing`, `/membership`, `/locations`, `/about`, `/quiz`, `/tour`, `/founder-story`, `/shop`, `/experience`, `/chapters`, `/chapters/:id`, `/contact`, `/help`, `/feedback`, `/careers`, `/faq`, `/terms`, `/privacy`, `/refund-policy`, `/license`.

**Auth:** `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/onboarding`.

**Beta:** `/beta/apply`, `/beta/status`, `/beta/dashboard`, `/beta/feedback/new`, `/beta/feedback/:id`, `/beta/feedback/history`, `/beta/previews`, `/beta/rewards`.

**Partner/Delivery:** `/partner`, `/partner/dashboard`, `/delivery/dashboard`.

**User:** `/dashboard`, `/profile`, `/cart`, `/checkout`, `/order/confirmation/:id`, `/orders`, `/subscriptions`, `/subscription/schedule`, `/subscription/pause`, `/referrals`.

**Admin:** `/admin`, `/admin/orders`, `/admin/menu`, `/admin/customers`, `/admin/subscriptions`, `/admin/stations`, `/admin/partners`, `/admin/inventory`, `/admin/notifications`, `/admin/memberships`, `/admin/chapters`, `/admin/analytics(/:tab)`, `/admin/settings(/:tab)`, `/admin/profile`.

Unknown paths → `NotFound` (404). ✅

## 3. Forms & Interactions — findings

| Form | Location | Behavior | Verdict |
|---|---|---|---|
| Login (email/OTP) | `/login` | Local validation → `navigate('/dashboard')` | ⚠️ Mock — wire to Cloud auth |
| Signup | `/signup` | Local | ⚠️ Mock |
| Forgot / Reset password | `/forgot-password`, `/reset-password` | Local | ⚠️ Wire `resetPasswordForEmail` |
| Onboarding wizard | `/onboarding` | Persists to local state | ✅ Works, no persistence |
| Beta application | `/beta/apply` | Toast on submit | ✅ UI |
| Beta feedback | `/beta/feedback/new` | Toast on submit | ✅ UI |
| Contact & Careers apply | `/contact`, `/careers` | Toast | ⚠️ No email/DB delivery |
| Chapter "Start a chapter" | `/chapters` | Toast | ✅ UI |
| Chapter "Suggest activity" | `/chapters/:id` | New — toast | ✅ Added this pass |
| Add Chapter (admin) | `/admin/chapters` | Toast | ✅ UI |
| Checkout | `/checkout` | Fake payment → confirmation | ⚠️ No Razorpay integration yet |
| Live Chat | Global | Canned KB replies | ✅ |

**No broken buttons** detected in nav or footer. Footer links (Beta, Careers, FAQ, Terms, Privacy, Refund, FSSAI, Founder Story, Help, Feedback) all route.

## 4. Dashboards

- **User Dashboard** — hero KPIs, next pickup, subscription card, quick links → all links resolve.
- **Admin Dashboard** — extended overview (revenue, orders, active subs, chapter stats, alerts). Tabs on analytics/settings work via `useParams`.
- **Beta Dashboard** — application status, feedback CTA, exclusive previews, rewards balance.
- **Partner Dashboard** — station orders, prep queue, revenue split.
- **Delivery Dashboard** — active pickups, map placeholder, status transitions.
- **Chapter Detail** — now includes: Plan Activities (Run, Yoga, Zumba, Music, Beach/Park, Strength, Meditation), Highlights strip, Suggest-an-Activity form.

## 5. Security Implementation Review

### Currently
- Frontend-only auth (localStorage, no session enforcement).
- No RLS because there are no user tables yet.
- No role table — admin routes are open (any visitor can hit `/admin/*`).
- Supabase publishable/anon key correctly kept in `.env` under `VITE_` prefix.
- No secrets logged.

### Required before production
1. **Enable Cloud auth** — email/password + Google. Add real `signInWithPassword`, `signUp`, `signOut`, `resetPasswordForEmail`. Hook `onAuthStateChange`.
2. **`profiles` table** — `id uuid pk references auth.users on delete cascade`, display name, avatar, persona, chapter_id. Trigger on `auth.users` insert.
3. **`user_roles` table + `has_role()` SECURITY DEFINER function** — enum: `admin`, `partner`, `delivery`, `beta`, `member`. Guard admin/partner/delivery routes with a `<ProtectedRoute role="admin">` wrapper that calls `has_role`.
4. **RLS + GRANTs** on every new public table (users can only read/write their own rows; admins via `has_role`).
5. **Password HIBP check** — enable via Cloud auth settings.
6. **Input validation** — add `zod` schemas on all forms (login, signup, contact, careers, checkout, beta application, chapter suggest, admin CRUD).
7. **Rate limiting** on any edge functions (WhatsApp send, OTP, payment webhooks) once added.
8. **Never store roles on profile row** — always the separate `user_roles` table (as per platform guidance).

## 6. Backend (Lovable Cloud) state

- Client wired (`src/integrations/supabase/client.ts`).
- Secrets present: `LOVABLE_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_URL`.
- **Zero tables, zero functions, zero storage buckets, zero triggers.**
- Recommended first migration bundle: `profiles`, `user_roles` + `has_role`, `chapters`, `chapter_activities`, `chapter_activity_rsvps`, `orders`, `subscriptions`, `beta_applications`, `feedback`, `careers_applications`, `contact_messages`.

## 7. Broken link / dead code sweep

- No dead imports in `App.tsx`.
- `src/pages/Index.tsx` exists but is not routed — safe to remove or repurpose. **Recommendation:** delete in a follow-up cleanup pass.
- All `Link to="…"` targets across Navbar/Footer/Dashboards resolve to declared routes.

## 8. Unit-test posture

- Vitest + Testing Library configured (`vitest.config.ts`, `src/test/setup.ts`).
- Only `example.test.ts` exists. Suggested next tests:
  - `Navbar` — renders links, mobile menu toggles.
  - `ChapterDetailPage` — activities render, RSVP button present, 404 fallback.
  - `LoginPage` — mode toggle, OTP two-step, validation error toast.
  - `Footer` — every footer link href present.
  - Guards for `<ProtectedRoute>` (once introduced).

## 9. Recommendations (prioritized)

1. Wire Cloud auth + `profiles` + `user_roles` (unblocks real dashboards).
2. Add `<ProtectedRoute>` and role guards for `/admin/*`, `/partner/*`, `/delivery/*`, `/beta/dashboard`.
3. Persist orders / subscriptions / chapter RSVPs to Cloud.
4. Wire Razorpay in `/checkout`.
5. Add zod validation across all forms.
6. Add Vitest coverage for critical guards and forms.
7. Remove the unused `src/pages/Index.tsx`.

---
_Report generated by automated audit. No blocking runtime errors detected in current preview._
