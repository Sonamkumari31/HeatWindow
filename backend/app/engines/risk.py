from math import isfinite

from app.schemas.building import Building
from app.schemas.weather import WeatherPoint
from app.engines.heat_window import calculate_heat_window


RISK_MODEL_VERSION = "weighted_risk_v1"

URGENCY_WEIGHT = 0.50
VULNERABILITY_WEIGHT = 0.25
CRITICALITY_WEIGHT = 0.15
EXPOSURE_WEIGHT = 0.10

URGENCY_WINDOW_HOURS = 6.0
REFERENCE_POPULATION = 150
REFERENCE_CRITICALITY = 5.0


def clamp(value: float) -> float:
    """Restrict a normalized value to the range 0 to 1."""

    return max(0.0, min(1.0, value))


def calculate_urgency(
    heat_window_hours: float | None,
    horizon_hours: float,
) -> float:
    """Calculate normalized thermal urgency."""

    if not isfinite(horizon_hours) or horizon_hours <= 0:
        raise ValueError("Horizon must be finite and positive")

    if heat_window_hours is None:
        effective_hours = horizon_hours

    else:
        if not isfinite(heat_window_hours):
            raise ValueError("Heat Window must be finite")

        if heat_window_hours < 0:
            raise ValueError("Heat Window cannot be negative")

        if heat_window_hours > horizon_hours:
            raise ValueError("Heat Window exceeds horizon")

        effective_hours = heat_window_hours

    return clamp(
        1.0 - effective_hours / URGENCY_WINDOW_HOURS
    )


def calculate_vulnerability(
    building: Building,
) -> float:

    if building.occupants == 0:
        return 0.0

    return clamp(
        building.vulnerable_occupants
        / building.occupants
    )


def calculate_criticality(
    building: Building,
) -> float:

    return clamp(
        building.criticality_weight
        / REFERENCE_CRITICALITY
    )


def calculate_exposure(
    building: Building,
) -> float:

    return clamp(
        building.occupants / REFERENCE_POPULATION
    )


def classify_risk(score: float) -> str:

    if not isfinite(score) or not 0 <= score <= 100:
        raise ValueError("Risk score must be between 0 and 100")

    if score >= 75:
        return "critical"

    if score >= 50:
        return "high"

    if score >= 25:
        return "moderate"

    return "low"


def calculate_risk(
    building: Building,
    weather: list[WeatherPoint],
    heating_power_kw: float = 0.0,
) -> dict:
    """Calculate explainable building-level risk."""

    heat_window = calculate_heat_window(
        building=building,
        weather=weather,
        heating_power_kw=heating_power_kw,
    )

    urgency = calculate_urgency(
        heat_window["heat_window_hours"],
        heat_window["horizon_hours"],
    )

    vulnerability = calculate_vulnerability(building)

    criticality = calculate_criticality(building)

    exposure = calculate_exposure(building)

    score = 100.0 * (
        URGENCY_WEIGHT * urgency
        + VULNERABILITY_WEIGHT * vulnerability
        + CRITICALITY_WEIGHT * criticality
        + EXPOSURE_WEIGHT * exposure
    )

    score = round(
        max(0.0, min(100.0, score)),
        4,
    )

    return {
        "building_id": building.building_id,
        "name": building.name,
        "occupants": building.occupants,
        "vulnerable_occupants": building.vulnerable_occupants,
        "initial_temp_c": building.indoor_temp_c,
        "min_safe_temp_c": building.min_safe_temp_c,
        "heating_power_kw": heating_power_kw,
        "heat_window_hours": heat_window["heat_window_hours"],
        "heat_window_status": heat_window["status"],
        "horizon_hours": heat_window["horizon_hours"],
        "risk_score": score,
        "risk_level": classify_risk(score),
        "immediate_action_required": (
            heat_window["status"] == "already_unsafe"
        ),
        "components": {
            "thermal_urgency": round(urgency, 6),
            "vulnerability": round(vulnerability, 6),
            "criticality": round(criticality, 6),
            "population_exposure": round(exposure, 6),
        },
    }


def rank_building_risks(
    results: list[dict],
) -> list[dict]:
    """
    Rank buildings by immediate threshold violation,
    weighted risk score and deterministic building ID.
    """

    ranked = sorted(
        results,
        key=lambda result: (
            not result["immediate_action_required"],
            -result["risk_score"],
            result["building_id"],
        ),
    )

    return [
        {**result, "priority_rank": index}
        for index, result in enumerate(ranked, start=1)
    ]
