import pytest
from app.matching.engine import (
    calculate_euclidean_distance,
    calculate_ocean_score,
    calculate_attachment_score,
    calculate_values_score,
    evaluate_hard_filters
)

class MockProfile:
    """Simple mock for UserProfile attributes needed for math testing."""
    def __init__(self, **kwargs):
        for k, v in kwargs.items():
            setattr(self, k, v)
        # Default hard filters
        if not hasattr(self, 'dealbreakers'):
            self.dealbreakers = []
        if not hasattr(self, 'geographic_preference'):
            self.geographic_preference = "open"

def test_euclidean_distance():
    assert calculate_euclidean_distance([0, 0], [3, 4]) == 5.0
    assert calculate_euclidean_distance([10, 10, 10], [10, 10, 10]) == 0.0

def test_calculate_ocean_score():
    # Identical profiles should score 100
    p1 = MockProfile(ocean_openness=50, ocean_conscientiousness=50, ocean_extraversion=50, ocean_agreeableness=50, ocean_neuroticism=50)
    p2 = MockProfile(ocean_openness=50, ocean_conscientiousness=50, ocean_extraversion=50, ocean_agreeableness=50, ocean_neuroticism=50)
    assert calculate_ocean_score(p1, p2) == 100.0

    # Opposite profiles
    p3 = MockProfile(ocean_openness=0, ocean_conscientiousness=0, ocean_extraversion=0, ocean_agreeableness=0, ocean_neuroticism=0)
    p4 = MockProfile(ocean_openness=100, ocean_conscientiousness=100, ocean_extraversion=100, ocean_agreeableness=100, ocean_neuroticism=100)
    assert calculate_ocean_score(p3, p4) == 0.0

    # One missing value returns 0 (safety fallback)
    p5 = MockProfile(ocean_openness=None, ocean_conscientiousness=50, ocean_extraversion=50, ocean_agreeableness=50, ocean_neuroticism=50)
    assert calculate_ocean_score(p5, p2) == 0.0

def test_calculate_attachment_score():
    p1 = MockProfile(attachment_anxiety=50, attachment_avoidance=50)
    p2 = MockProfile(attachment_anxiety=50, attachment_avoidance=50)
    assert calculate_attachment_score(p1, p2) == 100.0

    p3 = MockProfile(attachment_anxiety=0, attachment_avoidance=0)
    p4 = MockProfile(attachment_anxiety=100, attachment_avoidance=100)
    assert calculate_attachment_score(p3, p4) == 0.0

def test_calculate_values_score():
    v1 = ["GROWTH", "FAMILY", "SECURITY", "AUTONOMY", "CREATIVITY"]
    v2 = ["GROWTH", "FAMILY", "SECURITY", "AUTONOMY", "CREATIVITY"]
    assert calculate_values_score(v1, v2) == 100.0

    v3 = ["GROWTH", "FAMILY", "SECURITY", "INTEGRITY", "JUSTICE"]
    assert calculate_values_score(v1, v3) == 60.0  # 3/5 matches = 60%

    v4 = ["INTELLECT", "BALANCE", "COMMUNITY", "SPIRITUALITY", "ADVENTURE"]
    assert calculate_values_score(v1, v4) == 0.0

def test_evaluate_hard_filters_dealbreakers():
    # p1 wants children and marks it as a dealbreaker
    p1 = MockProfile(
        wants_children=True, 
        dealbreakers=["wants_children"],
        relationship_structure="monogamous"
    )
    
    # p2 does not want children
    p2 = MockProfile(
        wants_children=False,
        dealbreakers=[],
        relationship_structure="monogamous"
    )
    
    assert evaluate_hard_filters(p1, p2) is False

    # p3 also wants children
    p3 = MockProfile(
        wants_children=True,
        dealbreakers=[],
        relationship_structure="monogamous"
    )
    
    assert evaluate_hard_filters(p1, p3) is True

def test_evaluate_hard_filters_location():
    p1 = MockProfile(
        geographic_preference="same_city",
        city="London",
        country="UK",
        dealbreakers=[]
    )
    
    p2 = MockProfile(
        geographic_preference="open",
        city="Manchester",
        country="UK",
        dealbreakers=[]
    )
    
    # p1 requires same city, but p2 is in Manchester
    assert evaluate_hard_filters(p1, p2) is False

    p3 = MockProfile(
        geographic_preference="same_country",
        city="Manchester",
        country="UK",
        dealbreakers=[]
    )
    
    # p1 requires same city. Let's say p1's preference overrides since they are strict
    assert evaluate_hard_filters(p1, p3) is False
    
    # If p1 is open but p3 requires same country
    p4 = MockProfile(
        geographic_preference="open",
        city="Paris",
        country="France",
        dealbreakers=[]
    )
    assert evaluate_hard_filters(p3, p4) is False
