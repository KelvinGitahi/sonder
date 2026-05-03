"""
Attachment & Relational Style derivation from scenario responses.
"""

from typing import Dict
from app.matching.data import SCENARIOS


def derive_attachment_and_style(responses: Dict[str, str]) -> dict:
    """
    Derive continuous attachment coordinates (anxiety, avoidance) 
    and relational style flags from scenario responses.
    
    responses: dict mapping scenario_key -> option_key
    Returns dict: {
        "anxiety": float, 
        "avoidance": float, 
        "conflict_response": str, 
        "communication_directness": str
    }
    """
    total_anxiety = 0.0
    total_avoidance = 0.0
    
    conflict_counts = {"engage": 0, "withdraw": 0, "mixed": 0}
    comm_counts = {"direct": 0, "indirect": 0, "mixed": 0}
    
    answered_count = 0
    
    for scenario_key, option_key in responses.items():
        scenario = SCENARIOS.get(scenario_key)
        if not scenario:
            continue
            
        option = scenario["options"].get(option_key)
        if not option:
            continue
            
        total_anxiety += option["anxiety"]
        total_avoidance += option["avoidance"]
        
        conflict_counts[option["conflict"]] += 1
        comm_counts[option["comm"]] += 1
        
        answered_count += 1
        
    if answered_count == 0:
        return {
            "anxiety": 50.0,
            "avoidance": 50.0,
            "conflict_response": "mixed",
            "communication_directness": "mixed",
            "repair_tendency": "medium",
            "criticism_pattern": "behaviour-focused"
        }
        
    avg_anxiety = total_anxiety / answered_count
    avg_avoidance = total_avoidance / answered_count
    
    # Determine dominant style
    conflict_response = max(conflict_counts.items(), key=lambda x: x[1])[0]
    comm_directness = max(comm_counts.items(), key=lambda x: x[1])[0]
    
    # Simplified derivation for repair/criticism for now since we only have 3 scenarios mocked
    return {
        "anxiety": avg_anxiety,
        "avoidance": avg_avoidance,
        "conflict_response": conflict_response,
        "communication_directness": comm_directness,
        "repair_tendency": "medium",
        "criticism_pattern": "behaviour-focused"
    }
