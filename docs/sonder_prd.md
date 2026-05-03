# Sonder — Product Requirements Document (PRD)
> Version 1.0 · Last updated: 2026-05-03

---

## 1. Product Overview

**Sonder** is a Progressive Web App (PWA) dating platform designed for serious long-term relationship seekers. It is funded by a one-time user fee, removing the structural misalignment between app revenue and user success that plagues subscription-based competitors. The product prioritises psychometric depth, authentic self-presentation, and genuine compatibility over engagement metrics.

**Target user:** Adults seeking a long-term partner who are willing to invest time in a rigorous self-reflection process and who value insight over volume.

**Non-target user:** Anyone looking for casual encounters, high match volume, or passive browsing.

---

## 2. Product Goals

| Goal | Metric |
|---|---|
| Surface genuinely compatible matches | ≥60% of closed matches report "met in person" or "still talking" in 30-day follow-up (beta) |
| Complete assessment conversion | ≥70% of registered users complete the full assessment |
| Retain intentional users | ≥80% of paying users are still active at 60 days |
| No engagement optimisation | Zero features that incentivise session time or match volume |

---

## 3. Platform

**PWA — single codebase, web + mobile.**
- Installable on Android and iOS via browser prompt
- Offline-capable for profile viewing (service worker caches critical assets)
- Responsive design: mobile-first, fully functional on desktop
- No App Store or Play Store submission at v1

---

## 4. User Journeys

### 4.1 New User
```
Land on marketing page
→ Register (email + password)
→ Verify email
→ Begin onboarding assessment (5 blocks, resumable)
→ Complete assessment
→ Add supplementary context (optional)
→ One-time payment
→ Access match shortlist (3–5 curated matches)
→ View match profile + rationale
→ Initiate contact via in-app messaging
→ Log outcome / close match
→ Receive next match (after 24hr delay)
```

### 4.2 Returning User
```
Log in
→ View shortlist (or notification of new match)
→ Continue conversation or close match
→ Provide feedback on closed match
→ Update profile / supplementary context
```

### 4.3 Voucher
```
Receive invite from a Sonder user
→ Register own Sonder account
→ Complete own assessment
→ Submit vouch (3 prompted questions about the inviting user)
```

---

## 5. Feature Requirements

### 5.1 Authentication

| ID | Requirement | Priority |
|---|---|---|
| AUTH-1 | Email + password registration | Must |
| AUTH-2 | Email verification before assessment access | Must |
| AUTH-3 | JWT auth with refresh token rotation | Must |
| AUTH-4 | Password reset via email link | Must |
| AUTH-5 | Session persistence across PWA installs and devices | Must |
| AUTH-6 | Account deletion with full data removal | Must |

---

### 5.2 Onboarding Assessment

| ID | Requirement | Priority |
|---|---|---|
| ASSESS-1 | 5-block assessment (A: trait selection, B: scenarios, C: values, D: lifestyle, E: bio) | Must |
| ASSESS-2 | Progress saved server-side; user can resume across sessions and devices | Must |
| ASSESS-3 | Block A: ~80 adjective grid, two sequential passes with visual distinction | Must |
| ASSESS-4 | Block B: 20–25 scenario vignettes, single-select response per scenario | Must |
| ASSESS-5 | Block C: 14-domain values grid → dual-axis rating → drag-to-rank top 5 → non-negotiable flags | Must |
| ASSESS-6 | Block D: Lifestyle selectors (relationship structure, children, religiosity, proximity, pace, location style) with non-negotiable toggle | Must |
| ASSESS-7 | Block E: 4 prompted open-text inputs; no character limit, guidance text provided | Must |
| ASSESS-8 | Assessment produces a complete, persisted UserProfile on submission | Must |
| ASSESS-9 | Option to re-take assessment post-completion (warns user of impact on existing matches) | Should |
| ASSESS-10 | Assessment time indicator shown at start ("Takes about 25–30 minutes") | Should |

---

### 5.3 Profile

| ID | Requirement | Priority |
|---|---|---|
| PROF-1 | User can view their own profile as others will see it | Must |
| PROF-2 | User can edit bio responses and lifestyle details (non-assessment fields) | Must |
| PROF-3 | Photo upload: 1–6 photos; photos are for match viewing after surfacing only, not algorithm input | Must |
| PROF-4 | Supplementary context: paste links or upload text; visibility control per item | Should |
| PROF-5 | Profile completeness indicator (encourages supplementary context and vouches) | Should |
| PROF-6 | "Profile confidence" indicator — visible to user only; reflects vouch consistency | Could |

---

### 5.4 Social Vouching

| ID | Requirement | Priority |
|---|---|---|
| VOUCH-1 | User can invite contacts to vouch for them via email | Should |
| VOUCH-2 | Voucher must have their own active Sonder account with completed assessment | Must |
| VOUCH-3 | Vouch form: 3 prompted questions about the user's relational behaviour | Must |
| VOUCH-4 | Vouches are not anonymous; voucher identity is known to the platform | Must |
| VOUCH-5 | Vouch content is not directly visible to matches unless user explicitly shares it | Must |
| VOUCH-6 | Maximum 5 vouches per user at v1 | Should |

---

### 5.5 Matching

| ID | Requirement | Priority |
|---|---|---|
| MATCH-1 | Shortlist of 3–5 matches generated after payment and profile completion | Must |
| MATCH-2 | Hard filter applied before scoring: non-negotiable value/lifestyle conflicts produce a 0.0 score and are excluded | Must |
| MATCH-3 | Composite score: OCEAN (50%) + Attachment (25%) + Values (25%) | Must |
| MATCH-4 | LLM reasoning layer applied to candidates scoring ≥0.50; modifier clamped to [-0.20, +0.25] | Must |
| MATCH-5 | Diversity filter: shortlist must not be homogeneous on attachment style or top values cluster | Should |
| MATCH-6 | No scores, percentages, or rankings visible to user | Must |
| MATCH-7 | New match slot available only after user closes an existing match | Must |
| MATCH-8 | 24-hour delay before new match populates an open slot | Must |
| MATCH-9 | "Why we think you might connect" rationale (LLM-generated) — opt-in display | Should |
| MATCH-10 | Geographic filter: user can set same city / same country / open | Must |

---

### 5.6 Match Experience

| ID | Requirement | Priority |
|---|---|---|
| EXP-1 | Match card displays: photos, bio responses the match has made visible, supplementary context they've shared | Must |
| EXP-2 | LLM rationale shown only if user opts in to see it | Should |
| EXP-3 | "Not a fit" button to close a match (triggers feedback prompt) | Must |
| EXP-4 | "Met / Still talking" outcome logging | Should |
| EXP-5 | Match status lifecycle: active → contacted → met / closed | Should |

---

### 5.7 Messaging

| ID | Requirement | Priority |
|---|---|---|
| MSG-1 | In-app messaging between matched users only | Must |
| MSG-2 | Threaded conversation view | Must |
| MSG-3 | Push notifications for new messages (PWA push via web-push) | Should |
| MSG-4 | Message read receipts | Could |
| MSG-5 | Ability to unmatch / block a user from messaging view | Must |

---

### 5.8 Feedback Loop

| ID | Requirement | Priority |
|---|---|---|
| FB-1 | Post-close feedback prompt: mismatch category (multi-select) + optional note | Should |
| FB-2 | Periodic check-in after 7 days of active match (dismissible, non-intrusive) | Should |
| FB-3 | Revealed preference modifiers updated silently based on feedback patterns | Must |
| FB-4 | Transparency screen: "How we match you" — plain-language description of effective weighting | Should |
| FB-5 | User can reset revealed preferences | Should |

---

### 5.9 Payments

| ID | Requirement | Priority |
|---|---|---|
| PAY-1 | One-time payment via Stripe (card) | Must |
| PAY-2 | Payment triggered after assessment completion, before match access | Must |
| PAY-3 | Payment confirmation email | Must |
| PAY-4 | Webhook handling for payment success / failure / refund | Must |
| PAY-5 | No recurring billing, no subscription tier | Must |

---

### 5.10 Settings & Privacy

| ID | Requirement | Priority |
|---|---|---|
| SET-1 | Change email and password | Must |
| SET-2 | Notification preferences (email / push per event type) | Should |
| SET-3 | Pause account (removes from match pool without deleting) | Should |
| SET-4 | Delete account — removes all personal data, anonymises match history | Must |
| SET-5 | Data export on request (GDPR Article 20) | Must |
| SET-6 | Privacy policy and consent capture at registration | Must |

---

## 6. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | API p95 response < 500ms for all non-LLM endpoints |
| Performance | LLM shortlist computation completes within 30s (async; user sees loading state) |
| PWA | Lighthouse PWA score ≥ 90 on mobile |
| PWA | Core pages load offline (service worker caches shell + profile data) |
| Accessibility | WCAG 2.1 AA baseline |
| Security | All data in transit: TLS 1.2+. Passwords: bcrypt (cost ≥ 12). Tokens: short-lived JWTs |
| Privacy | Supplementary context never sent to any third party except the LLM provider (Anthropic) for matching purposes; governed by ToS |
| Scalability | Architecture supports 10,000 users at v1 without re-architecture |
| Uptime | 99.5% uptime target |

---

## 7. Out of Scope for v1

- Native iOS / Android app
- Video or voice messaging
- Group features or community elements
- Social login (Google, Apple, Facebook)
- AI-generated icebreakers or conversation prompts
- Relationship coaching or post-match support
- Admin dashboard (manual operations acceptable at v1 scale)
- Multi-language support (English only at launch)

---

## 8. Success Criteria (Beta, first 50–100 users)

- Assessment completion rate ≥ 70%
- Payment conversion from assessment completion ≥ 50%
- At least 60% of users who receive a first match view the full match profile
- At least one reported "met in person" outcome within 60 days of beta launch
- Zero algorithmic complaints about obviously incompatible surfaced matches
- NPS ≥ 40 from beta cohort

