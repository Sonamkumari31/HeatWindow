
from datetime import datetime, timezone

from fastapi.encoders import jsonable_encoder

from app.engines.thermal import (
    predict_temperature,
    calculate_heating_demand,
)
from app.engines.heat_window import calculate_heat_window
from app.engines.risk import (
    calculate_risk,
    rank_building_risks,
)
from app.schemas.scenario import Scenario
from app.schemas.thermal import ThermalRequest


def analyze_scenario(
    scenario: Scenario,
    heating_allocations_kw: dict[str, float] | None = None,
) -> dict:
    """
    Analyze a scenario using the existing thermal,
    Heat Window and risk intelligence engines.

    This service does not allocate resources or modify
    the original scenario.
    """

    request = ThermalRequest(
        scenario=scenario,
        heating_allocations_kw=(
            heating_allocations_kw
            if heating_allocations_kw is not None
            else {}
        ),
    )

    validated_scenario = request.scenario
    allocations = request.heating_allocations_kw

    thermal_results = []
    heat_window_results = []
    risk_results = []

    for building in validated_scenario.buildings:
        heating_power = allocations.get(
            building.building_id,
            0.0,
        )

        forecast = predict_temperature(
            building,
            validated_scenario.weather,
            heating_power,
        )

        thermal_results.append({
            "building_id": building.building_id,
            "name": building.name,
            "initial_temp_c": building.indoor_temp_c,
            "final_temp_c": forecast[-1]["indoor_temp_c"],
            "min_safe_temp_c": building.min_safe_temp_c,
            "heating_power_kw": heating_power,
            "heating_demand_kw": round(
                calculate_heating_demand(
                    building,
                    validated_scenario.weather[0].outdoor_temp_c,
                ),
                4,
            ),
            "forecast": forecast,
        })

        heat_window_results.append(
            calculate_heat_window(
                building=building,
                weather=validated_scenario.weather,
                heating_power_kw=heating_power,
            )
        )

        risk_results.append(
            calculate_risk(
                building=building,
                weather=validated_scenario.weather,
                heating_power_kw=heating_power,
            )
        )

    ranked_risks = rank_building_risks(risk_results)

    horizon_hours = (
        validated_scenario.weather[-1].timestamp
        - validated_scenario.weather[0].timestamp
    ).total_seconds() / 3600

    average_risk_score = (
        sum(
            result["risk_score"]
            for result in ranked_risks
        )
        / len(ranked_risks)
    )

    result = {
        "scenario_id": validated_scenario.scenario_id,
        "scenario_version": validated_scenario.version,
        "horizon_hours": horizon_hours,
        "thermal_predictions": thermal_results,
        "heat_windows": heat_window_results,
        "ranked_risks": ranked_risks,
        "summary": {
            "total_buildings": len(validated_scenario.buildings),
            "total_heating_power_kw": round(
                sum(allocations.values()),
                4,
            ),
            "immediate_action_count": sum(
                risk["immediate_action_required"]
                for risk in ranked_risks
            ),
            "average_risk_score": round(
                average_risk_score,
                4,
            ),
        },
    }

    return jsonable_encoder(
        result,
        custom_encoder={
            datetime: lambda value: (
                value.astimezone(timezone.utc)
                .isoformat()
                .replace("+00:00", "Z")
            )
        },
    )
