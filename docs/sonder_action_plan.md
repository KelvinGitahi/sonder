# Sonder — Action Plan
> Last updated: 2026-05-03

---

## Phase 0 — Foundation (Weeks 1–2)

**Goal:** Everything in place before a line of product code is written.

### 0.1 Repository & Project Setup
- [ ] Monorepo structure: `/backend` (Python/FastAPI), `/frontend` (React PWA), `/docs`
- [ ] Git branching strategy: `main` → `dev` → `feature/*`
- [ ] Docker Compose for local dev (Postgres, Redis, backend, frontend)
- [ ] Environment variable management (`.env.example` documented)
- [ ] CI pipeline: lint, test, build on PR (GitHub Actions)

### 0.2 Infrastructure Provisioning
- [ ] DigitalOcean Droplet or Railway project created
- [ ] Managed Postgres instance (Supabase or Neon)
- [ ] Redis instance (Upstash or Railway add-on)
- [ ] Domain acquired and DNS configured
- [ ] SSL certificate (Let's Encrypt via Caddy or Nginx)
- [ ] Anthropic API key provisioned and scoped

### 0.3 Design System
- [ ] shadcn/ui + Tailwind initialised in frontend
- [ ] Colour palette, typography, spacing tokens defined
- [ ] Core component library scaffolded: Button, Input, Card, Modal, StepForm
- [ ] PWA manifest and service worker baseline configured (Vite PWA plugin)

---

## Phase 1 — Authentication & User Shell (Weeks 3–4)

**Goal:** A user can register, verify, log in, and reach an empty authenticated shell.

- [ ] Registration flow (email + password; no OAuth at v1)
- [ ] Email verification (transactional email via Resend or Postmark)
- [ ] JWT auth with refresh token rotation
- [ ] Password reset flow
- [ ] Authenticated app shell (nav, profile stub, protected routes)
- [ ] Session persistence for PWA (token stored securely, app installable)

**Exit criterion:** User can register, verify email, log in on both desktop browser and mobile PWA install, and reach their dashboard.

---

## Phase 2 — Onboarding Assessment (Weeks 5–8)

**Goal:** The core data collection instrument — the most important product feature.

This phase is the longest and highest risk. Psychometric accuracy depends entirely on assessment quality.

### 2.1 Assessment Engine (Backend)
- [ ] Assessment session model (tracks progress, allows resume)
- [ ] Block A scoring: adjective selections → OCEAN score derivation (IPIP-NEO mapping)
- [ ] Block B scoring: scenario responses → attachment coordinates + relational style flags
- [ ] Block C scoring: values dual-axis capture + ranked top-5
- [ ] Block D: lifestyle + dealbreaker storage
- [ ] Block E: bio responses stored as free text
- [ ] `POST /api/assessment/submit` endpoint: ingests raw answers → produces `UserProfile`

### 2.2 Assessment UI (Frontend)
- [ ] Multi-step form with progress indicator (5 blocks, resumable)
- [ ] Block A: adjective grid with two-pass selection (clear visual distinction between passes)
- [ ] Block B: scenario cards with single-select responses
- [ ] Block C: values grid multi-select → drag-to-rank top 5 (dnd-kit) → non-negotiable toggle
- [ ] Block D: lifestyle selectors with dealbreaker toggle per item
- [ ] Block E: prompted text areas with character guidance (not limits)
- [ ] Completion confirmation screen

### 2.3 Supplementary Context
- [ ] Opt-in prompt post-assessment: "Add context that shows who you are"
- [ ] URL/text paste input for writing samples and social posts
- [ ] Visibility controls per item: algorithm-only / visible-to-matches / both
- [ ] Vouch invite flow: enter name + email of a Sonder-registered contact

**Exit criterion:** A user completing the full assessment produces a valid, persisted `UserProfile` with all required fields populated.

---

## Phase 3 — Matching Engine (Weeks 9–12)

**Goal:** The algorithm runs and produces a ranked shortlist.

### 3.1 Core Scoring (Backend — Python)
- [ ] `ocean_compatibility()` — weighted Euclidean distance with N-penalty
- [ ] `attachment_compatibility()` — matrix lookup from ECR-R coordinates
- [ ] `values_compatibility()` — weighted dual-axis alignment
- [ ] `compute_composite_score()` — weighted combination
- [ ] Hard filter pipeline — dealbreaker / non-negotiable veto check
- [ ] Candidate pool query — filters active profiles with completed assessments
- [ ] Celery task: async shortlist computation per user

### 3.2 LLM Reasoning Layer
- [ ] Anthropic SDK integration
- [ ] Prompt template with profile serialisation
- [ ] Parallel async LLM calls for top-N candidates
- [ ] Modifier parsing, clamping, confidence gating
- [ ] Redis caching of LLM results per candidate pair
- [ ] Rationale storage (shown to users optionally as "why we think you might connect")

### 3.3 Shortlist API
- [ ] `GET /api/matches/shortlist` — returns current 3–5 matches with rationale
- [ ] `POST /api/matches/{id}/close` — closes match, triggers feedback prompt, starts 24hr slot timer
- [ ] Diversity filter on shortlist composition
- [ ] Revealed preference update on close with mismatch reason

**Exit criterion:** A test pool of seeded profiles produces stable, non-trivially ranked shortlists that reflect the algorithm's documented priorities.

---

## Phase 4 — Match Experience & Messaging (Weeks 13–16)

**Goal:** Matched users can view each other's profiles and initiate contact.

- [ ] Match card UI: profile display, bio, visible supplementary content, rationale (opt-in)
- [ ] "Why we think you might connect" — toggled display of LLM rationale
- [ ] In-app messaging (matched users only; simple threaded conversation)
- [ ] Match status management: active / contacted / met / closed
- [ ] Post-close feedback modal (mismatch category + optional note)
- [ ] Periodic check-in prompt (after 7 days of active match, non-intrusive)

---

## Phase 5 — Profile & Settings (Weeks 15–17, parallel)

- [ ] View / edit own profile (bio, lifestyle, supplementary context)
- [ ] Re-take assessment option (with explanation of impact on existing matches)
- [ ] Vouching: submit vouch for another user (3 prompted questions)
- [ ] Transparency screen: "How we match you" (effective weight profile, plain language)
- [ ] Reset revealed preferences
- [ ] Account settings: email, password, notification preferences
- [ ] Account deletion (GDPR-compliant, full data removal)

---

## Phase 6 — Payments (Week 17–18)

- [ ] Stripe integration (one-time payment, no subscription)
- [ ] Payment gate: assessment is free; matches unlock after payment
- [ ] Payment confirmation and receipt email
- [ ] Webhook handling for payment events
- [ ] Refund policy documented and handled

---

## Phase 7 — QA, Hardening & Launch Prep (Weeks 19–20)

- [ ] End-to-end test suite (Playwright) for critical user journeys
- [ ] Load test matching engine with synthetic profile pool
- [ ] Security audit: auth, data exposure, input sanitisation
- [ ] GDPR/privacy review: consent capture, data visibility controls, deletion
- [ ] PWA audit: Lighthouse score ≥ 90 on mobile
- [ ] Accessibility pass: WCAG 2.1 AA baseline
- [ ] Monitoring setup: error tracking (Sentry), uptime alerts
- [ ] Soft launch: closed beta (invite-only, ~50 users)

---

## Phase 8 — Beta Iteration (Weeks 21–24)

- [ ] Collect beta feedback on assessment quality and match relevance
- [ ] Calibrate OCEAN scoring against self-reported trait descriptions
- [ ] Review LLM rationale quality; refine prompt
- [ ] Assess revealed preference signal quality (do feedback patterns make sense?)
- [ ] Ship fixes, UI improvements, and any missing edge-case handling
- [ ] Open to public

---

## Key Decisions to Make Before Phase 2

| Decision | Options | Recommendation |
|---|---|---|
| OCEAN scoring method | Self-report adjective mapping vs. validated IPIP-NEO items embedded in scenarios | Hybrid: adjective pool in Block A, IPIP-style items woven into Block B |
| Assessment resumability | Session saved server-side vs. local storage | Server-side — more reliable on PWA across devices |
| Vouch timing | Required before receiving matches vs. optional | Optional but clearly incentivised (profile confidence score visible to user) |
| Messaging | Build in-house vs. use a hosted SDK (Stream, Sendbird) | Hosted SDK at v1 (Stream Chat has a generous free tier) |
| Payment timing | Before assessment vs. after assessment, before matches | After assessment — let the user invest before paying |

---

## Milestone Summary

| Milestone | Target Week |
|---|---|
| Infrastructure live, auth working | 4 |
| Assessment complete, profiles persisting | 8 |
| Matching engine producing shortlists | 12 |
| Full match + messaging experience | 16 |
| Payments integrated | 18 |
| Closed beta launched | 20 |
| Public launch | 24 |

