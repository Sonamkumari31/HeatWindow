from dataclasses import dataclass

from app.schemas.building import Building

@dataclass(frozen=True)
class BuildingPriority:
    building_id: str
    building_name: str
    score: float
    criticality_score: float
    temperature_deficit_score: float
    vulnerability_score: float
    population_score: float

def _normalize(value: float, maximum: float) -> float:
    if maximum <= 0:
        return 0.0
    return min(max(value / maximum, 0.0), 1.0)

def calculate_building_priority(
    building: Building,
    max_criticality: float = 5.0,
    max_occupants: int = 150,
) -> BuildingPriority:
    """
    Calculate a transparent baseline heating priority score.

    Score range: 0 to 100.
    Higher scores indicate greater priority.

    Initial weights are provisional and require sensitivity testing.
    """

    temperature_deficit = max(
        0.0,
        building.min_safe_temp_c - building.indoor_temp_c,
    )

    criticality_score = _normalize(
        building.criticality_weight,
        max_criticality,
    )

    temperature_deficit_score = _normalize(
        temperature_deficit,
        10.0,
    )

    vulnerability_score = _normalize(
        building.vulnerable_occupants,
        max_occupants,
    )

    population_score = _normalize(
        building.occupants,
        max_occupants,
    )

    score = (
        0.40 * criticality_score
        + 0.30 * temperature_deficit_score
        + 0.20 * vulnerability_score
        + 0.10 * population_score
    ) * 100.0

    return BuildingPriority(
        building_id=building.building_id,
        building_name=building.name,
        score=round(score, 4),
        criticality_score=round(criticality_score, 4),
        temperature_deficit_score=round(
            temperature_deficit_score, 4
        ),
        vulnerability_score=round(vulnerability_score, 4),
        population_score=round(population_score, 4),
    )

def rank_buildings(
    buildings: list[Building],
) -> list[BuildingPriority]:
    """Rank buildings by priority, with deterministic tie-breaking."""

    priorities = [
        calculate_building_priority(building)
        for building in buildings
    ]

    return sorted(
        priorities,
        key=lambda item: (-item.score, item.building_id),
    )
