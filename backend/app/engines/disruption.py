from app.engines.optimization.optimizer import (
    optimize_heating_allocation,
)
from app.services.scenario_analysis import analyze_scenario
from app.schemas.disruption import (
    DisruptionRequest,
    DisruptionType,
)


def _optimization_snapshot(result) -> dict:
    return {
        "allocations_kw": result.allocations_kw,
        "total_demand_kw": result.total_demand_kw,
        "total_allocated_kw": result.total_allocated_kw,
        "available_heater_capacity_kw": (
            result.available_heater_capacity_kw
        ),
        "unmet_demand_kw": result.unmet_demand_kw,
        "building_results": [
            {
                "building_id": item.building_id,
                "building_name": item.building_name,
                "priority_rank": item.priority_rank,
                "priority_score": item.priority_score,
                "estimated_demand_kw": item.estimated_demand_kw,
                "allocated_power_kw": item.allocated_power_kw,
                "unmet_demand_kw": item.unmet_demand_kw,
                "risk_level": item.risk_level,
                "immediate_action_required": (
                    item.immediate_action_required
                ),
            }
            for item in result.building_results
        ],
    }


def _thermal_impact_snapshot(
    scenario,
    allocations_kw: dict[str, float],
) -> dict:
    analysis = analyze_scenario(
        scenario,
        allocations_kw,
    )

    predictions = analysis["thermal_predictions"]

    total_violations = 0
    buildings_below_safe = 0
    minimum_temperature = float("inf")
    building_results = []

    for prediction in predictions:
        safe_temp = prediction["min_safe_temp_c"]

        temperatures = [
            point["indoor_temp_c"]
            for point in prediction["forecast"]
        ]

        min_temp = min(temperatures)

        violations = sum(
            temperature < safe_temp
            for temperature in temperatures
        )

        total_violations += violations

        if violations > 0:
            buildings_below_safe += 1

        minimum_temperature = min(
            minimum_temperature,
            min_temp,
        )

        building_results.append({
            "building_id": prediction["building_id"],
            "building_name": prediction["name"],
            "minimum_indoor_temp_c": round(
                min_temp, 4
            ),
            "final_indoor_temp_c": round(
                prediction["final_temp_c"], 4
            ),
            "min_safe_temp_c": safe_temp,
            "safety_violation_steps": violations,
            "below_safe_at_end": (
                prediction["final_temp_c"] < safe_temp
            ),
        })

    summary = analysis["summary"]

    return {
        "minimum_indoor_temperature_c": round(
            minimum_temperature, 4
        ),
        "total_safety_violation_steps": total_violations,
        "buildings_below_safe_temperature": buildings_below_safe,
        "immediate_action_count": summary[
            "immediate_action_count"
        ],
        "average_risk_score": summary[
            "average_risk_score"
        ],
        "building_results": building_results,
    }


def _calculate_reallocation(
    baseline_result,
    disrupted_result,
) -> list:
    baseline_allocations = baseline_result.allocations_kw
    disrupted_allocations = disrupted_result.allocations_kw

    reallocation = []

    for building in disrupted_result.building_results:
        building_id = building.building_id

        baseline_power = baseline_allocations.get(
            building_id, 0.0
        )

        new_power = disrupted_allocations.get(
            building_id, 0.0
        )

        change = round(
            new_power - baseline_power,
            4,
        )

        if change > 0:
            status = "increased"
        elif change < 0:
            status = "decreased"
        else:
            status = "unchanged"

        reallocation.append({
            "building_id": building_id,
            "building_name": building.building_name,
            "baseline_allocation_kw": round(
                baseline_power, 4
            ),
            "new_allocation_kw": round(
                new_power, 4
            ),
            "allocation_change_kw": change,
            "reallocation_status": status,
        })

    return reallocation


def simulate_disruptions(
    request: DisruptionRequest,
) -> dict:
    scenario = request.scenario

    # 1. Calculate baseline allocation.
    baseline_result = optimize_heating_allocation(
        scenario
    )

    resources = list(scenario.resources)
    weather = list(scenario.weather)

    resource_ids = {
        resource.resource_id
        for resource in resources
    }

    affected_resource_ids = set()
    applied_disruptions = []

    # 2. Apply requested disruptions.
    for disruption in request.disruptions:

        if disruption.disruption_type in (
            DisruptionType.RESOURCE_FAILURE,
            DisruptionType.CAPACITY_REDUCTION,
        ):
            resource_id = disruption.resource_id

            if resource_id not in resource_ids:
                raise ValueError(
                    f"Unknown resource: {resource_id}"
                )

            if resource_id in affected_resource_ids:
                raise ValueError(
                    f"Multiple disruptions target resource: {resource_id}"
                )

            affected_resource_ids.add(resource_id)

            updated_resources = []

            for resource in resources:

                if resource.resource_id != resource_id:
                    updated_resources.append(resource)
                    continue

                if disruption.disruption_type == (
                    DisruptionType.RESOURCE_FAILURE
                ):
                    updated = resource.model_copy(
                        update={"available": False}
                    )

                    applied_disruptions.append({
                        "type": "resource_failure",
                        "resource_id": resource_id,
                        "original_capacity_kw": resource.capacity_kw,
                        "effective_capacity_kw": 0.0,
                        "resulting_available": False,
                    })

                else:
                    fraction = (
                        disruption.capacity_reduction_fraction
                    )

                    new_capacity = (
                        resource.capacity_kw * (1.0 - fraction)
                    )

                    if new_capacity <= 0:
                        updated = resource.model_copy(
                            update={"available": False}
                        )
                    else:
                        updated = resource.model_copy(
                            update={"capacity_kw": new_capacity}
                        )

                    applied_disruptions.append({
                        "type": "capacity_reduction",
                        "resource_id": resource_id,
                        "original_capacity_kw": resource.capacity_kw,
                        "effective_capacity_kw": round(
                            new_capacity if updated.available else 0.0,
                            4,
                        ),
                        "reduction_fraction": fraction,
                        "resulting_available": updated.available,
                    })

                updated_resources.append(updated)

            resources = updated_resources

        elif disruption.disruption_type == (
            DisruptionType.WEATHER_SHOCK
        ):
            start_step = disruption.start_step

            if start_step >= len(weather):
                raise ValueError(
                    "Weather disruption start_step is outside the forecast"
                )

            temperature_drop = disruption.temperature_drop_c

            weather = [
                point.model_copy(
                    update={
                        "outdoor_temp_c": (
                            point.outdoor_temp_c - temperature_drop
                        )
                    }
                )
                if index >= start_step
                else point
                for index, point in enumerate(weather)
            ]

            applied_disruptions.append({
                "type": "weather_shock",
                "start_step": start_step,
                "start_timestamp": (
                    weather[start_step].timestamp.isoformat()
                ),
                "temperature_drop_c": temperature_drop,
                "affected_weather_points": (
                    len(weather) - start_step
                ),
            })

    # 3. Construct an independent disrupted scenario.
    disrupted_scenario = scenario.model_copy(
        update={
            "resources": resources,
            "weather": weather,
            "version": scenario.version + 1,
        }
    )

    # 4. Recalculate allocation after disruptions.
    disrupted_result = optimize_heating_allocation(
        disrupted_scenario
    )

    # 5. Generate allocation snapshots.
    baseline = _optimization_snapshot(
        baseline_result
    )

    disrupted = _optimization_snapshot(
        disrupted_result
    )

    # 6. Compare building-level allocation changes.
    reallocation = _calculate_reallocation(
        baseline_result,
        disrupted_result,
    )

    # 7. Evaluate baseline and disrupted thermal conditions.
    baseline_thermal = _thermal_impact_snapshot(
        scenario,
        baseline_result.allocations_kw,
    )

    disrupted_thermal = _thermal_impact_snapshot(
        disrupted_scenario,
        disrupted_result.allocations_kw,
    )

    # 8. Calculate thermal impact.
    thermal_impact = {
        "baseline": baseline_thermal,
        "disrupted": disrupted_thermal,
        "change": {
            "minimum_indoor_temperature_c": round(
                disrupted_thermal[
                    "minimum_indoor_temperature_c"
                ]
                - baseline_thermal[
                    "minimum_indoor_temperature_c"
                ],
                4,
            ),
            "safety_violation_steps": (
                disrupted_thermal[
                    "total_safety_violation_steps"
                ]
                - baseline_thermal[
                    "total_safety_violation_steps"
                ]
            ),
            "buildings_below_safe_temperature": (
                disrupted_thermal[
                    "buildings_below_safe_temperature"
                ]
                - baseline_thermal[
                    "buildings_below_safe_temperature"
                ]
            ),
            "immediate_action_count": (
                disrupted_thermal[
                    "immediate_action_count"
                ]
                - baseline_thermal[
                    "immediate_action_count"
                ]
            ),
            "average_risk_score": round(
                disrupted_thermal[
                    "average_risk_score"
                ]
                - baseline_thermal[
                    "average_risk_score"
                ],
                4,
            ),
        },
    }

    # 9. Return complete disruption analysis.
    return {
        "scenario_id": scenario.scenario_id,

        "baseline": baseline,

        "disrupted": disrupted,

        "impact": {
            "heater_capacity_change_kw": round(
                disrupted_result.available_heater_capacity_kw
                - baseline_result.available_heater_capacity_kw,
                4,
            ),
            "allocated_power_change_kw": round(
                disrupted_result.total_allocated_kw
                - baseline_result.total_allocated_kw,
                4,
            ),
            "unmet_demand_change_kw": round(
                disrupted_result.unmet_demand_kw
                - baseline_result.unmet_demand_kw,
                4,
            ),
        },

        "reallocation": reallocation,

        "thermal_impact": thermal_impact,

        "applied_disruptions": applied_disruptions,
    }