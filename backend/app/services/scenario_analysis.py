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

    scenario = request.scenario
    allocations = request.heating_allocations_kw

    thermal_results = []
    heat_window_results = []
    risk_results = []

    for building in scenario.buildings:
        heating_power = allocations.get(
            building.building_id,
            0.0,
        )

        forecast = predict_temperature(
            building,
            scenario.weather,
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
                    scenario.weather[0].outdoor_temp_c,
                ),
                4,
            ),
            "forecast": forecast,
        })

        heat_window_results.append(
            calculate_heat_window(
                building,
                scenario.weather,
                heating_power,
            )
        )

        risk_results.append(
            calculate_risk(
                building,
                scenario.weather,
                heating_power,
            )
        )

    ranked_risks = rank_building_risks(risk_results)

    horizon_hours = (
        scenario.weather[-1].timestamp
        - scenario.weather[0].timestamp
    ).total_seconds() / 3600

    return {
        "scenario_id": scenario.scenario_id,
        "scenario_version": scenario.version,
        "horizon_hours": horizon_hours,
        "thermal_predictions": thermal_results,
        "heat_windows": heat_window_results,
        "ranked_risks": ranked_risks,
        "summary": {
            "total_buildings": len(scenario.buildings),
            "total_heating_power_kw": round(
                sum(allocations.values()),
                4,
            ),
            "immediate_action_count": sum(
                result["immediate_action_required"]
                for result in ranked_risks
            ),
            "average_risk_score": round(
                sum(
                    result["risk_score"]
                    for result in ranked_risks
                ) / len(ranked_risks),
                4,
            ),
        },
    }
