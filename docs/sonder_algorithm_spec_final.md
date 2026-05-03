# Sonder Matching Algorithm — Final Technical Specification
> Definitive AI-ingestible build spec. Python core · TypeScript/React PWA frontend.
> Last updated: 2026-05-03

---

## 1. Product Philosophy (Operational Constraints)

- **Aligned incentives.** One-time fee model. Optimise exclusively for match quality — never for session time or engagement.
- **Depth over volume.** Surface a curated shortlist of 3–5 matches at a time. A new slot opens only when a user closes an existing match. Never flood the queue.
- **Authenticity as design.** Weight structured, assessed data heavily. Treat freeform self-description with appropriate scepticism — the LLM layer exists partly to audit it against other signals.
- **No shallow signals.** Physical appearance is not an input to the matching algorithm at any stage.
- **Intentional cadence.** A 24-hour delay is applied before a new match fills an open slot.

---

## 2. Psychometric Foundations

### 2.1 The Big Five / OCEAN Model

Five continuous dimensions, scored 0–100. Do not collapse to type categories — work with continuous scores throughout.

| Trait | Key | What it captures |
|---|---|---|
| Openness | O | Intellectual curiosity, creativity, tolerance for novelty |
| Conscientiousness | C | Reliability, organisation, goal-directedness |
| Extraversion | E | Social energy, assertiveness, positive affect |
| Agreeableness | A | Cooperativeness, empathy, trust |
| Neuroticism | N | Emotional reactivity, anxiety, mood instability |

**Trait-specific compatibility rules:**

- **N:** Strongest single-trait predictor of dissatisfaction. Delta > 30 points triggers asymmetric penalty. Two high-N individuals carry compounding risk. Weight: 1.5.
- **C:** Mismatched conscientiousness is the leading source of daily-life friction. Weight: 1.3.
- **O:** Large gaps create tension around novelty tolerance and intellectual engagement. Weight: 1.2.
- **A:** Similarity predictive; moderate differences can be complementary. Weight: 1.0.
- **E:** The one dimension where complementarity is adaptive. Penalise extreme divergence only. Weight: 0.7.

```python
import numpy as np

OCEAN_WEIGHTS = {'N': 1.5, 'C': 1.3, 'O': 1.2, 'A': 1.0, 'E': 0.7}

def ocean_compatibility(user_a: dict, user_b: dict) -> float:
    """
    Weighted Euclidean distance in 5D trait space.
    Returns float in [0.0, 1.0]. user scores are 0-100 per trait.
    """
    traits = ['O', 'C', 'E', 'A', 'N']
    weights = np.array([OCEAN_WEIGHTS[t] for t in traits])
    vec_a = np.array([user_a[t] for t in traits])
    vec_b = np.array([user_b[t] for t in traits])

    n_delta = abs(user_a['N'] - user_b['N'])
    n_penalty = max(0.0, (n_delta - 30) / 70)  # kicks in above 30-point gap

    diff = vec_a - vec_b
    weighted_dist = np.sqrt(np.sum(weights * diff ** 2))
    raw_score = 1.0 - min(weighted_dist / 200.0, 1.0)
    return round(raw_score * (1.0 - 0.3 * n_penalty), 4)


def agreeableness_modifier(a_score: float, b_score: float) -> float:
    """Moderate A differences are complementary; large differences penalised."""
    diff = abs(a_score - b_score)
    if diff <= 25:   return 1.0
    elif diff <= 45: return 1.1   # complementary zone
    else:            return 0.75
```

---

### 2.2 Attachment Theory

Represent as 2D continuous space: Anxiety × Avoidance (ECR-R, 0–100 each). Discretise to quadrant for matrix lookup; interpolate at boundaries for production precision.

| Style | Anxiety | Avoidance |
|---|---|---|
| Secure | Low | Low |
| Anxious (Preoccupied) | High | Low |
| Avoidant (Dismissive) | Low | High |
| Fearful-Avoidant | High | High |

```python
ATTACHMENT_MATRIX = {
    ('secure',           'secure'):           1.00,
    ('secure',           'anxious'):          0.80,
    ('secure',           'avoidant'):         0.78,
    ('secure',           'fearful_avoidant'): 0.65,
    ('avoidant',         'avoidant'):         0.65,
    ('fearful_avoidant', 'fearful_avoidant'): 0.50,
    ('avoidant',         'fearful_avoidant'): 0.45,
    ('anxious',          'anxious'):          0.40,
    ('anxious',          'fearful_avoidant'): 0.30,
    ('anxious',          'avoidant'):         0.20,  # most unstable pairing
}

def classify_attachment(anxiety: float, avoidance: float) -> str:
    if anxiety < 40 and avoidance < 40:   return 'secure'
    elif anxiety >= 40 and avoidance < 40: return 'anxious'
    elif anxiety < 40 and avoidance >= 40: return 'avoidant'
    else:                                  return 'fearful_avoidant'

def attachment_compatibility(style_a: str, style_b: str) -> float:
    key = tuple(sorted([style_a, style_b]))
    return ATTACHMENT_MATRIX.get(key, 0.5)
```

Do not hard-block any pairing. The matrix adjusts score; it is not a veto.

---

### 2.3 Core Values Alignment

Values are captured on a **dual axis**: (a) self-importance (0–4), (b) partner-importance (0–4, where 4 = non-negotiable). This separates identity from dealbreakers.

**14-Domain Taxonomy:**
GROWTH, AUTONOMY, SECURITY, FAMILY, COMMUNITY, ADVENTURE, SPIRITUALITY, ACHIEVEMENT, CREATIVITY, INTEGRITY, BALANCE, JUSTICE, INTELLECT, CONNECTION

**Hard filter:** Any value rated 4 (non-negotiable) by either user with a direct conflict → veto before scoring. Not a penalty — a disqualification.

```python
from typing import List, Dict

def values_compatibility(values_a: List[Dict], values_b: List[Dict]) -> float:
    """
    Non-negotiable conflicts must already be filtered before calling this.
    Scores degree of alignment among remaining values.
    Each entry: {dimension, self_importance (0-4), partner_importance (0-4)}
    """
    if not values_a or not values_b:
        return 0.5

    b_map = {v['dimension']: v for v in values_b}
    total_weight, weighted_score = 0.0, 0.0

    for val_a in values_a:
        dim = val_a['dimension']
        if dim not in b_map:
            continue
        val_b = b_map[dim]
        weight = (val_a['partner_importance'] + val_b['partner_importance']) / 2
        alignment = 1.0 - abs(val_a['self_importance'] - val_b['self_importance']) / 4.0
        weighted_score += weight * alignment
        total_weight += weight

    return weighted_score / total_weight if total_weight > 0 else 0.5
```

---

### 2.4 Conflict Style / Gottman Layer (LLM input only — not numerically scored)

Captured as relational style flags fed exclusively to the LLM reasoning layer:
- **Conflict response:** engage / withdraw / mixed
- **Communication directness:** direct / indirect / mixed
- **Repair tendency:** high / medium / low
- **Criticism pattern:** behaviour-focused / character-focused

**Explicitly excluded from matching weights:**
- Love languages: no empirical evidence of explanatory power above personality + attachment (2023 meta-review, 954-couple ML study)
- MBTI: OCEAN subsumes it more reliably; MBTI appears on profile as texture only

---

## 3. Assessment Design

Target: **25–35 minutes**. Friction is the filter — users who find it tedious are self-selecting out.

### Block A — Trait Selection (Predictive Index–style)
~80 adjectives, two sequential passes:
1. *"Select the words that describe how you actually are."*
2. *"Select the words you wish described you more."*

Delta between passes = self-awareness and aspiration gap signal. Maps to OCEAN dimensions.

### Block B — Scenario-Based Questions (20–25 vignettes)
Each scenario surfaces values, attachment pattern, and conflict style without naming them. Response options map to psychometric constructs.

Example:
> *"Your partner cancels plans last-minute for the third time this month. They apologise but give no explanation. What do you do?"*
> - A) Bring it up directly that evening. *(Secure / Direct)*
> - B) Let it go, but I'm tracking this. *(Avoidant / Indirect)*
> - C) Message asking if everything is okay between us. *(Anxious / Direct)*
> - D) Assume they need space and wait. *(Avoidant / Secure)*
> - E) Withdraw emotionally without saying why. *(Fearful-Avoidant / Indirect)*

### Block C — Values Inventory (Dual-Axis)
14 domains rated on: (a) self-importance 0–4, (b) partner-importance 0–4.
Then: drag top 5 into ranked order. Non-negotiables flagged explicitly.

### Block D — Lifestyle & Dealbreakers
Relationship structure, children intent, religiosity, proximity, relationship pace, living style. Each marked flexible or non-negotiable.

### Block E — Open Bio (LLM layer input only)
3–4 prompted questions:
- *"What's something you believe that most people in your life would disagree with?"*
- *"Describe a version of an ordinary Tuesday that would make you happy."*
- *"What does someone get wrong about you when they first meet you?"*
- *"What are you not willing to compromise on in a relationship — and have you always known that?"*

### Assessment Output Schema
```
OCEAN scores:           float[5], 0–100 per trait
Attachment coordinates: {anxiety: float, avoidance: float}, 0–100
Values vector:          [{dimension, self_importance, partner_importance}]
Values ranked top 5:    string[] ordered
Dealbreakers:           string[] (dimension/lifestyle keys)
Relational style flags: {conflict_response, communication, repair_tendency}
Bio responses:          {prompt_key: free_text}
```

---

## 4. Matching Algorithm Architecture

### 4.1 Pipeline
```
User Profile
    │
    ▼
[Stage 1: Hard Filter]       ← Dealbreakers / non-negotiables / location
    │
    ▼
[Stage 2: Composite Score]   ← OCEAN (50%) + Attachment (25%) + Values (25%)
    │ discard < 0.50
    ▼
[Stage 3: LLM Reasoning]     ← Holistic eval of top 10–20 candidates
    │
    ▼
[Stage 4: Shortlist (3–5)]   ← Final rank + diversity filter + rationale
```

### 4.2 Stage 1 — Hard Filters
Binary pass/fail before any scoring. Disqualified candidates do not enter Stage 2.
- Non-negotiable value conflicts (partner_importance = 4, direct conflict)
- Lifestyle dealbreaker mismatches (children, relationship structure if non-negotiable)
- Geographic constraints (if specified)

### 4.3 Stage 2 — Composite Score

```python
def compute_composite_score(ocean: float, attachment: float, values: float) -> float:
    return 0.50 * ocean + 0.25 * attachment + 0.25 * values
```

Discard candidates scoring below 0.50. LLM layer not invoked below threshold.

### 4.4 Stage 3 — LLM Reasoning Layer

**Purpose:** Detect resonance structured scores miss; reason about interaction effects; cross-reference vouches against self-report; generate honest rationale.

- **Model:** `claude-sonnet-4-20250514`
- **Temperature:** 0.3
- **Invocation:** Top 10–20 by composite score, parallel async calls, results cached per pair per cycle
- **Modifier range:** clamped to [-0.20, +0.25]; discarded if confidence < 0.5

```
SYSTEM:
You are a careful, honest compatibility analyst for a dating platform built around
genuine long-term connection. You are not optimising for flattery — you are
optimising for honest fit. A lower assessment with honest reasoning is more
valuable than an inflated one.

Evaluate holistically considering:
1. OCEAN profiles and trait-specific compatibility rules
2. Attachment styles and known pairing dynamics
3. Values alignment and residual soft conflicts
4. Relational style flags (conflict, communication, repair)
5. Bio responses, writing samples, vouches — for self-awareness and
   consistency signals against psychometric data

Return JSON:
{
  "assessment": "high" | "moderate" | "lower",
  "modifier": <float, -0.20 to +0.25>,
  "confidence": <float, 0.0 to 1.0>,
  "rationale": "<2-3 sentences, honest, showable to both users>",
  "resonance_signals": ["<signal>", "<signal>"],
  "friction_signals": ["<signal>"]
}

USER:
Profile A: {profile_a_json}
Profile B: {profile_b_json}
Composite score: {composite_score}
```

### 4.5 Stage 4 — Final Shortlist

```
final_score = composite_score × (1 + llm_modifier)

1. Sort by final_score descending
2. Diversity filter: avoid shortlists where all matches share the same
   attachment style or top-2 values cluster
3. Select top 3–5
4. Present with LLM rationale; no scores or percentages shown to user
5. 24-hour delay before new slot populates after a close
```

---

## 5. Contextual Data Layer (Opt-In)

All supplementary context is fully opt-in. User controls visibility: algorithm-only / visible-to-matches / both. Raw content never surfaced to a match without explicit choice.

| Data | Usage |
|---|---|
| Prompted bio responses | Self-awareness signals; consistency audit |
| Writing samples / blog posts | Cognitive style, intellectual depth, register |
| Music playlists | Texture only — no scoring |
| Social vouches | Third-party relational signal; cross-referenced by LLM |

**Intake:** Users paste links or upload text directly. No scraping, no third-party tokens.

**Vouching mechanics:**
- Voucher must hold an active Sonder account with completed assessment
- 3 prompted questions about relational behaviour (not character endorsements)
- LLM cross-references vouch against self-report; significant divergence lowers `profile_confidence` score

---

## 6. Revealed Preferences & Feedback Loop

**Post-close feedback (optional, incentivised):**
```json
{
  "mismatch_category": ["values", "lifestyle", "communication",
                         "emotional_dynamic", "intellectual_fit", "chemistry"],
  "optional_note": "string",
  "would_you_like_us_to_adjust": true
}
```

**Periodic check-in:** After ~1 week of active match:
*"Have you had a chance to connect? Hearing how it went helps us improve your matches."*

**Revealed preference tracking:**
After ≥3 signals citing the same mismatch reason, apply a component weight modifier (cap ±0.20) in the next scoring cycle. Act quietly — never confront users with contradictions between stated and revealed preferences. Users can view and reset their effective weighting profile via a transparency screen.

---

## 7. Data Model

```python
from dataclasses import dataclass
from typing import List, Optional, Dict

@dataclass
class OceanScores:
    openness: float; conscientiousness: float; extraversion: float
    agreeableness: float; neuroticism: float   # all 0–100

@dataclass
class AttachmentScores:
    anxiety: float; avoidance: float   # ECR-R axes, 0–100

@dataclass
class ValueEntry:
    dimension: str
    self_importance: float    # 0–4
    partner_importance: float # 0–4 (4 = non-negotiable)

@dataclass
class RelationalStyleFlags:
    conflict_response: str   # 'engage' | 'withdraw' | 'mixed'
    communication: str       # 'direct' | 'indirect' | 'mixed'
    repair_tendency: str     # 'high' | 'medium' | 'low'

@dataclass
class LifestyleProfile:
    relationship_structure: str      # 'monogamous' | 'open' | 'undefined'
    wants_children: Optional[bool]   # None = open
    has_children: bool
    open_to_relocation: bool
    religiosity: int                 # 0–4
    relationship_pace: str           # 'slow' | 'moderate' | 'fast'
    living_style: str                # 'urban' | 'suburban' | 'rural'

@dataclass
class UserProfile:
    user_id: str
    ocean: OceanScores
    attachment: AttachmentScores
    relational_style: RelationalStyleFlags
    lifestyle: LifestyleProfile
    values: List[ValueEntry]
    values_ranked_top5: List[str]
    dealbreakers: List[str]
    bio_responses: Dict[str, str]
    vouches: List[str]
    supplementary_context: List[str]
    revealed_preferences: Dict
    profile_confidence: float        # 0–1; reduced on vouch divergence
```

---

## 8. API Contract

```
POST   /api/assessment/submit
GET    /api/matches/shortlist
POST   /api/matches/{id}/close
GET    /api/profile/me
PATCH  /api/profile/context
POST   /api/vouches/invite
POST   /api/vouches/submit
GET    /api/profile/preferences
DELETE /api/profile/preferences/reset
```

---

## 9. Tech Stack

```
Backend (Python 3.11+):
  FastAPI                  REST API
  SQLAlchemy + PostgreSQL  Persistence
  Redis                    LLM result cache + shortlist cache
  Celery + Redis           Async LLM processing queue
  numpy / scipy            OCEAN distance, matrix ops
  scikit-learn             Optional k-NN pool pre-filtering
  pydantic                 Schema validation
  anthropic SDK            LLM reasoning layer

Frontend (TypeScript + React 18):
  Vite PWA plugin          Service worker, offline support, installability
  React Router v6          Routing
  TanStack Query           Server state
  shadcn/ui + Tailwind     UI components + styling
  react-hook-form + zod    Multi-step assessment forms
  dnd-kit                  Values drag-to-rank (Block C)
  JWT + refresh tokens     Auth

Infrastructure:
  Docker + Compose         Local dev
  DigitalOcean / Railway   Hosting
  Supabase / Neon          Managed Postgres option
  No native mobile app at v1 — PWA handles both web and mobile
```

---

## 10. Open-Source References

| Reference | Contribution |
|---|---|
| `GlenCrawford/matchmaker` | kNN on dating profiles; weighted dimension similarity |
| `ShariqAhmed007/MLmatchmaking` | k-means on Big Five (Kaggle 1M+ dataset); ranking logic |
| `marcosan93/AI-Matchmaker` | NLP + unsupervised ML on freeform profiles |
| `aimclub/OCEANAI` | OCEAN inference from multimodal data — future layer |
| IPIP-NEO (ipip.ori.org) | Public domain Big Five items; adjective pool scoring reference |
| ECR-R instrument | Standard 2D attachment measurement (public domain) |
| Kaggle Big Five Dataset | 1M+ responses for calibrating assessment scoring |
| Gale-Shapley algorithm | Stable matching — consider as secondary pass at scale |

---

## 11. Research Basis

| Finding | Source |
|---|---|
| Neuroticism is the strongest personality predictor of relationship dissatisfaction | Malouff et al. meta-analysis (N=3,838) |
| Conscientiousness + low Neuroticism = strongest longitudinal predictors | ScienceDirect, 9-year study, N=972 couples |
| Agreeableness is the strongest "partner effect" predictor | Weidmann et al. (2023), Journal of Research in Personality |
| Anxious + Avoidant is the most unstable attachment pairing | Timmermans & Alexopoulos (2020); Columbia Psychiatry (2022) |
| Shared values independently predict relationship quality | NIH/PMC (2024) |
| Love languages lack explanatory power above personality + attachment | 2023 meta-review; ML study of 954 couples |
| Four Horsemen predict relationship dissolution | Gottman & Silver |
| Secure attachment provides stabilising base across pairings | Shaver & Mikulincer (2004) |

---

## 12. What the Algorithm Explicitly Does Not Do

- No ELO or desirability scoring
- No engagement optimisation
- No recency bias or new-user boosting
- No photo-based signals or image recognition
- No behavioural surveillance (scroll speed, dwell time, re-views)
- No inferred demographics from photos or location
- No love language matching weights
- No hard MBTI matching rules
- No "who liked you" teasing mechanics
- No gamification (points, streaks, boosts, super-matches)
- No swipe interface or infinite scroll

---
*End of specification.*
