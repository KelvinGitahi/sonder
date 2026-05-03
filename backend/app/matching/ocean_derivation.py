"""
OCEAN trait derivation and scoring logic.
"""

from typing import List, Tuple
from app.matching.data import ADJECTIVE_POOL


def derive_ocean_scores(selected: List[str], ideal: List[str]) -> dict:
    """
    Derive OCEAN scores (0-100) from two passes of adjective selection.
    selected = words that describe how they actually are
    ideal = words they wish described them more
    
    The delta between passes provides aspiration gap signal, but for base 
    OCEAN traits, we primarily look at the 'selected' pass, using 'ideal' 
    as a slight modifier for self-awareness.
    
    Returns a dict with O, C, E, A, N scores.
    """
    scores = {"O": 50.0, "C": 50.0, "E": 50.0, "A": 50.0, "N": 50.0}
    counts = {"O": 0, "C": 0, "E": 0, "A": 0, "N": 0}
    
    # Process actual selections
    for word in selected:
        mapping = ADJECTIVE_POOL.get(word)
        if mapping:
            trait, polarity = mapping
            # Simple heuristic: +10 for positive, -10 for negative, capped 0-100
            scores[trait] += polarity * 10.0
            counts[trait] += 1
            
    # Process aspirations (smaller impact)
    for word in ideal:
        mapping = ADJECTIVE_POOL.get(word)
        if mapping:
            trait, polarity = mapping
            scores[trait] += polarity * 2.0
            
    # Clamp to 0-100
    for t in scores:
        scores[t] = max(0.0, min(100.0, scores[t]))
        
    return scores
