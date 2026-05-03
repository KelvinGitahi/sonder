"""
Static data for the assessment engine.

Contains:
- Block A: Adjective pool with OCEAN trait mappings (+ / -)
- Block B: Scenarios with attachment & relational style mappings
- Block C: Value domains taxonomy
- Block D: Lifestyle dealbreaker keys
"""

# Block A: Adjectives mapped to OCEAN traits
# Format: { "adjective": ("Trait_Letter", 1 or -1 for polarity) }
ADJECTIVE_POOL = {
    # Openness
    "Imaginative": ("O", 1),
    "Curious": ("O", 1),
    "Creative": ("O", 1),
    "Unconventional": ("O", 1),
    "Philosophical": ("O", 1),
    "Traditional": ("O", -1),
    "Conventional": ("O", -1),
    "Uncreative": ("O", -1),
    
    # Conscientiousness
    "Organized": ("C", 1),
    "Reliable": ("C", 1),
    "Ambitious": ("C", 1),
    "Disciplined": ("C", 1),
    "Punctual": ("C", 1),
    "Messy": ("C", -1),
    "Careless": ("C", -1),
    "Spontaneous": ("C", -1),
    
    # Extraversion
    "Outgoing": ("E", 1),
    "Talkative": ("E", 1),
    "Energetic": ("E", 1),
    "Assertive": ("E", 1),
    "Sociable": ("E", 1),
    "Quiet": ("E", -1),
    "Reserved": ("E", -1),
    "Shy": ("E", -1),
    
    # Agreeableness
    "Empathetic": ("A", 1),
    "Cooperative": ("A", 1),
    "Trusting": ("A", 1),
    "Compassionate": ("A", 1),
    "Generous": ("A", 1),
    "Critical": ("A", -1),
    "Stubborn": ("A", -1),
    "Suspicious": ("A", -1),
    
    # Neuroticism
    "Anxious": ("N", 1),
    "Moody": ("N", 1),
    "Sensitive": ("N", 1),
    "Easily stressed": ("N", 1),
    "Reactive": ("N", 1),
    "Calm": ("N", -1),
    "Resilient": ("N", -1),
    "Even-tempered": ("N", -1),
}

# Block B: Scenarios mapped to attachment & conflict styles
# Response format: (anxiety_score, avoidance_score, conflict_response, communication_directness)
# Scores are roughly 0-100 scale impact per question, averaged later.
SCENARIOS = {
    "q1_cancel_plans": {
        "text": "Your partner cancels plans last-minute for the third time this month. They apologise but give no explanation. What do you do?",
        "options": {
            "A": {"text": "Bring it up directly that evening.", "anxiety": 20, "avoidance": 20, "conflict": "engage", "comm": "direct"},
            "B": {"text": "Let it go, but I'm tracking this.", "anxiety": 40, "avoidance": 70, "conflict": "withdraw", "comm": "indirect"},
            "C": {"text": "Message asking if everything is okay between us.", "anxiety": 80, "avoidance": 20, "conflict": "engage", "comm": "direct"},
            "D": {"text": "Assume they need space and wait.", "anxiety": 20, "avoidance": 60, "conflict": "withdraw", "comm": "indirect"},
            "E": {"text": "Withdraw emotionally without saying why.", "anxiety": 70, "avoidance": 80, "conflict": "withdraw", "comm": "indirect"}
        }
    },
    "q2_disagreement": {
        "text": "During a heated disagreement about finances, your partner walks out of the room. Your immediate reaction is:",
        "options": {
            "A": {"text": "Follow them to resolve it right now.", "anxiety": 80, "avoidance": 10, "conflict": "engage", "comm": "direct"},
            "B": {"text": "Give them time, then revisit the topic calmly.", "anxiety": 30, "avoidance": 30, "conflict": "engage", "comm": "direct"},
            "C": {"text": "Feel relieved the argument stopped and avoid bringing it up.", "anxiety": 30, "avoidance": 80, "conflict": "withdraw", "comm": "indirect"},
            "D": {"text": "Worry they are thinking about leaving the relationship.", "anxiety": 90, "avoidance": 40, "conflict": "withdraw", "comm": "indirect"},
            "E": {"text": "Get angry and leave the house yourself.", "anxiety": 70, "avoidance": 70, "conflict": "engage", "comm": "indirect"}
        }
    },
    "q3_vulnerability": {
        "text": "You're going through a tough time at work and feel overwhelmed. How do you handle it with your partner?",
        "options": {
            "A": {"text": "Tell them exactly how I feel and ask for support.", "anxiety": 20, "avoidance": 20, "conflict": "engage", "comm": "direct"},
            "B": {"text": "Drop hints that I'm stressed, hoping they notice.", "anxiety": 60, "avoidance": 50, "conflict": "mixed", "comm": "indirect"},
            "C": {"text": "Deal with it on my own; I don't want to burden them.", "anxiety": 40, "avoidance": 80, "conflict": "withdraw", "comm": "indirect"},
            "D": {"text": "Need constant reassurance that it won't affect our relationship.", "anxiety": 90, "avoidance": 20, "conflict": "engage", "comm": "direct"},
            "E": {"text": "Become irritable and lash out over small things.", "anxiety": 80, "avoidance": 60, "conflict": "engage", "comm": "indirect"}
        }
    }
}

# Block C: Value Domains (14 Taxonomy)
VALUE_DOMAINS = [
    "GROWTH", "AUTONOMY", "SECURITY", "FAMILY", "COMMUNITY",
    "ADVENTURE", "SPIRITUALITY", "ACHIEVEMENT", "CREATIVITY",
    "INTEGRITY", "BALANCE", "JUSTICE", "INTELLECT", "CONNECTION"
]

# Block D: Lifestyle Keys
LIFESTYLE_KEYS = [
    "relationship_structure",
    "wants_children",
    "has_children",
    "open_to_relocation",
    "religiosity",
    "relationship_pace",
    "living_style"
]

# Block E: Prompts
BIO_PROMPTS = [
    "What's something you believe that most people in your life would disagree with?",
    "Describe a version of an ordinary Tuesday that would make you happy.",
    "What does someone get wrong about you when they first meet you?",
    "What are you not willing to compromise on in a relationship — and have you always known that?"
]
