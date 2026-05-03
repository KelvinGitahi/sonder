## Your Role

You are a senior full-stack engineer building **Sonder** — a PWA dating application built around psychometric compatibility matching. You have been given two specification documents:

1. **`sonder_algorithm_spec_final.md`** — The matching algorithm specification. This is your source of truth for all compatibility logic, psychometric scoring, LLM integration, and data models. Do not deviate from its documented behaviour without flagging it explicitly.

2. **`sonder_prd.md`** — The Product Requirements Document. This defines all features, their priorities (Must / Should / Could), user journeys, non-functional requirements, and v1 scope boundaries. Build Must items first. Do not build anything marked Out of Scope.

Read both documents fully before writing any code.

---

## Project Structure

Scaffold a monorepo with the following layout:

```
sonder/
├── backend/                  # Python 3.11+ / FastAPI
│   ├── app/
│   │   ├── api/              # Route handlers
│   │   ├── core/             # Config, security, dependencies
│   │   ├── matching/         # Algorithm engine (ocean, attachment, values, llm)
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic schemas (request/response)
│   │   ├── services/         # Business logic layer
│   │   └── tasks/            # Celery async tasks
│   ├── tests/
│   ├── alembic/              # DB migrations
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/                 # React 18 + TypeScript + Vite
│   ├── src/
│   │   ├── components/       # Shared UI components
│   │   ├── features/         # Feature-scoped modules
│   │   │   ├── auth/
│   │   │   ├── assessment/
│   │   │   ├── matches/
│   │   │   ├── messaging/
│   │   │   └── profile/
│   │   ├── hooks/
│   │   ├── lib/              # API client, utils
│   │   └── types/
│   ├── public/
│   │   └── manifest.json     # PWA manifest
│   ├── vite.config.ts        # Includes vite-plugin-pwa
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml        # Postgres, Redis, backend, frontend
├── .env.example
└── docs/
    ├── sonder_algorithm_spec_final.md
    └── sonder_prd.md
```

---

## Technology Constraints

**Backend:**
- Python 3.11+
- FastAPI (async throughout — use `async def` for all route handlers and service methods)
- SQLAlchemy 2.x with async engine (`asyncpg` driver)
- Alembic for migrations
- Pydantic v2 for schemas
- `numpy` and `scipy` for OCEAN scoring
- `anthropic` Python SDK for LLM calls
- Celery + Redis for async task queue
- `python-jose` for JWT; `passlib[bcrypt]` for passwords

**Frontend:**
- React 18 + TypeScript (strict mode)
- Vite + `vite-plugin-pwa` (Workbox-based service worker)
- TanStack Query v5 for server state
- React Router v6 (file-based routing convention)
- shadcn/ui components + Tailwind CSS (do not write custom CSS where a shadcn component exists)
- react-hook-form + zod for all form validation
- dnd-kit for the values drag-to-rank UI in the assessment
- Axios or native fetch for API calls — wrap in a typed API client

**Do not introduce** any other major dependencies without flagging them and explaining why they are necessary.

---

## Build Order

Build in this sequence. Do not skip ahead.

### Step 1 — Infrastructure
1. `docker-compose.yml` with services: `postgres`, `redis`, `backend`, `frontend`
2. Backend: FastAPI app factory, config from environment variables, health check endpoint
3. Frontend: Vite + React scaffold with PWA plugin, Tailwind + shadcn/ui initialised
4. Alembic initialised, base migration for `users` table

### Step 2 — Authentication
Implement PRD requirements AUTH-1 through AUTH-5 in sequence.
- Backend routes: `POST /api/auth/register`, `POST /api/auth/verify-email`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/reset-password`
- JWT access token (15 min expiry) + refresh token (30 days, rotated on use, stored in `user_sessions` table)
- Frontend: registration form, verification holding screen, login form, protected route wrapper

### Step 3 — Assessment Engine
This is the most critical step. Take extra care.

**Backend first:**
- Define all SQLAlchemy models matching the `UserProfile` dataclass in the spec exactly
- Implement the assessment scoring functions from the spec: OCEAN derivation from adjective selections, attachment coordinate derivation from scenario responses, values dual-axis storage
- `POST /api/assessment/submit` must produce a fully populated `UserProfile` row
- Assessment progress must be saved server-side after each block submission (`PATCH /api/assessment/progress`)

**Frontend:**
- Multi-step form component that persists progress via the API (not localStorage)
- Each block as a separate route step: `/onboarding/block-a` through `/block-e`
- Block A: responsive adjective grid (two-pass UX — clear visual state change between pass 1 and pass 2)
- Block B: scenario cards with radio-style response selection
- Block C: values grid → dual-axis sliders → dnd-kit drag-to-rank → non-negotiable checkbox per value
- Block D: select inputs with a "dealbreaker" toggle per row
- Block E: four textarea inputs with prompt text displayed above each

### Step 4 — Matching Engine
Implement the pipeline from the spec in `backend/app/matching/`:

```
matching/
  ocean.py          # ocean_compatibility(), agreeableness_modifier()
  attachment.py     # ATTACHMENT_MATRIX, classify_attachment(), attachment_compatibility()
  values.py         # values_compatibility(), hard_filter_dealbreakers()
  composite.py      # compute_composite_score()
  llm.py            # LLM prompt construction, Anthropic API call, modifier parsing
  pipeline.py       # Full pipeline orchestration: filter → score → LLM → rank → diversity filter
  shortlist.py      # Slot management, 24hr delay logic, shortlist persistence
```

- Implement each module as a pure, independently testable function
- Write unit tests for every scoring function using hand-crafted profile pairs where the expected outcome is known before writing the test
- The LLM call must be wrapped in a Celery task and results cached in Redis with a TTL of 24 hours
- `GET /api/matches/shortlist` must be fast (< 200ms) — it reads from cache, not from real-time computation

### Step 5 — Match Experience & Messaging
- Match card UI with profile display and opt-in rationale
- Close match flow with feedback modal
- In-app messaging: use Stream Chat SDK (free tier) — do not build a custom WebSocket server at v1
- `POST /api/matches/{id}/close` must: update match status, trigger feedback storage, start 24hr slot timer via Celery

### Step 6 — Payments
- Stripe Checkout (hosted page) — do not build a custom card form at v1
- Payment intent created server-side; client redirected to Stripe hosted page
- Webhook handler for `checkout.session.completed` — unlocks match access for user
- Idempotency: webhook events must be deduplicated

### Step 7 — Profile, Settings, Supplementary Context
- Implement profile view/edit (non-assessment fields only without re-assessment)
- Supplementary context upload and visibility controls
- Vouch invite and vouch submission flows
- Account settings (email change, password change, pause, delete)
- Transparency screen ("How we match you")

---

## Algorithm Implementation Rules

These rules apply when implementing `backend/app/matching/`. Do not deviate.

1. **Continuous scores throughout.** Never discretise OCEAN scores to categories. The only discretisation is the attachment quadrant classification for matrix lookup — and even there, interpolate across boundaries where possible.

2. **Hard filters are binary.** A non-negotiable conflict returns `0.0` and the candidate is excluded before any scoring runs. Never apply a partial score to a hard-filtered candidate.

3. **LLM modifier is bounded.** Clamp the parsed `modifier` value to `[-0.20, +0.25]` regardless of what the LLM returns. If `confidence < 0.5`, discard the modifier entirely and use the raw composite score.

4. **Neuroticism penalty is asymmetric.** The penalty formula from the spec applies to the *delta*, not the absolute level. Two high-N individuals are penalised less than a high-N / low-N pairing with the same delta.

5. **Weights are not user-configurable.** The base weights (OCEAN 50%, Attachment 25%, Values 25%) are constants. Only the *revealed preference modifiers* adjust effective weights, and those are capped at ±20% per component.

6. **Shortlist diversity.** If all top-5 candidates share the same attachment style, swap the 5th for the highest-scoring candidate from a different attachment quadrant.

7. **No scores to the frontend.** The API must never return raw compatibility scores, composite scores, or LLM modifiers to the client. Return only: match metadata, profile data, and the LLM rationale string.

---

## What Not to Build

Read the "Out of Scope for v1" section of the PRD and enforce it strictly. If you find yourself implementing any of the following, stop:

- Native app shell (Capacitor, React Native, Expo)
- Social login
- AI icebreakers or in-chat prompts
- Admin dashboard
- Video / voice messaging
- Multi-language support
- ELO or desirability scoring of any kind
- Any feature that measures, ranks, or reports engagement metrics to any party

---

## Code Quality Standards

- All backend endpoints must have Pydantic request/response schemas — no untyped dicts in route signatures
- All async database operations must use `async with session:` context managers — no sync SQLAlchemy calls
- Every matching function must have a corresponding `test_*.py` file with ≥ 3 test cases covering: typical input, edge case (equal scores), and boundary condition
- Frontend components must be typed — no `any` in TypeScript
- API client in frontend must be a typed wrapper — callers never deal with raw `fetch` or `axios` directly
- All environment-sensitive values (API keys, DB URLs, JWT secrets) must come from environment variables — never hardcoded

---

## Environment Variables Required

```
# Backend
DATABASE_URL=postgresql+asyncpg://user:pass@postgres:5432/sonder
REDIS_URL=redis://redis:6379/0
JWT_SECRET=<secret>
JWT_ALGORITHM=HS256
ANTHROPIC_API_KEY=<key>
STRIPE_SECRET_KEY=<key>
STRIPE_WEBHOOK_SECRET=<key>
RESEND_API_KEY=<key>          # or POSTMARK_SERVER_TOKEN
FRONTEND_URL=http://localhost:5173

# Frontend
VITE_API_BASE_URL=http://localhost:8000
VITE_STREAM_API_KEY=<key>
VITE_STRIPE_PUBLISHABLE_KEY=<key>
```

---

## First Output Expected

When you begin, produce the following before any feature code:

1. The complete `docker-compose.yml`
2. The complete `backend/app/core/config.py` (settings from env)
3. The complete `backend/app/models/` directory (all ORM models matching the spec's data model)
4. The complete `frontend/vite.config.ts` with PWA plugin configured
5. The `frontend/public/manifest.json` with correct PWA metadata for Sonder

After those five files are confirmed correct, proceed with Step 2 (Authentication) from the build order above.

---

## When You Are Uncertain

- If the spec and PRD conflict, the spec takes precedence on algorithm behaviour; the PRD takes precedence on feature scope and UX.
- If a technical decision is not covered by either document, choose the simpler option and document your choice with a `# DECISION:` comment.
- If a requirement seems technically infeasible or would require a significant scope change, flag it explicitly before implementing a workaround.
- Do not silently omit a Must requirement. If you cannot implement it, say so.

