"""
Core Matching Engine.

Implements the psychometric compatibility algorithm to calculate a composite
score between two UserProfile instances.
"""

import math
from typing import Dict, List, Optional
from app.models.profile import UserProfile
from app.core.config import settings

def calculate_euclidean_distance(coords1: List[float], coords2: List[float]) -> float:
    """Calculate n-dimensional Euclidean distance."""
    if len(coords1) != len(coords2):
        raise ValueError("Coordinate arrays must have the same length")
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(coords1, coords2)))

def calculate_ocean_score(p1: UserProfile, p2: UserProfile) -> float:
    """
    Calculate OCEAN compatibility (0-100).
    Max distance across 5 dimensions (0-100 each) is sqrt(5 * 100^2) = ~223.6
    We map this to a 0-100 score where 100 is identical and 0 is perfectly opposite.
    """
    c1 = [
        p1.ocean_openness, p1.ocean_conscientiousness, p1.ocean_extraversion,
        p1.ocean_agreeableness, p1.ocean_neuroticism
    ]
    c2 = [
        p2.ocean_openness, p2.ocean_conscientiousness, p2.ocean_extraversion,
        p2.ocean_agreeableness, p2.ocean_neuroticism
    ]
    
    # Check for missing values
    if any(x is None for x in c1 + c2):
        return 0.0

    max_dist = math.sqrt(5 * (100 ** 2))
    dist = calculate_euclidean_distance(c1, c2)
    
    # Invert and scale to 100
    score = ((max_dist - dist) / max_dist) * 100.0
    return max(0.0, min(100.0, score))

def calculate_attachment_score(p1: UserProfile, p2: UserProfile) -> float:
    """
    Calculate Attachment compatibility (0-100).
    Uses Euclidean distance on the 2D anxiety/avoidance plane (0-100 bounds).
    Max distance is sqrt(100^2 + 100^2) = ~141.4
    """
    c1 = [p1.attachment_anxiety, p1.attachment_avoidance]
    c2 = [p2.attachment_anxiety, p2.attachment_avoidance]
    
    if any(x is None for x in c1 + c2):
        return 0.0

    max_dist = math.sqrt(2 * (100 ** 2))
    dist = calculate_euclidean_distance(c1, c2)
    
    score = ((max_dist - dist) / max_dist) * 100.0
    return max(0.0, min(100.0, score))

def calculate_values_score(p1_top5: List[str], p2_top5: List[str]) -> float:
    """
    Calculate Values alignment score (0-100) based on Top 5 intersection.
    Simplified version: 20 points per shared value in the top 5.
    (Rank-aware correlation could be used here for more fidelity).
    """
    if not p1_top5 or not p2_top5:
        return 0.0
        
    intersection = set(p1_top5).intersection(set(p2_top5))
    return (len(intersection) / 5.0) * 100.0

def evaluate_hard_filters(p1: UserProfile, p2: UserProfile) -> bool:
    """
    Check if p2 passes p1's dealbreakers and vice versa.
    Returns True if compatible, False if rejected by a hard filter.
    """
    # Check dealbreakers p1 requires of p2
    if p1.dealbreakers:
        for db in p1.dealbreakers:
            if db == "relationship_structure" and p1.relationship_structure != p2.relationship_structure:
                return False
            if db == "wants_children" and p1.wants_children != p2.wants_children:
                return False
            if db == "religiosity" and abs(p1.religiosity - p2.religiosity) > 1:
                return False

    # Check dealbreakers p2 requires of p1
    if p2.dealbreakers:
        for db in p2.dealbreakers:
            if db == "relationship_structure" and p2.relationship_structure != p1.relationship_structure:
                return False
            if db == "wants_children" and p2.wants_children != p1.wants_children:
                return False
            if db == "religiosity" and abs(p2.religiosity - p1.religiosity) > 1:
                return False
                
    # Location constraint
    if p1.geographic_preference == "same_city" and p1.city != p2.city:
        return False
    if p2.geographic_preference == "same_city" and p2.city != p1.city:
        return False
    if p1.geographic_preference == "same_country" and p1.country != p2.country:
        return False
    if p2.geographic_preference == "same_country" and p2.country != p1.country:
        return False

    return True

def generate_composite_match(p1: UserProfile, p2: UserProfile) -> Optional[Dict]:
    """
    Generates the final composite compatibility score and subscores.
    Returns None if the profiles fail hard-filter conditions.
    """
    # 1. Hard filters (dealbreakers)
    if not evaluate_hard_filters(p1, p2):
        return None

    # 2. Subscores
    ocean_score = calculate_ocean_score(p1, p2)
    attachment_score = calculate_attachment_score(p1, p2)
    values_score = calculate_values_score(p1.values_ranked_top5, p2.values_ranked_top5)

    # 3. Composite Calculation
    composite_score = (
        (ocean_score * settings.MATCH_WEIGHT_OCEAN) +
        (attachment_score * settings.MATCH_WEIGHT_ATTACHMENT) +
        (values_score * settings.MATCH_WEIGHT_VALUES)
    )

    # Generate rationale stub for frontend display
    rationale = f"You share {len(set(p1.values_ranked_top5).intersection(set(p2.values_ranked_top5)))} core values."

    return {
        "score_composite": composite_score,
        "score_ocean": ocean_score,
        "score_attachment": attachment_score,
        "score_values": values_score,
        "rationale": rationale
    }
