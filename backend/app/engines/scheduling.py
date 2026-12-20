
from math import exp, isfinite

from app.engines.risk import calculate_risk, rank_building_risks
from app.engines.thermal import calculate_next_temperature
from app.schemas.scheduling import (
    ScheduledBuildingResult,
    SchedulingRequest,
    SchedulingResponse,
)


THERMAL_PRIORITY_BUFFER_C = 3.0
IMMEDIATE_ACTION_BOOST = 2.0


def _required_heating_power(building, outdoor_temp_c, duration_hours):
    resistance = building.thermal_resistance_k_per_kw
    capacitance = building.thermal_capacitance_kwh_per_k

    decay = exp(-duration_hours / (resistance * capacitance))
    denominator = 1.0 - decay

    if denominator <= 0:
        return 0.0

    required_equilibrium = (
        building.min_safe_temp_c - building.indoor_temp_c * decay
    ) / denominator

    required_power = max(
        0.0,
        (required_equilibrium - outdoor_temp_c) / resistance,
    )

    return min(required_power, building.max_heating_power_kw)


def _calculate_dynamic_thermal_weight(rank):
    """
    Increase allocation priority according to the actual temperature
    deficit below the building's minimum safe temperature.

    Buildings further below their safe temperature receive a larger
    thermal priority multiplier.
    """
    temperature_deficit_c = max(
        0.0,
        rank["min_safe_temp_c"] - rank["initial_temp_c"],
    )

    return 1.0 + (
        temperature_deficit_c / THERMAL_PRIORITY_BUFFER_C
    )


def _allocate_weighted_power(ranked_buildings, requested_power, capacity_kw):
    """
    Allocate shared heating capacity using dynamic thermal and risk weights.

    Each building receives no more than its requested heating power.
    Total allocation never exceeds the available shared capacity.
    """
    allocations = {
        building_id: 0.0
        for building_id in requested_power
    }

    weights = {}

    for rank in ranked_buildings:
        building_id = rank["building_id"]

        if requested_power[building_id] <= 0:
            continue

        weight = max(0.01, rank["risk_score"])

        weight *= _calculate_dynamic_thermal_weight(rank)

        if rank["immediate_action_required"]:
            weight *= IMMEDIATE_ACTION_BOOST

        weights[building_id] = weight

    remaining_capacity = max(0.0, capacity_kw)
    active = set(weights)

    while active and remaining_capacity > 1e-9:
        total_weight = sum(weights[item] for item in active)

        if total_weight <= 0:
            break

        allocated_this_round = 0.0
        saturated = set()

        for building_id in active:
            share = (
                remaining_capacity
                * weights[building_id]
                / total_weight
            )

            remaining_demand = (
                requested_power[building_id]
                - allocations[building_id]
            )

            allocation = min(share, remaining_demand)

            allocations[building_id] += allocation
            allocated_this_round += allocation

            if remaining_demand <= share + 1e-9:
                saturated.add(building_id)

        remaining_capacity = max(
            0.0,
            remaining_capacity - allocated_this_round,
        )

        active -= saturated

        if allocated_this_round <= 1e-9:
            break

    return allocations


def _estimate_independent_energy_demand(scenario):
    """
    Estimate aggregate energy demand when each building is scheduled
    independently, without competition for shared heater capacity.

    Each building still respects its own maximum heating power.
    This is an estimate, not a guaranteed feasible energy requirement.
    """
    total_energy = 0.0

    for original_building in scenario.buildings:
        building = original_building.model_copy(deep=True)

        for current, following in zip(
            scenario.weather,
            scenario.weather[1:],
        ):
            duration_hours = (
                following.timestamp - current.timestamp
            ).total_seconds() / 3600.0

            if not isfinite(duration_hours) or duration_hours <= 0:
                raise ValueError(
                    "Weather intervals must have positive duration"
                )

            power = _required_heating_power(
                building,
                current.outdoor_temp_c,
                duration_hours,
            )

            total_energy += power * duration_hours

            building.indoor_temp_c = calculate_next_temperature(
                indoor_temp_c=building.indoor_temp_c,
                outdoor_temp_c=current.outdoor_temp_c,
                resistance=building.thermal_resistance_k_per_kw,
                capacitance=building.thermal_capacitance_kwh_per_k,
                heating_power_kw=power,
                duration_hours=duration_hours,
            )

    return total_energy


def schedule_heating(request: SchedulingRequest) -> SchedulingResponse:
    """
    Generate a dynamically thermal-aware, risk-prioritized heating schedule.

    Generator power and energy are treated as shared aggregate pools.
    Individual generator-to-heater connections are not defined.

    Available generator energy is paced across the remaining scheduling
    horizon to prevent the greedy allocator from exhausting the budget
    during the early intervals.

    If any available generator has unknown remaining energy, the aggregate
    energy constraint is not enforced.
    """
    scenario = request.scenario
    weather = scenario.weather

    if len(weather) < 2:
        raise ValueError("At least two weather points are required")

    buildings = {
        building.building_id: building.model_copy(deep=True)
        for building in scenario.buildings
    }

    initial_temperatures = {
        building_id: building.indoor_temp_c
        for building_id, building in buildings.items()
    }

    minimum_temperatures = dict(initial_temperatures)

    energy_by_building = {
        building_id: 0.0 for building_id in buildings
    }

    safety_violations = {
        building_id: 0 for building_id in buildings
    }

    first_priority_rank = {}

    available_heaters = [
        resource
        for resource in scenario.resources
        if resource.available
        and resource.resource_type.value == "heater"
    ]

    available_generators = [
        resource
        for resource in scenario.resources
        if resource.available
        and resource.resource_type.value == "generator"
    ]

    heater_capacity_kw = sum(
        resource.capacity_kw for resource in available_heaters
    )

    generator_capacity_kw = sum(
        resource.capacity_kw for resource in available_generators
    )

    energy_constraint_applied = (
        not available_generators
        or all(
            resource.remaining_energy_kwh is not None
            for resource in available_generators
        )
    )

    if energy_constraint_applied:
        initial_generator_energy_kwh = sum(
            resource.remaining_energy_kwh or 0.0
            for resource in available_generators
        )
        remaining_generator_energy_kwh = (
            initial_generator_energy_kwh
        )
    else:
        initial_generator_energy_kwh = 0.0
        remaining_generator_energy_kwh = 0.0

    estimated_energy_demand = (
        _estimate_independent_energy_demand(scenario)
    )

    interval_results = []

    total_heating_energy_kwh = 0.0
    peak_heating_power_kw = 0.0
    total_safety_violations = 0
    total_horizon_hours = 0.0
    power_limited_intervals = 0

    for index, (current_weather, next_weather) in enumerate(
        zip(weather, weather[1:])
    ):
        duration_hours = (
            next_weather.timestamp - current_weather.timestamp
        ).total_seconds() / 3600.0

        if not isfinite(duration_hours) or duration_hours <= 0:
            raise ValueError(
                "Weather intervals must have positive duration"
            )

        total_horizon_hours += duration_hours
        outdoor_temp_c = current_weather.outdoor_temp_c

        # Recalculate building risks using current thermal conditions.
        risk_results = [
            calculate_risk(
                building=building,
                weather=weather[index:],
                heating_power_kw=0.0,
            )
            for building in buildings.values()
        ]

        ranked_buildings = rank_building_risks(risk_results)

        for rank in ranked_buildings:
            building_id = rank["building_id"]

            if building_id not in first_priority_rank:
                first_priority_rank[building_id] = rank["priority_rank"]

        # Estimate each building's heating demand for this interval.
        requested_power = {
            building_id: _required_heating_power(
                building,
                outdoor_temp_c,
                duration_hours,
            )
            for building_id, building in buildings.items()
        }

        requested_total_power = sum(requested_power.values())

        # Physical power limit: shared heater and generator capacities.
        physical_power_limit_kw = min(
            heater_capacity_kw,
            generator_capacity_kw,
        )

        interval_power_limit_kw = physical_power_limit_kw

        # Pace remaining energy across the remaining scheduling horizon.
        if energy_constraint_applied:
            remaining_horizon_hours = (
                weather[-1].timestamp - current_weather.timestamp
            ).total_seconds() / 3600.0

            if (
                not isfinite(remaining_horizon_hours)
                or remaining_horizon_hours <= 0
            ):
                raise ValueError(
                    "Remaining scheduling horizon must be positive"
                )

            energy_paced_power_limit_kw = (
                remaining_generator_energy_kwh
                / remaining_horizon_hours
            )

            interval_power_limit_kw = min(
                interval_power_limit_kw,
                energy_paced_power_limit_kw,
            )

        # Count physical power shortages separately from energy pacing.
        if requested_total_power > physical_power_limit_kw + 1e-9:
            power_limited_intervals += 1

        # Dynamic thermal-aware allocation.
        interval_allocations = _allocate_weighted_power(
            ranked_buildings,
            requested_power,
            interval_power_limit_kw,
        )

        interval_total_power_kw = sum(
            interval_allocations.values()
        )

        interval_energy_kwh = (
            interval_total_power_kw * duration_hours
        )

        total_heating_energy_kwh += interval_energy_kwh

        peak_heating_power_kw = max(
            peak_heating_power_kw,
            interval_total_power_kw,
        )

        if energy_constraint_applied:
            remaining_generator_energy_kwh = max(
                0.0,
                remaining_generator_energy_kwh - interval_energy_kwh,
            )

        interval_temperatures = {}

        for building_id, building in buildings.items():
            allocated_power_kw = interval_allocations.get(
                building_id, 0.0
            )

            next_temperature = calculate_next_temperature(
                indoor_temp_c=building.indoor_temp_c,
                outdoor_temp_c=outdoor_temp_c,
                resistance=building.thermal_resistance_k_per_kw,
                capacitance=building.thermal_capacitance_kwh_per_k,
                heating_power_kw=allocated_power_kw,
                duration_hours=duration_hours,
            )

            if not isfinite(next_temperature):
                raise ValueError(
                    f"Non-finite temperature calculated for {building_id}"
                )

            building.indoor_temp_c = next_temperature

            energy_by_building[building_id] += (
                allocated_power_kw * duration_hours
            )

            minimum_temperatures[building_id] = min(
                minimum_temperatures[building_id],
                next_temperature,
            )

            if next_temperature < building.min_safe_temp_c:
                safety_violations[building_id] += 1
                total_safety_violations += 1

            interval_temperatures[building_id] = round(
                next_temperature, 4
            )

        interval_results.append(
            {
                "interval_index": index,
                "timestamp": current_weather.timestamp.isoformat(),
                "duration_minutes": round(
                    duration_hours * 60.0, 4
                ),
                "outdoor_temperature_c": round(
                    outdoor_temp_c, 4
                ),
                "total_allocated_power_kw": round(
                    interval_total_power_kw, 4
                ),
                "energy_consumed_kwh": round(
                    interval_energy_kwh, 4
                ),
                "allocations_kw": {
                    building_id: round(power, 4)
                    for building_id, power in interval_allocations.items()
                },
                "indoor_temperatures_c": interval_temperatures,
                "remaining_generator_energy_kwh": (
                    round(remaining_generator_energy_kwh, 4)
                    if energy_constraint_applied
                    else None
                ),
            }
        )

    building_results = []

    for building_id, building in buildings.items():
        violations = safety_violations[building_id]

        average_power = (
            energy_by_building[building_id] / total_horizon_hours
            if total_horizon_hours > 0
            else 0.0
        )

        building_results.append(
            ScheduledBuildingResult(
                building_id=building_id,
                building_name=building.name,
                priority_rank=first_priority_rank.get(
                    building_id, len(buildings)
                ),
                initial_temperature_c=round(
                    initial_temperatures[building_id], 4
                ),
                final_temperature_c=round(
                    building.indoor_temp_c, 4
                ),
                minimum_temperature_c=round(
                    minimum_temperatures[building_id], 4
                ),
                minimum_safe_temperature_c=building.min_safe_temp_c,
                total_energy_scheduled_kwh=round(
                    energy_by_building[building_id], 4
                ),
                average_heating_power_kw=round(
                    average_power, 4
                ),
                safety_violations=violations,
                safety_status=(
                    "safe"
                    if violations == 0
                    and building.indoor_temp_c >= building.min_safe_temp_c
                    else "unsafe"
                ),
            )
        )

    buildings_below_safe_temperature = sum(
        1
        for building in buildings.values()
        if building.indoor_temp_c < building.min_safe_temp_c
    )

    estimated_energy_shortfall = (
        max(
            0.0,
            estimated_energy_demand - initial_generator_energy_kwh,
        )
        if energy_constraint_applied
        else 0.0
    )

    schedule_feasible = (
        total_safety_violations == 0
        and buildings_below_safe_temperature == 0
        and estimated_energy_shortfall <= 1e-6
        and power_limited_intervals == 0
    )

    if schedule_feasible:
        feasibility_status = "feasible"
    elif (
        estimated_energy_shortfall > 1e-6
        and power_limited_intervals > 0
    ):
        feasibility_status = "energy_and_power_limited"
    elif estimated_energy_shortfall > 1e-6:
        feasibility_status = "energy_limited"
    elif power_limited_intervals > 0:
        feasibility_status = "power_limited"
    else:
        feasibility_status = "thermal_safety_violations"

    total_intervals = len(weather) - 1

    return SchedulingResponse(
        scenario_id=scenario.scenario_id,
        scheduling_method="thermal_aware_dynamic_risk_v6",
        interval_minutes=round(
            total_horizon_hours * 60.0 / total_intervals,
            4,
        ),
        total_intervals=total_intervals,
        scheduling_horizon_hours=round(
            total_horizon_hours, 4
        ),
        total_heating_energy_kwh=round(
            total_heating_energy_kwh, 4
        ),
        peak_heating_power_kw=round(
            peak_heating_power_kw, 4
        ),
        available_heater_capacity_kw=round(
            heater_capacity_kw, 4
        ),
        available_generator_capacity_kw=round(
            generator_capacity_kw, 4
        ),
        initial_generator_energy_kwh=round(
            initial_generator_energy_kwh, 4
        ),
        remaining_generator_energy_kwh=round(
            remaining_generator_energy_kwh, 4
        ),
        generator_energy_consumed_kwh=round(
            total_heating_energy_kwh, 4
        ),
        generator_energy_constraint_applied=energy_constraint_applied,
        estimated_unconstrained_energy_demand_kwh=round(
            estimated_energy_demand, 4
        ),
        estimated_energy_shortfall_kwh=round(
            estimated_energy_shortfall, 4
        ),
        total_safety_violations=total_safety_violations,
        buildings_below_safe_temperature=(
            buildings_below_safe_temperature
        ),
        schedule_feasible=schedule_feasible,
        feasibility_status=feasibility_status,
        building_results=building_results,
        interval_results=interval_results,
    )
